"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtService = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const errors_1 = require("../errors");
class JwtService {
    static accessSecret = env_1.env.JWT_SECRET;
    static refreshSecret = env_1.env.JWT_REFRESH_SECRET;
    static accessExpiresIn = "1d";
    static refreshExpiresIn = "7d";
    static generateAccessToken(payload) {
        const options = { expiresIn: this.accessExpiresIn };
        return jsonwebtoken_1.default.sign(payload, this.accessSecret, options);
    }
    static generateRefreshToken(payload) {
        const options = { expiresIn: this.refreshExpiresIn };
        return jsonwebtoken_1.default.sign(payload, this.refreshSecret, options);
    }
    static generateTokenPair(payload) {
        return {
            accessToken: this.generateAccessToken(payload),
            refreshToken: this.generateRefreshToken(payload),
        };
    }
    static verifyAccessToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.accessSecret);
        }
        catch (error) {
            if (error.name === "TokenExpiredError") {
                throw new errors_1.AuthenticationError("Access token expired");
            }
            throw new errors_1.AuthenticationError("Invalid access token");
        }
    }
    static verifyRefreshToken(token) {
        try {
            return jsonwebtoken_1.default.verify(token, this.refreshSecret);
        }
        catch (error) {
            if (error.name === "TokenExpiredError") {
                throw new errors_1.AuthenticationError("Refresh token expired");
            }
            throw new errors_1.AuthenticationError("Invalid refresh token");
        }
    }
    static decodeToken(token) {
        return jsonwebtoken_1.default.decode(token);
    }
    static rotateTokenPair(refreshToken) {
        const payload = this.verifyRefreshToken(refreshToken);
        const { iat, exp, ...cleanPayload } = payload;
        return this.generateTokenPair(cleanPayload);
    }
}
exports.JwtService = JwtService;
//# sourceMappingURL=index.js.map