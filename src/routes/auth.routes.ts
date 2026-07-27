import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { AuthService } from "@/services/auth.service";
import { validateBody } from "@/validation";
import { loginSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from "@/validations/auth.validation";
import { expressAuth } from "@/middleware/auth";

const router = Router();

router.post("/login", asyncHandler(async (req) => {
  const body = await validateBody(req, loginSchema);
  const result = await AuthService.login(body.email, body.password, req);
  return ResponseHelper.success(result, "Login successful");
}));

router.post("/logout", expressAuth, asyncHandler(async (req) => {
  await AuthService.logout((req as any).user.sub, req);
  return ResponseHelper.deleted("Logout successful");
}));

router.get("/me", expressAuth, asyncHandler(async (req) => {
  const admin = await AuthService.getMe((req as any).user.sub);
  return ResponseHelper.success(admin, "Profile retrieved");
}));

router.post("/refresh", asyncHandler(async (req) => {
  const { refreshToken } = req.body;
  const result = await AuthService.refreshTokens(refreshToken, req);
  return ResponseHelper.success(result, "Tokens refreshed");
}));

router.post("/change-password", expressAuth, asyncHandler(async (req) => {
  const body = await validateBody(req, changePasswordSchema);
  await AuthService.changePassword((req as any).user.sub, body.currentPassword, body.newPassword, req);
  return ResponseHelper.success(null, "Password changed successfully");
}));

router.post("/forgot-password", asyncHandler(async (req) => {
  const body = await validateBody(req, forgotPasswordSchema);
  await AuthService.forgotPassword(body.email);
  return ResponseHelper.success(null, "Password reset email sent");
}));

router.post("/reset-password", asyncHandler(async (req) => {
  const body = await validateBody(req, resetPasswordSchema);
  await AuthService.resetPassword(body.token, body.newPassword);
  return ResponseHelper.success(null, "Password reset successfully");
}));

export { router };
