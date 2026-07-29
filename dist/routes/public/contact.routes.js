"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const contact_service_1 = require("../../services/contact.service");
const validation_1 = require("../../validation");
const contact_validation_1 = require("../../validations/contact.validation");
const router = (0, express_1.Router)();
exports.router = router;
router.post("/", (0, async_handler_helper_1.asyncHandler)(async (req) => {
    const body = await (0, validation_1.validateBody)(req, contact_validation_1.createContactSchema);
    const contact = await contact_service_1.ContactService.submitContact(body, req);
    return response_helper_1.ResponseHelper.created(contact, "Contact submitted");
}));
//# sourceMappingURL=contact.routes.js.map