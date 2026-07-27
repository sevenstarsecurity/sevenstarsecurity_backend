import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { asyncHandler } from "@/helpers/async-handler.helper";
import { ResponseHelper } from "@/helpers/response.helper";
import { expressAuth } from "@/middleware/auth";
import { expressAdmin } from "@/middleware/admin";
import { UploadService } from "@/services/upload.service";
import { validateBody } from "@/validation";

const imageUploadSchema = z.object({
  folder: z.string().min(1, "Folder is required"),
});

const router = Router();
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

router.use(expressAuth, expressAdmin);

router.get("/folders", asyncHandler(async (_req) => {
  const { CLOUDINARY_FOLDER_MAP, FOLDER_NAMES } = require("@/constants/upload.constants");
  return ResponseHelper.success({ folders: FOLDER_NAMES, folderMap: CLOUDINARY_FOLDER_MAP }, "Folders retrieved");
}));

router.post("/image", upload.single("file"), asyncHandler(async (req) => {
  const body = await validateBody(req, imageUploadSchema);
  const file = req.file;
  if (!file) return ResponseHelper.error("File is required", 400);
  const result = await UploadService.uploadImage(file.buffer, file.originalname, body.folder, (req as any).user.sub, req);
  return ResponseHelper.created(result, "Image uploaded successfully");
}));

router.post("/images", upload.array("files", 10), asyncHandler(async (req) => {
  const body = await validateBody(req, imageUploadSchema);
  const files = req.files;
  if (!Array.isArray(files) || files.length === 0) return ResponseHelper.error("Files are required", 400);
  const uploads = files.map((f) => ({ file: f.buffer, filename: f.originalname }));
  const results = await UploadService.uploadImages(uploads, body.folder, (req as any).user.sub, req);
  return ResponseHelper.created(results, "Images uploaded successfully");
}));

export { router };
