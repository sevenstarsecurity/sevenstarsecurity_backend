import pino from "pino";
import { env } from "@/config/env";

const isDev = env.NODE_ENV === "development";
const isTest = env.NODE_ENV === "test";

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

export const logger = pino({
  level: isTest ? "silent" : isDev ? "debug" : "info",
  transport: isTest ? undefined : transport,
  serializers: {
    req: pino.stdSerializers.req,
    res: pino.stdSerializers.res,
    err: pino.stdSerializers.err,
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
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createRequestLogger() {
  return logger.child({ context: "http" });
}

export function createAuditLogger() {
  return logger.child({ context: "audit" });
}
