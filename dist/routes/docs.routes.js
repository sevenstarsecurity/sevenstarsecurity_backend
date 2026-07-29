"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../helpers/async-handler.helper");
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("../lib/swagger");
const router = (0, express_1.Router)();
exports.router = router;
router.use("/ui", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    return { success: true, data: swagger_1.swaggerSpec, statusCode: 200 };
}));
//# sourceMappingURL=docs.routes.js.map