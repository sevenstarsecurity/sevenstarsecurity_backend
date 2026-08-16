"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const auth_repository_1 = require("../repositories/auth.repository");
const security_repository_1 = require("../repositories/security.repository");
const jwt_1 = require("../jwt");
const errors_1 = require("../errors");
const security_utils_1 = require("../helpers/security-utils");
const password_1 = require("../security/password");
const loginAttempts = new Map();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
function checkLoginRateLimit(ip) {
    const now = Date.now();
    const record = loginAttempts.get(ip);
    if (record?.lockedUntil && now < record.lockedUntil) {
        const remainingSecs = Math.ceil((record.lockedUntil - now) / 1000);
        throw new errors_1.TooManyRequestsError(`Too many failed login attempts. Try again in ${remainingSecs}s.`);
    }
}
function recordFailedLogin(ip) {
    const now = Date.now();
    const record = loginAttempts.get(ip) || { count: 0 };
    record.count += 1;
    if (record.count >= MAX_LOGIN_ATTEMPTS) {
        record.lockedUntil = now + LOCK_DURATION_MS;
    }
    loginAttempts.set(ip, record);
}
function clearLoginAttempts(ip) {
    loginAttempts.delete(ip);
}
// ─────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────
function toProfile(admin) {
    return {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        isActive: admin.isActive,
        lastLoginAt: admin.lastLoginAt,
        createdAt: admin.createdAt,
    };
}
async function hashToken(token) {
    return crypto_1.default.createHash("sha256").update(token).digest("hex");
}
// ─────────────────────────────────────────
// AuthService
// ─────────────────────────────────────────
class AuthService {
    // ── Login ───────────────────────────────
    static async login(email, password, req) {
        const ip = (0, security_utils_1.getClientIP)(req);
        const userAgent = (0, security_utils_1.getUserAgent)(req);
        checkLoginRateLimit(ip);
        const admin = await auth_repository_1.AuthRepository.findByEmail(email);
        if (!admin) {
            recordFailedLogin(ip);
            await Promise.all([
                auth_repository_1.AuthRepository.writeActivityLog({
                    action: "FAILED_LOGIN",
                    entity: "Admin",
                    ipAddress: ip,
                    userAgent,
                    requestMethod: req.method,
                    requestUrl: req.originalUrl,
                    newData: { email, reason: "Email not found" },
                }),
                security_repository_1.SecurityRepository.createLoginHistory({
                    email,
                    status: "FAILED",
                    ipAddress: ip,
                }),
            ]);
            throw new errors_1.AuthenticationError("Invalid email or password");
        }
        const passwordValid = await bcryptjs_1.default.compare(password, admin.passwordHash);
        if (!passwordValid) {
            recordFailedLogin(ip);
            await Promise.all([
                auth_repository_1.AuthRepository.writeActivityLog({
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
                security_repository_1.SecurityRepository.createLoginHistory({
                    adminId: admin.id,
                    email,
                    status: "FAILED",
                    ipAddress: ip,
                }),
            ]);
            throw new errors_1.AuthenticationError("Invalid email or password");
        }
        if (!admin.isActive) {
            throw new errors_1.ForbiddenError("Your account has been deactivated. Contact support.");
        }
        clearLoginAttempts(ip);
        const payload = { sub: admin.id, email: admin.email, role: "ADMIN" };
        const { accessToken, refreshToken } = jwt_1.JwtService.generateTokenPair(payload);
        const hashedRefreshToken = await hashToken(refreshToken);
        await auth_repository_1.AuthRepository.storeRefreshToken(admin.id, hashedRefreshToken);
        await auth_repository_1.AuthRepository.updateLastLogin(admin.id);
        await Promise.all([
            auth_repository_1.AuthRepository.writeActivityLog({
                adminId: admin.id,
                action: "LOGIN",
                entity: "Admin",
                entityId: admin.id,
                ipAddress: ip,
                userAgent,
                requestMethod: req.method,
                requestUrl: req.originalUrl,
            }),
            security_repository_1.SecurityRepository.createLoginHistory({
                adminId: admin.id,
                email,
                status: "SUCCESS",
                ipAddress: ip,
            }),
        ]);
        return { admin: toProfile(admin), accessToken, refreshToken };
    }
    // ── Logout ──────────────────────────────
    static async logout(adminId, req) {
        await auth_repository_1.AuthRepository.clearRefreshToken(adminId);
        await auth_repository_1.AuthRepository.writeActivityLog({
            adminId,
            action: "LOGOUT",
            entity: "Admin",
            entityId: adminId,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
        });
    }
    // ── Get Current Admin ───────────────────
    static async getMe(adminId) {
        const admin = await auth_repository_1.AuthRepository.findById(adminId);
        if (!admin)
            throw new errors_1.NotFoundError("Admin account not found");
        if (!admin.isActive)
            throw new errors_1.ForbiddenError("Account is deactivated");
        return toProfile(admin);
    }
    // ── Refresh Token ───────────────────────
    static async refreshTokens(incomingRefreshToken, req) {
        const payload = jwt_1.JwtService.verifyRefreshToken(incomingRefreshToken);
        const admin = await auth_repository_1.AuthRepository.findById(payload.sub);
        if (!admin || !admin.refreshToken) {
            throw new errors_1.AuthenticationError("Refresh token is invalid or revoked");
        }
        const incomingHashed = await hashToken(incomingRefreshToken);
        if (incomingHashed !== admin.refreshToken) {
            await auth_repository_1.AuthRepository.clearRefreshToken(admin.id);
            throw new errors_1.AuthenticationError("Refresh token mismatch. Please log in again.");
        }
        if (!admin.isActive) {
            throw new errors_1.ForbiddenError("Account is deactivated");
        }
        const newPayload = { sub: admin.id, email: admin.email, role: "ADMIN" };
        const { accessToken, refreshToken: newRefreshToken } = jwt_1.JwtService.generateTokenPair(newPayload);
        const hashedNew = await hashToken(newRefreshToken);
        await auth_repository_1.AuthRepository.storeRefreshToken(admin.id, hashedNew);
        await auth_repository_1.AuthRepository.writeActivityLog({
            adminId: admin.id,
            action: "TOKEN_REFRESH",
            entity: "Admin",
            entityId: admin.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
        });
        return { accessToken, refreshToken: newRefreshToken };
    }
    // ── Change Password ─────────────────────
    static async changePassword(adminId, currentPassword, newPassword, req) {
        const admin = await auth_repository_1.AuthRepository.findById(adminId);
        if (!admin)
            throw new errors_1.NotFoundError("Admin not found");
        const isCurrentValid = await bcryptjs_1.default.compare(currentPassword, admin.passwordHash);
        if (!isCurrentValid) {
            throw new errors_1.AuthenticationError("Current password is incorrect");
        }
        password_1.PasswordService.enforcePasswordPolicy(newPassword);
        const newHash = await password_1.PasswordService.hashPassword(newPassword);
        await auth_repository_1.AuthRepository.updatePassword(admin.id, newHash);
        await auth_repository_1.AuthRepository.writeActivityLog({
            adminId: admin.id,
            action: "PASSWORD_CHANGE",
            entity: "Admin",
            entityId: admin.id,
            ipAddress: (0, security_utils_1.getClientIP)(req),
            userAgent: (0, security_utils_1.getUserAgent)(req),
            requestMethod: req.method,
            requestUrl: req.originalUrl,
        });
    }
    // ── Forgot Password ─────────────────────
    static async forgotPassword(email) {
        const admin = await auth_repository_1.AuthRepository.findByEmail(email);
        // Security: always succeed even if email not found (prevent email enumeration)
        if (!admin || !admin.isActive) {
            return { rawToken: "" };
        }
        const rawToken = crypto_1.default.randomBytes(32).toString("hex");
        const hashedToken = await hashToken(rawToken);
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
        await auth_repository_1.AuthRepository.storeResetToken(admin.id, hashedToken, expiresAt);
        // TODO: Send email with rawToken reset link
        return { rawToken };
    }
    // ── Reset Password ──────────────────────
    static async resetPassword(rawToken, newPassword) {
        const hashedToken = await hashToken(rawToken);
        const admin = await auth_repository_1.AuthRepository.findByResetToken(hashedToken);
        if (!admin) {
            throw new errors_1.AuthenticationError("Reset token is invalid or has expired");
        }
        password_1.PasswordService.enforcePasswordPolicy(newPassword);
        const newHash = await password_1.PasswordService.hashPassword(newPassword);
        await auth_repository_1.AuthRepository.updatePassword(admin.id, newHash);
        await auth_repository_1.AuthRepository.clearResetToken(admin.id);
    }
}
exports.AuthService = AuthService;
//# sourceMappingURL=auth.service.js.map