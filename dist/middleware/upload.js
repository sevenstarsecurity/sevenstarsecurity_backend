"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
exports.coerceFormData = coerceFormData;
const multer_1 = __importDefault(require("multer"));
const storage = multer_1.default.memoryStorage();
exports.upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 10 * 1024 * 1024 },
});
function coerceFormData(req) {
    if (!req.file)
        return;
    const body = req.body;
    for (const key of Object.keys(body)) {
        const val = body[key];
        if (typeof val !== "string")
            continue;
        if (val === "true") {
            body[key] = true;
            continue;
        }
        if (val === "false") {
            body[key] = false;
            continue;
        }
        if (/^-?\d+(\.\d+)?$/.test(val)) {
            const num = Number(val);
            if (!isNaN(num))
                body[key] = num;
        }
    }
}
//# sourceMappingURL=upload.js.map