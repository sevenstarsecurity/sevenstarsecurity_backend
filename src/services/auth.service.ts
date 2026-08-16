import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Request } from "express";
import { Admin } from "@prisma/client";
import { AuthRepository } from "@/repositories/auth.repository";
import { SecurityRepository } from "@/repositories/security.repository";
import { JwtService } from "@/jwt";
import {
  AuthenticationError,
  NotFoundError,
  ValidationError,
  TooManyRequestsError,
  ForbiddenError,
} from "@/errors";
import { getClientIP, getUserAgent } from "@/helpers/security-utils";
import { PasswordService } from "@/security/password";

// ─────────────────────────────────────────
// Types
// ─────────────────────────────────────────

export interface AdminProfile {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResult {
  admin: AdminProfile;
  accessToken: string;
  refreshToken: string;
}

// ─────────────────────────────────────────
// In-memory login rate limiter (per IP)
// ─────────────────────────────────────────

interface LoginAttemptRecord {
  count: number;
  lockedUntil?: number;
}

const loginAttempts = new Map<string, LoginAttemptRecord>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

function checkLoginRateLimit(ip: string): void {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (record?.lockedUntil && now < record.lockedUntil) {
    const remainingSecs = Math.ceil((record.lockedUntil - now) / 1000);
    throw new TooManyRequestsError(
      `Too many failed login attempts. Try again in ${remainingSecs}s.`
    );
  }
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const record = loginAttempts.get(ip) || { count: 0 };
  record.count += 1;

  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    record.lockedUntil = now + LOCK_DURATION_MS;
  }
  loginAttempts.set(ip, record);
}

function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

// ─────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────

function toProfile(admin: Admin): AdminProfile {
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    isActive: admin.isActive,
    lastLoginAt: admin.lastLoginAt,
    createdAt: admin.createdAt,
  };
}

async function hashToken(token: string): Promise<string> {
  return crypto.createHash("sha256").update(token).digest("hex");
}

// ─────────────────────────────────────────
// AuthService
// ─────────────────────────────────────────

export class AuthService {
  // ── Login ───────────────────────────────

  public static async login(
    email: string,
    password: string,
    req: Request
  ): Promise<LoginResult> {
    const ip = getClientIP(req);
    const userAgent = getUserAgent(req);

    checkLoginRateLimit(ip);

    const admin = await AuthRepository.findByEmail(email);

    if (!admin) {
      recordFailedLogin(ip);
      await Promise.all([
        AuthRepository.writeActivityLog({
          action: "FAILED_LOGIN",
          entity: "Admin",
          ipAddress: ip,
          userAgent,
          requestMethod: req.method,
          requestUrl: req.originalUrl,
          newData: { email, reason: "Email not found" },
        }),
        SecurityRepository.createLoginHistory({
          email,
          status: "FAILED",
          ipAddress: ip,
        }),
      ]);
      throw new AuthenticationError("Invalid email or password");
    }

    const passwordValid = await bcrypt.compare(password, admin.passwordHash);

    if (!passwordValid) {
      recordFailedLogin(ip);
      await Promise.all([
        AuthRepository.writeActivityLog({
          adminId: admin.id,
          action: "FAILED_LOGIN",
          entity: "Admin",
          entityId: admin.id,
          ipAddress: ip,
          userAgent,
          requestMethod: req.method,
          requestUrl: req.originalUrl,
          newData: { email, reason: "Invalid password" },
        }),
        SecurityRepository.createLoginHistory({
          adminId: admin.id,
          email,
          status: "FAILED",
          ipAddress: ip,
        }),
      ]);
      throw new AuthenticationError("Invalid email or password");
    }

    if (!admin.isActive) {
      throw new ForbiddenError("Your account has been deactivated. Contact support.");
    }

    clearLoginAttempts(ip);

    const payload = { sub: admin.id, email: admin.email, role: "ADMIN" };
    const { accessToken, refreshToken } = JwtService.generateTokenPair(payload);

    const hashedRefreshToken = await hashToken(refreshToken);
    await AuthRepository.storeRefreshToken(admin.id, hashedRefreshToken);
    await AuthRepository.updateLastLogin(admin.id);

    await Promise.all([
      AuthRepository.writeActivityLog({
        adminId: admin.id,
        action: "LOGIN",
        entity: "Admin",
        entityId: admin.id,
        ipAddress: ip,
        userAgent,
        requestMethod: req.method,
        requestUrl: req.originalUrl,
      }),
      SecurityRepository.createLoginHistory({
        adminId: admin.id,
        email,
        status: "SUCCESS",
        ipAddress: ip,
      }),
    ]);

    return { admin: toProfile(admin), accessToken, refreshToken };
  }

