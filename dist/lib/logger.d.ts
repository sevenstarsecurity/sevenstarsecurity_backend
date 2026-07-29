export type LogLevel = "info" | "warn" | "error" | "debug";
export interface RequestLogMeta {
    timestamp: string;
    method: string;
    route: string;
    status: number;
    executionTime: string;
}
declare class Logger {
    info(message: string, meta?: any): void;
    warn(message: string, meta?: any): void;
    error(message: string, meta?: any): void;
    debug(message: string, meta?: any): void;
    request(meta: RequestLogMeta): void;
}
export declare const logger: Logger;
export {};
//# sourceMappingURL=logger.d.ts.map