import prisma from "@/lib/prisma";

export class UploadRepository {
  public static async writeActivityLog(data: {
    adminId?: string;
    action: "UPLOAD_IMAGE" | "DELETE_IMAGE" | "REPLACE_IMAGE" | "UPLOAD_DOCUMENT";
    entity: string;
    entityId?: string;
    ipAddress: string;
    userAgent: string;
    requestMethod: string;
    requestUrl: string;
    newData?: any;
    oldData?: any;
  }): Promise<void> {
    await prisma.activityLog.create({ data });
  }
}
