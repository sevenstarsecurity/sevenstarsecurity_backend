"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const upload_1 = require("../../middleware/upload");
const client_service_1 = require("../../services/client.service");
const upload_service_1 = require("../../services/upload.service");
const validation_1 = require("../../validation");
const client_validation_1 = require("../../validations/client.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, client_validation_1.clientQuerySchema);
    const result = await client_service_1.ClientService.getAdminClients(q);
    return response_helper_1.ResponseHelper.pagination(result.clients, result.pagination, "Clients retrieved");
}));
router.post("/", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "clients", req.user.sub, req);
        req.body.logoUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, client_validation_1.createClientSchema);
    const client = await client_service_1.ClientService.createClient(body, req.user.sub, req);
    return response_helper_1.ResponseHelper.created(client, "Client created");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const client = await client_service_1.ClientService.getClientById(req.params.id);
    return response_helper_1.ResponseHelper.success(client, "Client retrieved");
}));
router.put("/:id", upload_1.upload.single("file"), (0, async_handler_helper_1.asyncHandler)(async (req) => {
    (0, upload_1.coerceFormData)(req);
    if (req.file) {
        const result = await upload_service_1.UploadService.uploadImage(req.file.buffer, req.file.originalname, "clients", req.user.sub, req);
        req.body.logoUrl = result.url;
        req.body.cloudinaryId = result.publicId;
    }
    const body = await (0, validation_1.validateBody)(req, client_validation_1.updateClientSchema);
    const client = await client_service_1.ClientService.updateClient(req.params.id, body, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(client, "Client updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await client_service_1.ClientService.deleteClient(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Client deleted");
}));
router.patch("/:id/status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const client = await client_service_1.ClientService.updateClientStatus(req.params.id, req.body.isActive, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(client, "Client status updated");
}));
router.put("/reorder", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await client_service_1.ClientService.reorderClients(req.body.orderedIds, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Clients reordered");
}));
//# sourceMappingURL=clients.routes.js.map