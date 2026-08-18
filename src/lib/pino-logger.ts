import pino from "pino";
import { env } from "@/config/env";

const isDev = env.NODE_ENV === "development";
const isTest = env.NODE_ENV === "test";

const pinoOptions = {
  level: isTest ? "silent" : isDev ? "debug" : "info",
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
    level(label: string) {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
};

const destination = isTest
  ? undefined
  : isDev
    ? pino.destination(1)
    : pino.destination({ dest: "./logs/app.log", mkdir: true });

export const logger = pino(pinoOptions, destination);

export function createRequestLogger() {
  return logger.child({ context: "http" });
}

export function createAuditLogger() {
  return logger.child({ context: "audit" });
}
