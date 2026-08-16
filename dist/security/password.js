"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PasswordService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errors_1 = require("../errors");
const BCRYPT_ROUNDS = 12;
class PasswordService {
    static async hashPassword(password) {
        return await bcryptjs_1.default.hash(password, BCRYPT_ROUNDS);
    }
    static async verifyPassword(hash, plainText) {
        try {
            return await bcryptjs_1.default.compare(plainText, hash);
        }
        catch {
            return false;
        }
    }
    static validatePasswordStrength(password) {
        const errors = [];
        if (password.length < 12) {
            errors.push("Password must be at least 12 characters long.");
        }
        if (!/[A-Z]/.test(password)) {
            errors.push("Password must contain at least one uppercase letter.");
        }
        if (!/[a-z]/.test(password)) {
            errors.push("Password must contain at least one lowercase letter.");
        }
        if (!/[0-9]/.test(password)) {
            errors.push("Password must contain at least one number.");
        }
        if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
            errors.push("Password must contain at least one special character.");
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
    static enforcePasswordPolicy(password) {
        const validation = this.validatePasswordStrength(password);
        if (!validation.isValid) {
            throw new errors_1.ValidationError("Password does not meet enterprise complexity rules", validation.errors);
        }
    }
}
exports.PasswordService = PasswordService;
//# sourceMappingURL=password.js.map