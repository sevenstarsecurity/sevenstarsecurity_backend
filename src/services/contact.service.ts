import { Request } from "express";
import { ContactRepository } from "@/repositories/contact.repository";
import { PaginationMeta } from "@/helpers/response.helper";
import { NotFoundError } from "@/errors";
import {
  CreateContactInput,
  ContactQueryInput,
} from "@/types/communication.types";
import { ContactStatus } from "@prisma/client";
export class ContactService {
  // ── Public: Submit Contact Form ───────────────────────────────────────────

  public static async submitContact(
    data: CreateContactInput,
    req: Request
  ) {
    const submission = await ContactRepository.create(data);

    await ContactRepository.writeActivityLog({
      action: "CONTACT_SUBMITTED",
      entity: "ContactSubmission",
      entityId: submission.id,
      ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
      userAgent: req.headers["user-agent"] || "",
      requestMethod: req.method,
      requestUrl: req.url,
      newData: {
        name: submission.name,
        email: submission.email,
        sector: submission.sector,
      },
    });

    return submission;
  }

  // ── Admin: List Contacts ──────────────────────────────────────────────────

  public static async getAdminContacts(query: ContactQueryInput): Promise<{
    contacts: Awaited<ReturnType<typeof ContactRepository.findManyWithPagination>>["contacts"];
    pagination: PaginationMeta;
  }> {
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, Math.min(100, query.limit || 10));

    const { contacts, total } =
      await ContactRepository.findManyWithPagination(query);

    const totalPages = Math.ceil(total / limit);

    return {
      contacts,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  // ── Admin: Get Single Contact ─────────────────────────────────────────────

  public static async getContactById(id: string, adminId: string, req: Request) {
    const submission = await ContactRepository.findById(id);
    if (!submission) throw new NotFoundError("Contact submission not found.");

    // Auto-mark as READ when admin opens it
    if (submission.status === "NEW") {
      const updated = await ContactRepository.updateStatus(id, "READ");

      await ContactRepository.writeActivityLog({
        adminId,
        action: "CONTACT_MARKED_READ",
        entity: "ContactSubmission",
        entityId: id,
        ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
        userAgent: req.headers["user-agent"] || "",
        requestMethod: req.method,
        requestUrl: req.url,
        oldData: { status: "NEW" },
        newData: { status: "READ" },
      });

      return updated;
    }

    return submission;
  }

  // ── Admin: Update Status ──────────────────────────────────────────────────

  public static async updateStatus(
    id: string,
    status: ContactStatus,
    adminId: string,
    req: Request
  ) {
    const existing = await ContactRepository.findById(id);
    if (!existing) throw new NotFoundError("Contact submission not found.");

    const updated = await ContactRepository.updateStatus(id, status);

    await ContactRepository.writeActivityLog({
      adminId,
      action: "CONTACT_STATUS_UPDATED",
      entity: "ContactSubmission",
      entityId: id,
      ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
      userAgent: req.headers["user-agent"] || "",
      requestMethod: req.method,
      requestUrl: req.url,
      oldData: { status: existing.status },
      newData: { status },
    });

    return updated;
  }

  // ── Admin: Bulk Status Update ─────────────────────────────────────────────

  public static async bulkUpdateStatus(
    ids: string[],
    status: ContactStatus,
    adminId: string,
    req: Request
  ) {
    const result = await ContactRepository.bulkUpdateStatus(ids, status);

    await ContactRepository.writeActivityLog({
      adminId,
      action: "CONTACT_BULK_STATUS_UPDATED",
      entity: "ContactSubmission",
      ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
      userAgent: req.headers["user-agent"] || "",
      requestMethod: req.method,
      requestUrl: req.url,
      newData: { ids, status, affectedCount: result.count },
    });

    return result;
  }

  // ── Admin: Delete ─────────────────────────────────────────────────────────

  public static async deleteContact(
    id: string,
    adminId: string,
    req: Request
  ) {
    const existing = await ContactRepository.findById(id);
    if (!existing) throw new NotFoundError("Contact submission not found.");

    await ContactRepository.delete(id);

    await ContactRepository.writeActivityLog({
      adminId,
      action: "CONTACT_DELETED",
      entity: "ContactSubmission",
      entityId: id,
      ipAddress: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || "127.0.0.1",
      userAgent: req.headers["user-agent"] || "",
      requestMethod: req.method,
      requestUrl: req.url,
      oldData: { name: existing.name, email: existing.email },
    });
  }

  // ── Admin: Stats ──────────────────────────────────────────────────────────

  public static async getStats() {
    return ContactRepository.getStats();
  }
}

