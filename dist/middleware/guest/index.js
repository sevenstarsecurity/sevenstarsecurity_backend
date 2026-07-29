"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeGuestRequest = authorizeGuestRequest;
const errors_1 = require("../../errors");
function authorizeGuestRequest(req) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
        throw new errors_1.AuthenticationError("User is already authenticated");
    }
}
//# sourceMappingURL=index.js.map