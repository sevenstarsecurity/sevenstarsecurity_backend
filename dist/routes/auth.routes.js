"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../helpers/async-handler.helper");
const response_helper_1 = require("../helpers/response.helper");
const auth_service_1 = require("../services/auth.service");
const validation_1 = require("../validation");
const auth_validation_1 = require("../validations/auth.validation");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
exports.router = router;
router.post("/login", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, auth_validation_1.loginSchema);
    const result = await auth_service_1.AuthService.login(body.email, body.password, req);
    return response_helper_1.ResponseHelper.success(result, "Login successful");
}));
router.post("/logout", auth_1.expressAuth, (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await auth_service_1.AuthService.logout(req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Logout successful");
}));
router.get("/me", auth_1.expressAuth, (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const admin = await auth_service_1.AuthService.getMe(req.user.sub);
    return response_helper_1.ResponseHelper.success(admin, "Profile retrieved");
}));
router.post("/refresh", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const { refreshToken } = req.body;
    const result = await auth_service_1.AuthService.refreshTokens(refreshToken, req);
    return response_helper_1.ResponseHelper.success(result, "Tokens refreshed");
}));
router.post("/change-password", auth_1.expressAuth, (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, auth_validation_1.changePasswordSchema);
    await auth_service_1.AuthService.changePassword(req.user.sub, body.currentPassword, body.newPassword, req);
    return response_helper_1.ResponseHelper.success(null, "Password changed successfully");
}));
router.post("/forgot-password", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, auth_validation_1.forgotPasswordSchema);
    await auth_service_1.AuthService.forgotPassword(body.email);
    return response_helper_1.ResponseHelper.success(null, "Password reset email sent");
}));
router.post("/reset-password", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, auth_validation_1.resetPasswordSchema);
    await auth_service_1.AuthService.resetPassword(body.token, body.newPassword);
    return response_helper_1.ResponseHelper.success(null, "Password reset successfully");
}));
//# sourceMappingURL=auth.routes.js.map