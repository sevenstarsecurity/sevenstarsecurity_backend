"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.prisma = void 0;
const client_1 = require("@prisma/client");
const logger_1 = require("../lib/logger");
const globalForPrisma = globalThis;
const createPrismaClient = () => {
    const isDev = process.env.NODE_ENV === "development";
    const client = new client_1.PrismaClient({
        log: isDev
            ? [
                { emit: "event", level: "query" },
                { emit: "stdout", level: "error" },
                { emit: "stdout", level: "info" },
                { emit: "stdout", level: "warn" },
            ]
            : [{ emit: "stdout", level: "error" }],
    });
    if (isDev) {
        client.$on("query", (e) => {
            const query = e.query ?? e.params?.query ?? "[unknown]";
            const duration = e.duration ?? e.params?.duration ?? 0;
            logger_1.logger.debug(`Prisma Query: ${query} | Duration: ${duration}ms`);
        });
    }
    return client;
};
exports.prisma = globalForPrisma.prisma ?? createPrismaClient();
if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = exports.prisma;
}
exports.default = exports.prisma;
//# sourceMappingURL=prisma.js.map