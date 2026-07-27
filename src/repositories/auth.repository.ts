import prisma from "@/lib/prisma";
import { Admin } from "@prisma/client";

export class AuthRepository {
  // ─────────────────────────────────────────
  // Finders
  // ─────────────────────────────────────────

  public static async findByEmail(email: string): Promise<Admin | null> {
    return prisma.admin.findUnique({ where: { email } });
  }

  public static async findById(id: string): Promise<Admin | null> {
    return prisma.admin.findUnique({ where: { id } });
  }

  public static async findByResetToken(token: string): Promise<Admin | null> {
    return prisma.admin.findFirst({
      where: {
        resetPasswordToken: token,
        resetPasswordExpiresAt: { gt: new Date() },
      },
    });
  }

  // ─────────────────────────────────────────
  // Updates
  // ─────────────────────────────────────────

  public static async updateLastLogin(id: string): Promise<void> {
    await prisma.admin.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }

  public static async storeRefreshToken(id: string, hashedToken: string): Promise<void> {
    await prisma.admin.update({
      where: { id },
      data: { refreshToken: hashedToken },
    });
  }

  public static async clearRefreshToken(id: string): Promise<void> {
    await prisma.admin.update({
      where: { id },
      data: { refreshToken: null },
    });
  }

  public static async updatePassword(id: string, passwordHash: string): Promise<void> {
    await prisma.admin.update({
      where: { id },
      data: { passwordHash, refreshToken: null },
    });
  }

  public static async storeResetToken(
    id: string,
    hashedToken: string,
    expiresAt: Date
  ): Promise<void> {
    await prisma.admin.update({
      where: { id },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpiresAt: expiresAt,
      },
    });
  }

  public static async clearResetToken(id: string): Promise<void> {
    await prisma.admin.update({
      where: { id },
      data: {
        resetPasswordToken: null,
        resetPasswordExpiresAt: null,
      },
    });
  }

  // ─────────────────────────────────────────
  // Activity Log
  // ─────────────────────────────────────────

  public static async writeActivityLog(data: {
    adminId?: string;
    action: string;
    entity: string;
    entityId?: string;
    ipAddress: string;
    userAgent: string;
    requestMethod: string;
    requestUrl: string;
    oldData?: any;
    newData?: any;
  }): Promise<void> {
    await prisma.activityLog.create({ data });
  }
}