  // ── Logout ──────────────────────────────

  public static async logout(adminId: string, req: Request): Promise<void> {
    await AuthRepository.clearRefreshToken(adminId);

    await AuthRepository.writeActivityLog({
      adminId,
      action: "LOGOUT",
      entity: "Admin",
      entityId: adminId,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
    });
  }

  // ── Get Current Admin ───────────────────

  public static async getMe(adminId: string): Promise<AdminProfile> {
    const admin = await AuthRepository.findById(adminId);
    if (!admin) throw new NotFoundError("Admin account not found");
    if (!admin.isActive) throw new ForbiddenError("Account is deactivated");
    return toProfile(admin);
  }

  // ── Refresh Token ───────────────────────

  public static async refreshTokens(
    incomingRefreshToken: string,
    req: Request
  ): Promise<AuthTokens> {
    const payload = JwtService.verifyRefreshToken(incomingRefreshToken);
    const admin = await AuthRepository.findById(payload.sub);

    if (!admin || !admin.refreshToken) {
      throw new AuthenticationError("Refresh token is invalid or revoked");
    }

    const incomingHashed = await hashToken(incomingRefreshToken);
    if (incomingHashed !== admin.refreshToken) {
      await AuthRepository.clearRefreshToken(admin.id);
      throw new AuthenticationError("Refresh token mismatch. Please log in again.");
    }

    if (!admin.isActive) {
      throw new ForbiddenError("Account is deactivated");
    }

    const newPayload = { sub: admin.id, email: admin.email, role: "ADMIN" };
    const { accessToken, refreshToken: newRefreshToken } = JwtService.generateTokenPair(newPayload);

    const hashedNew = await hashToken(newRefreshToken);
    await AuthRepository.storeRefreshToken(admin.id, hashedNew);

    await AuthRepository.writeActivityLog({
      adminId: admin.id,
      action: "TOKEN_REFRESH",
      entity: "Admin",
      entityId: admin.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  // ── Change Password ─────────────────────

  public static async changePassword(
    adminId: string,
    currentPassword: string,
    newPassword: string,
    req: Request
  ): Promise<void> {
    const admin = await AuthRepository.findById(adminId);
    if (!admin) throw new NotFoundError("Admin not found");

    const isCurrentValid = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!isCurrentValid) {
      throw new AuthenticationError("Current password is incorrect");
    }

    PasswordService.enforcePasswordPolicy(newPassword);

    const newHash = await PasswordService.hashPassword(newPassword);
    await AuthRepository.updatePassword(admin.id, newHash);

    await AuthRepository.writeActivityLog({
      adminId: admin.id,
      action: "PASSWORD_CHANGE",
      entity: "Admin",
      entityId: admin.id,
      ipAddress: getClientIP(req),
      userAgent: getUserAgent(req),
      requestMethod: req.method,
      requestUrl: req.originalUrl,
    });
  }

  // ── Forgot Password ─────────────────────

  public static async forgotPassword(email: string): Promise<{ rawToken: string }> {
    const admin = await AuthRepository.findByEmail(email);

    // Security: always succeed even if email not found (prevent email enumeration)
    if (!admin || !admin.isActive) {
      return { rawToken: "" };
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = await hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    await AuthRepository.storeResetToken(admin.id, hashedToken, expiresAt);

    // TODO: Send email with rawToken reset link
    return { rawToken };
  }

  // ── Reset Password ──────────────────────

  public static async resetPassword(
    rawToken: string,
    newPassword: string
  ): Promise<void> {
    const hashedToken = await hashToken(rawToken);
    const admin = await AuthRepository.findByResetToken(hashedToken);

    if (!admin) {
      throw new AuthenticationError("Reset token is invalid or has expired");
    }

    PasswordService.enforcePasswordPolicy(newPassword);
    const newHash = await PasswordService.hashPassword(newPassword);

    await AuthRepository.updatePassword(admin.id, newHash);
    await AuthRepository.clearResetToken(admin.id);
  }
}

