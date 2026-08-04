import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { upload, coerceFormData } from "@/middleware/upload";
import { StaffService } from "@/services/staff.service";
import { UploadService } from "@/services/upload.service";
import { validateBody, validateQuery } from "@/validation";
import { createStaffSchema, updateStaffSchema, staffStatusSchema, reorderStaffSchema, staffQuerySchema } from "@/validations/staff.validation";

const router = Router();
router.use(expressAuth, expressAdmin);

router.get("/", asyncHandler(async (req) => {
  const q = await validateQuery(req, staffQuerySchema);
  const result = await StaffService.getAdminStaff(q);
  return ResponseHelper.pagination(result.staff, result.pagination, "Staff retrieved");
}));

router.post("/", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "staff", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, createStaffSchema);
  const staff = await StaffService.createStaff(body, (req as any).user.sub, req);
  return ResponseHelper.created(staff, "Staff created");
}));

router.put("/reorder", asyncHandler(async (req) => {
  const body = await validateBody(req, reorderStaffSchema);
  await StaffService.reorderStaff(body.orderedIds, (req as any).user.sub, req);
  return ResponseHelper.updated(null, "Staff reordered");
}));

router.get("/:id", asyncHandler(async (req) => {
  const staff = await StaffService.getStaffById(req.params.id);
  return ResponseHelper.success(staff, "Staff retrieved");
}));

router.put("/:id", upload.single("file"), asyncHandler(async (req) => {
  coerceFormData(req);
  if (req.file) {
    const result = await UploadService.uploadImage(req.file.buffer, req.file.originalname, "staff", (req as any).user.sub, req);
    req.body.imageUrl = result.url;
    req.body.cloudinaryId = result.publicId;
  }
  const body = await validateBody(req, updateStaffSchema);
  const staff = await StaffService.updateStaff(req.params.id, body, (req as any).user.sub, req);
  return ResponseHelper.updated(staff, "Staff updated");
}));

router.patch("/:id/status", asyncHandler(async (req) => {
  const body = await validateBody(req, staffStatusSchema);
  const staff = await StaffService.updateStaffStatus(req.params.id, body.isActive, (req as any).user.sub, req);
  return ResponseHelper.updated(staff, "Staff status updated");
}));

router.delete("/:id", asyncHandler(async (req) => {
  await StaffService.deleteStaff(req.params.id, (req as any).user.sub, req);
  return ResponseHelper.deleted("Staff deleted");
}));

export { router };
