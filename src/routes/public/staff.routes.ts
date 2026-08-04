import { Router } from "express";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { StaffService } from "@/services/staff.service";

const router = Router();

router.get("/", asyncHandler(async (_req) => {
  const staff = await StaffService.getActiveStaff();
  return ResponseHelper.success(staff, "Staff retrieved");
}));

export { router };