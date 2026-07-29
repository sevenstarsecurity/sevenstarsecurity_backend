"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtConfig = void 0;
const env_1 = require("../config/env");
exports.jwtConfig = {
    secret: env_1.env.JWT_SECRET,
    refreshSecret: env_1.env.JWT_REFRESH_SECRET,
    expiresIn: "1d",
    refreshExpiresIn: "7d",
};
//# sourceMappingURL=jwt.js.map