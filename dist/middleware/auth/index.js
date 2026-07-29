"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateRequest = authenticateRequest;
exports.expressAuth = expressAuth;
const jwt_1 = require("../../jwt");
const errors_1 = require("../../errors");
function authenticateRequest(req) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new errors_1.AuthenticationError("Missing or invalid Authorization header");
    }
    const token = authHeader.split(" ")[1];
    return jwt_1.JwtService.verifyAccessToken(token);
}
function expressAuth(req, _res, next) {
    try {
        const user = authenticateRequest(req);
        req.user = user;
        next();
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=index.js.map