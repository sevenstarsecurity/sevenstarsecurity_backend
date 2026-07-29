"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const pino_logger_1 = require("../lib/pino-logger");
class Logger {
    info(message, meta) {
        if (meta !== undefined) {
            pino_logger_1.logger.info(meta, message);
        }
        else {
            pino_logger_1.logger.info(message);
        }
    }
    warn(message, meta) {
        if (meta !== undefined) {
            pino_logger_1.logger.warn(meta, message);
        }
        else {
            pino_logger_1.logger.warn(message);
        }
    }
    error(message, meta) {
        if (meta !== undefined) {
            pino_logger_1.logger.error(meta, message);
        }
        else {
            pino_logger_1.logger.error(message);
        }
    }
    debug(message, meta) {
        if (meta !== undefined) {
            pino_logger_1.logger.debug(meta, message);
        }
        else {
            pino_logger_1.logger.debug(message);
        }
    }
    request(meta) {
        const formattedLog = `${meta.method} ${meta.route} ${meta.status} - ${meta.executionTime}`;
        if (meta.status >= 500) {
            pino_logger_1.logger.error({ ...meta }, `[REQUEST] ${formattedLog}`);
        }
        else if (meta.status >= 400) {
            pino_logger_1.logger.warn({ ...meta }, `[REQUEST] ${formattedLog}`);
        }
        else {
            pino_logger_1.logger.info({ ...meta }, `[REQUEST] ${formattedLog}`);
        }
    }
}
exports.logger = new Logger();
//# sourceMappingURL=logger.js.map