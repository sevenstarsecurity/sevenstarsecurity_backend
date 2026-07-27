import { logger as pinoLogger } from "@/lib/pino-logger";

export type LogLevel = "info" | "warn" | "error" | "debug";

export interface RequestLogMeta {
  timestamp: string;
  method: string;
  route: string;
  status: number;
  executionTime: string;
}

class Logger {
  public info(message: string, meta?: any): void {
    if (meta !== undefined) {
      pinoLogger.info(meta, message);
    } else {
      pinoLogger.info(message);
    }
  }

  public warn(message: string, meta?: any): void {
    if (meta !== undefined) {
      pinoLogger.warn(meta, message);
    } else {
      pinoLogger.warn(message);
    }
  }

  public error(message: string, meta?: any): void {
    if (meta !== undefined) {
      pinoLogger.error(meta, message);
    } else {
      pinoLogger.error(message);
    }
  }

  public debug(message: string, meta?: any): void {
    if (meta !== undefined) {
      pinoLogger.debug(meta, message);
    } else {
      pinoLogger.debug(message);
    }
  }

  public request(meta: RequestLogMeta): void {
    const formattedLog = `${meta.method} ${meta.route} ${meta.status} - ${meta.executionTime}`;
    if (meta.status >= 500) {
      pinoLogger.error({ ...meta }, `[REQUEST] ${formattedLog}`);
    } else if (meta.status >= 400) {
      pinoLogger.warn({ ...meta }, `[REQUEST] ${formattedLog}`);
    } else {
      pinoLogger.info({ ...meta }, `[REQUEST] ${formattedLog}`);
    }
  }
}

export const logger = new Logger();
