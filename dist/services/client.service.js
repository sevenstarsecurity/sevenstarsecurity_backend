"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientService = void 0;
const client_repository_1 = require("../repositories/client.repository");
const upload_service_1 = require("../services/upload.service");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const helpers_1 = require("../utils/helpers");
class ClientService {
    // ── Public API Service ───────────────────────
    static async getActiveClients() {
        return client_repository_1.ClientRepository.findActiveClients();
    }
    // ── Admin API Services ───────────────────────
    static async getAdminClients(query) {
        const { clients, total } = await client_repository_1.ClientRepository.findManyWithPagination(query);
        const { meta } = (0, helpers_1.paginationHelper)({ page: query.page, limit: query.limit }, total);
        return { clients, pagination: meta };
    }
    static async getClientById(id) {
        const client = await client_repository_1.ClientRepository.findById(id);
        if (!client)
            throw new errors_1.NotFoundError(`Client with ID '${id}' not found`);
        return client;
    }
    static async createClient(input, adminId, req) {
        // 1. Check duplicate name
        const existingName = await client_repository_1.ClientRepository.findByName(input.name);
        if (existingName) {
            throw new errors_1.ConflictError(`Client with name '${input.name}' already exists`);
        }
        // 2. Resolve display order
        let finalOrder = input.displayOrder;
        if (finalOrder !== undefined) {
            await client_repository_1.ClientRepository.shiftDisplayOrders(finalOrder);
        }
        else {
            const highest = await client_repository_1.ClientRepository.findHighestDisplayOrder();
            finalOrder = highest + 1;
        }
        // 3. Create client in database
        const newClient = await client_repository_1.ClientRepository.create({
            ...input,
            displayOrder: finalOrder,
        });
        // 4. Write activity log
        await client_repository_1.ClientRepository.writeActivityLog({
            adminId,
            action: "CLIENT_CREATE",
            entity: "Client",
            entityId: newClient.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: newClient,
        });
        return newClient;
    }
    static async updateClient(id, input, adminId, req) {
        const existingClient = await this.getClientById(id);
        // 1. Check duplicate name if changing
        if (input.name && input.name.toLowerCase() !== existingClient.name.toLowerCase()) {
            const duplicateName = await client_repository_1.ClientRepository.findByName(input.name, id);
            if (duplicateName) {
                throw new errors_1.ConflictError(`Client with name '${input.name}' already exists`);
            }
        }
        // 2. Shift display orders if changing
        if (input.displayOrder !== undefined && input.displayOrder !== existingClient.displayOrder) {
            const oldOrder = existingClient.displayOrder;
            const newOrder = input.displayOrder;
            if (newOrder < oldOrder) {
                await client_repository_1.ClientRepository.shiftDisplayOrders(newOrder, { toOrder: oldOrder - 1, excludeId: id });
            }
            else {
                await client_repository_1.ClientRepository.shiftDisplayOrders(oldOrder + 1, { toOrder: newOrder, increment: -1, excludeId: id });
            }
        }
        // 3. If image changed, clean up old Cloudinary image
        if (input.cloudinaryId && input.cloudinaryId !== existingClient.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingClient.cloudinaryId, adminId, req);
            }
            catch {
                // Warning logged inside UploadService
            }
        }
        // 4. Update database
        const updatedClient = await client_repository_1.ClientRepository.update(id, input);
        // 5. Activity log
        await client_repository_1.ClientRepository.writeActivityLog({
            adminId,
            action: "CLIENT_UPDATE",
            entity: "Client",
            entityId: updatedClient.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingClient,
            newData: updatedClient,
        });
        return updatedClient;
    }
    static async updateClientStatus(id, isActive, adminId, req) {
        const existingClient = await this.getClientById(id);
        const updatedClient = await client_repository_1.ClientRepository.updateStatus(id, isActive);
        const action = isActive ? "CLIENT_ENABLE" : "CLIENT_DISABLE";
        await client_repository_1.ClientRepository.writeActivityLog({
            adminId,
            action,
            entity: "Client",
            entityId: updatedClient.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: { isActive: existingClient.isActive },
            newData: { isActive: updatedClient.isActive },
        });
        return updatedClient;
    }
    static async reorderClients(items, adminId, req) {
        // Validate all IDs exist first
        for (const item of items) {
            await this.getClientById(item.id);
        }
        await client_repository_1.ClientRepository.reorder(items);
        await client_repository_1.ClientRepository.writeActivityLog({
            adminId,
            action: "CLIENT_REORDER",
            entity: "Client",
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            newData: items,
        });
    }
    static async deleteClient(id, adminId, req) {
        const existingClient = await this.getClientById(id);
        // 1. Delete image from Cloudinary
        if (existingClient.cloudinaryId) {
            try {
                await upload_service_1.UploadService.deleteImage(existingClient.cloudinaryId, adminId, req);
            }
            catch {
                // Warning logged in UploadService
            }
        }
        // 2. Delete record from PostgreSQL
        const deletedClient = await client_repository_1.ClientRepository.delete(id);
        // 3. Write activity log
        await client_repository_1.ClientRepository.writeActivityLog({
            adminId,
            action: "CLIENT_DELETE",
            entity: "Client",
            entityId: id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
            oldData: existingClient,
        });
        return deletedClient;
    }
}
exports.ClientService = ClientService;
//# sourceMappingURL=client.service.js.map