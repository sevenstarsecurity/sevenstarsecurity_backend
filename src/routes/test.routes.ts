import { Router } from "express";
import multer from "multer";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.get("/protected", expressAuth, asyncHandler(async (req) => {
  return ResponseHelper.success({ user: (req as any).user, message: "You have accessed a protected route" });
}));

router.post("/upload", upload.single("file"), asyncHandler(async (req) => {
  return ResponseHelper.success({ file: req.file ? { name: req.file.originalname, size: req.file.size, type: req.file.mimetype } : null, body: req.body }, "Upload test");
}));

export { router };
