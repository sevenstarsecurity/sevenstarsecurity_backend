"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const async_handler_helper_1 = require("../helpers/async-handler.helper");
const response_helper_1 = require("../helpers/response.helper");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
exports.router = router;
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });
router.get("/protected", auth_1.expressAuth, (0, async_handler_helper_1.asyncHandler)(async (req) => {
    return response_helper_1.ResponseHelper.success({ user: req.user, message: "You have accessed a protected route" });
}));
router.post("/upload", upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    return response_helper_1.ResponseHelper.success({ file: req.file ? { name: req.file.originalname, size: req.file.size, type: req.file.mimetype } : null, body: req.body }, "Upload test");
}));
//# sourceMappingURL=test.routes.js.map