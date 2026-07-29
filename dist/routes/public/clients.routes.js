"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.router = void 0;
const express_1 = require("express");
const async_handler_helper_1 = require("../../helpers/async-handler.helper");
const response_helper_1 = require("../../helpers/response.helper");
const client_service_1 = require("../../services/client.service");
const router = (0, express_1.Router)();
exports.router = router;
router.get("/", (0, async_handler_helper_1.asyncHandler)(async (_req) => {
    const clients = await client_service_1.ClientService.getActiveClients();
    return response_helper_1.ResponseHelper.success(clients, "Clients retrieved");
}));
//# sourceMappingURL=clients.routes.js.map