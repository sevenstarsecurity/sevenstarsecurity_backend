"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSecurityHeaders = getSecurityHeaders;
exports.applySecurityHeaders = applySecurityHeaders;
const env_1 = require("../config/env");
function getSecurityHeaders() {
    const isDev = env_1.env.NODE_ENV === "development";
    const scriptSrc = isDev
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval';"
        : "script-src 'self' 'unsafe-inline';";
    return {
        "Content-Security-Policy": `default-src 'self'; ${scriptSrc} style-src 'self' 'unsafe-inline'; img-src 'self' data: res.cloudinary.com https://*.cloudinary.com; font-src 'self' data:; connect-src 'self' https://api.sevenstarsecurity.com.np;`,
        "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
        "X-Frame-Options": "DENY",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
        "X-XSS-Protection": "1; mode=block",
    };
}
function applySecurityHeaders(res) {
    const headers = getSecurityHeaders();
    Object.entries(headers).forEach(([key, value]) => {
        res.setHeader(key, value);
    });
    return res;
}
//# sourceMappingURL=headers.js.map