"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateRequestId = generateRequestId;
exports.getClientIP = getClientIP;
exports.getUserAgent = getUserAgent;
exports.isProduction = isProduction;
exports.isDevelopment = isDevelopment;
const env_1 = require("../config/env");
function generateRequestId() {
    const timestamp = Date.now().toString(36);
    const randomStr = Math.random().toString(36).substring(2, 10);
    return `req_${timestamp}_${randomStr}`;
}
function getClientIP(req) {
    const forwardedFor = req.headers["x-forwarded-for"];
    if (forwardedFor) {
        return (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor).split(",")[0].trim();
    }
    const realIP = req.headers["x-real-ip"];
    if (realIP) {
        return Array.isArray(realIP) ? realIP[0] : realIP;
    }
    return req.ip || "127.0.0.1";
}
function getUserAgent(req) {
    const ua = req.headers["user-agent"];
    return ua ? (Array.isArray(ua) ? ua[0] : ua) : "unknown";
}
function isProduction() {
    return env_1.env.NODE_ENV === "production";
}
function isDevelopment() {
    return env_1.env.NODE_ENV === "development";
}
//# sourceMappingURL=security-utils.js.map