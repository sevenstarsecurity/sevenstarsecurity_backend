"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorizeRole = authorizeRole;
exports.authorizeAdmin = authorizeAdmin;
exports.expressAdmin = expressAdmin;
const errors_1 = require("../../errors");
function authorizeRole(user, allowedRoles) {
    if (!user || !user.role) {
        throw new errors_1.AuthorizationError("User role is missing");
    }
    if (!allowedRoles.includes(user.role)) {
        throw new errors_1.ForbiddenError(`Forbidden. Requires one of roles: ${allowedRoles.join(", ")}`);
    }
}
function authorizeAdmin(user) {
    authorizeRole(user, ["ADMIN", "SUPER_ADMIN"]);
}
function expressAdmin(req, _res, next) {
    try {
        authorizeAdmin(req.user);
        next();
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=index.js.map