"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UploadRepository = void 0;
const prisma_1 = __importDefault(require("../lib/prisma"));
class UploadRepository {
    static async writeActivityLog(data) {
        await prisma_1.default.activityLog.create({ data });
    }
}
exports.UploadRepository = UploadRepository;
//# sourceMappingURL=upload.repository.js.map