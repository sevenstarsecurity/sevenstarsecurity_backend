"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
exports.createRequestLogger = createRequestLogger;
exports.createAuditLogger = createAuditLogger;
const pino_1 = __importDefault(require("pino"));
const env_1 = require("../config/env");
const isDev = env_1.env.NODE_ENV === "development";
const isTest = env_1.env.NODE_ENV === "test";
const transport = isDev
    ? {
        target: "pino/file",
        options: { destination: 1 },
    }
    : {
        target: "pino-daily-rotate-file",
        options: {
            dirname: "./logs",
            filename: "app-%DATE%.log",
            dateFormat: "YYYY-MM-DD",
            maxSize: "100m",
            maxFiles: "30d",
            extension: ".log",
            symlinkName: "current.log",
        },
    };
exports.logger = (0, pino_1.default)({
    level: isTest ? "silent" : isDev ? "debug" : "info",
    transport: isTest ? undefined : transport,
    serializers: {
        req: pino_1.default.stdSerializers.req,
        res: pino_1.default.stdSerializers.res,
        err: pino_1.default.stdSerializers.err,
    },
    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "req.headers['set-cookie']",
            "body.password",
            "body.newPassword",
            "body.currentPassword",
            "body.token",
            "body.refreshToken",
            "body.secret",
        ],
        censor: "[REDACTED]",
    },
    formatters: {
        level(label) {
            return { level: label };
        },
    },
    timestamp: pino_1.default.stdTimeFunctions.isoTime,
});
function createRequestLogger() {
    return exports.logger.child({ context: "http" });
}
function createAuditLogger() {
    return exports.logger.child({ context: "audit" });
}
//# sourceMappingURL=pino-logger.js.map