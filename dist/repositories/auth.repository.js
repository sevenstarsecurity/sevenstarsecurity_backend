"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class AuthRepository {
    // ─────────────────────────────────────────
    // Finders
    // ─────────────────────────────────────────
    static async findByEmail(email) {
        return prisma_1.default.admin.findUnique({ where: { email } });
    }
    static async findById(id) {
        return prisma_1.default.admin.findUnique({ where: { id } });
    }
    static async findByResetToken(token) {
        return prisma_1.default.admin.findFirst({
            where: {
                resetPasswordToken: token,
                resetPasswordExpiresAt: { gt: new Date() },
            },
        });
    }
    // ─────────────────────────────────────────
    // Updates
    // ─────────────────────────────────────────
    static async updateLastLogin(id) {
        await prisma_1.default.admin.update({
            where: { id },
            data: { lastLoginAt: new Date() },
        });
    }
    static async storeRefreshToken(id, hashedToken) {
        await prisma_1.default.admin.update({
            where: { id },
            data: { refreshToken: hashedToken },
        });
    }
    static async clearRefreshToken(id) {
        await prisma_1.default.admin.update({
            where: { id },
            data: { refreshToken: null },
        });
    }
    static async updatePassword(id, passwordHash) {
        await prisma_1.default.admin.update({
            where: { id },
            data: { passwordHash, refreshToken: null },
        });
    }
    static async storeResetToken(id, hashedToken, expiresAt) {
        await prisma_1.default.admin.update({
            where: { id },
            data: {
                resetPasswordToken: hashedToken,
                resetPasswordExpiresAt: expiresAt,
            },
        });
    }
    static async clearResetToken(id) {
        await prisma_1.default.admin.update({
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
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.AuthRepository = AuthRepository;
//# sourceMappingURL=auth.repository.js.map