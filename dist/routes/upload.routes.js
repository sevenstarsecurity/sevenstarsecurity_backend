"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const zod_1 = require("zod");
const async_handler_helper_1 = require("../helpers/async-handler.helper");
const response_helper_1 = require("../helpers/response.helper");
const auth_1 = require("../middleware/auth");
const admin_1 = require("../middleware/admin");
const upload_service_1 = require("../services/upload.service");
const validation_1 = require("../validation");
const imageUploadSchema = zod_1.z.object({
    folder: zod_1.z.string().min(1, "Folder is required"),
});
const router = (0, express_1.Router)();
exports.router = router;
const storage = multer_1.default.memoryStorage();
const upload = (0, multer_1.default)({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/folders", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const { CLOUDINARY_FOLDER_MAP, FOLDER_NAMES } = require("../constants/upload.constants");
    return response_helper_1.ResponseHelper.success({ folders: FOLDER_NAMES, folderMap: CLOUDINARY_FOLDER_MAP }, "Folders retrieved");
}));
router.post("/image", upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, imageUploadSchema);
    const file = req.file;
    if (!file)
        return response_helper_1.ResponseHelper.error("File is required", 400);
    const result = await upload_service_1.UploadService.uploadImage(file.buffer, file.originalname, body.folder, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(result, "Image uploaded successfully");
}));
router.post("/images", upload.array("files", 10), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, imageUploadSchema);
    const files = req.files;
    if (!Array.isArray(files) || files.length === 0)
        return response_helper_1.ResponseHelper.error("Files are required", 400);
    const uploads = files.map((f) => ({ file: f.buffer, filename: f.originalname }));
    const results = await upload_service_1.UploadService.uploadImages(uploads, body.folder, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(results, "Images uploaded successfully");
}));
//# sourceMappingURL=upload.routes.js.map