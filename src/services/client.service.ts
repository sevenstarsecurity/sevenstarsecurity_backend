import { Request } from "express";
import { Client } from "@prisma/client";
import { ClientRepository } from "@/repositories/client.repository";
import { UploadService } from "@/services/upload.service";
import {
  CreateClientInput,
  UpdateClientInput,
  ClientQueryInput,
  ReorderItemInput,
} from "@/types/client.types";
import { ConflictError, NotFoundError } from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { paginationHelper } from "@/utils/helpers";

export class ClientService {
  // ── Public API Service ───────────────────────

  public static async getActiveClients(): Promise<Client[]> {
    return ClientRepository.findActiveClients();
  }

  // ── Admin API Services ───────────────────────

  public static async getAdminClients(query: ClientQueryInput) {
    const { clients, total } = await ClientRepository.findManyWithPagination(query);
    const { meta } = paginationHelper({ page: query.page, limit: query.limit }, total);

    return { clients, pagination: meta };
  }

  public static async getClientById(id: string): Promise<Client> {
    const client = await ClientRepository.findById(id);
    if (!client) throw new NotFoundError(`Client with ID '${id}' not found`);
    return client;
  }

  public static async createClient(
    input: CreateClientInput,
    adminId: string,
    req: Request
  ): Promise<Client> {
    // 1. Check duplicate name
    const existingName = await ClientRepository.findByName(input.name);
    if (existingName) {
      throw new ConflictError(`Client with name '${input.name}' already exists`);
    }

    // 2. Resolve display order
    let finalOrder = input.displayOrder;
    if (finalOrder !== undefined) {
      await ClientRepository.shiftDisplayOrders(finalOrder);
    } else {
      const highest = await ClientRepository.findHighestDisplayOrder();
      finalOrder = highest + 1;
    }

    // 3. Create client in database
    const newClient = await ClientRepository.create({
      ...input,
      displayOrder: finalOrder,
    });

    // 4. Write activity log
    await ClientRepository.writeActivityLog({
      adminId,
      action: "CLIENT_CREATE",
      entity: "Client",
      entityId: newClient.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: newClient,
    });

    return newClient;
  }

  public static async updateClient(
    id: string,
    input: UpdateClientInput,
    adminId: string,
    req: Request
  ): Promise<Client> {
    const existingClient = await this.getClientById(id);

    // 1. Check duplicate name if changing
    if (input.name && input.name.toLowerCase() !== existingClient.name.toLowerCase()) {
      const duplicateName = await ClientRepository.findByName(input.name, id);
      if (duplicateName) {
        throw new ConflictError(`Client with name '${input.name}' already exists`);
      }
    }

    // 2. Shift display orders if changing
    if (input.displayOrder !== undefined && input.displayOrder !== existingClient.displayOrder) {
      const oldOrder = existingClient.displayOrder;
      const newOrder = input.displayOrder;
      if (newOrder < oldOrder) {
        await ClientRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
      } else {
        await ClientRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
      }
    }

    // 3. If image changed, clean up old Cloudinary image
    if (input.cloudinaryId && input.cloudinaryId !== existingClient.cloudinaryId) {
      try {
        await UploadService.deleteImage(existingClient.cloudinaryId, adminId, req);
      } catch {
        // Warning logged inside UploadService
      }
    }

    // 4. Update database
    const updatedClient = await ClientRepository.update(id, input);

    // 5. Activity log
    await ClientRepository.writeActivityLog({
      adminId,
      action: "CLIENT_UPDATE",
      entity: "Client",
      entityId: updatedClient.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingClient,
      newData: updatedClient,
    });

    return updatedClient;
  }

  public static async updateClientStatus(
    id: string,
    isActive: boolean,
    adminId: string,
    req: Request
  ): Promise<Client> {
    const existingClient = await this.getClientById(id);

    const updatedClient = await ClientRepository.updateStatus(id, isActive);
    const action = isActive ? "CLIENT_ENABLE" : "CLIENT_DISABLE";

    await ClientRepository.writeActivityLog({
      adminId,
      action,
      entity: "Client",
      entityId: updatedClient.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: { isActive: existingClient.isActive },
      newData: { isActive: updatedClient.isActive },
    });

    return updatedClient;
  }

  public static async reorderClients(
    items: ReorderItemInput[],
    adminId: string,
    req: Request
  ): Promise<void> {
    // Validate all IDs exist first
    for (const item of items) {
      await this.getClientById(item.id);
    }

    await ClientRepository.reorder(items);

    await ClientRepository.writeActivityLog({
      adminId,
      action: "CLIENT_REORDER",
      entity: "Client",
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      newData: items,
    });
  }

  public static async deleteClient(
    id: string,
    adminId: string,
    req: Request
  ): Promise<Client> {
    const existingClient = await this.getClientById(id);

    // 1. Delete image from Cloudinary
    if (existingClient.cloudinaryId) {
      try {
        await UploadService.deleteImage(existingClient.cloudinaryId, adminId, req);
      } catch {
        // Warning logged in UploadService
      }
    }

    // 2. Delete record from PostgreSQL
    const deletedClient = await ClientRepository.delete(id);

    // 3. Write activity log
    await ClientRepository.writeActivityLog({
      adminId,
      action: "CLIENT_DELETE",
      entity: "Client",
      entityId: id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      oldData: existingClient,
    });

    return deletedClient;
  }
}

