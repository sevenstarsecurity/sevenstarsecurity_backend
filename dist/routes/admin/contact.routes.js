"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const auth_1 = require("../../middleware/auth");
const admin_1 = require("../../middleware/admin");
const contact_service_1 = require("../../services/contact.service");
const validation_1 = require("../../validation");
const contact_validation_1 = require("../../validations/contact.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.use(auth_1.expressAuth, admin_1.expressAdmin);
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const q = await (0, validation_1.validateQuery)(req, contact_validation_1.contactQuerySchema);
    const result = await contact_service_1.ContactService.getAdminContacts(q);
    return response_helper_1.ResponseHelper.pagination(result.contacts, result.pagination, "Contacts retrieved");
}));
router.get("/stats", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const stats = await contact_service_1.ContactService.getStats();
    return response_helper_1.ResponseHelper.success(stats, "Stats retrieved");
}));
router.get("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const contact = await contact_service_1.ContactService.getContactById(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.success(contact, "Contact retrieved");
}));
router.put("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const contact = await contact_service_1.ContactService.updateStatus(req.params.id, req.body.status, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(contact, "Contact updated");
}));
router.delete("/:id", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await contact_service_1.ContactService.deleteContact(req.params.id, req.user.sub, req);
    return response_helper_1.ResponseHelper.deleted("Contact deleted");
}));
router.post("/bulk-status", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    await contact_service_1.ContactService.bulkUpdateStatus(req.body.ids, req.body.status, req.user.sub, req);
    return response_helper_1.ResponseHelper.updated(null, "Contacts updated");
}));
//# sourceMappingURL=contact.routes.js.map