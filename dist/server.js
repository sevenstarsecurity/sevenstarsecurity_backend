"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const node_fs_1 = require("node:fs");
const app_1 = __importDefault(require("./app"));
const env_1 = require("./config/env");
const logger_1 = require("./lib/logger");
if (!(0, node_fs_1.existsSync)("./logs")) {
    (0, node_fs_1.mkdirSync)("./logs", { recursive: true });
}
const { PORT, HOST } = env_1.env;
const server = app_1.default.listen(PORT, HOST, () => {
    logger_1.logger.info(`🚀 Server running on http://${HOST}:${PORT}`);
    logger_1.logger.info(`   Environment: ${env_1.env.NODE_ENV}`);
    logger_1.logger.info(`   Health: http://localhost:${PORT}/api/health`);
});
function gracefulShutdown(signal) {
    logger_1.logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
        logger_1.logger.info("Server closed");
        process.exit(0);
    });
    setTimeout(() => {
        logger_1.logger.error("Forced shutdown after timeout");
        process.exit(1);
    }, 10000);
}
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
exports.default = server;
//# sourceMappingURL=server.js.map