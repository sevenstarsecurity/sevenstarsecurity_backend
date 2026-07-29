"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectMetrics = collectMetrics;
exports.getPrometheusMetrics = getPrometheusMetrics;
exports.getSentryContext = getSentryContext;
const os_1 = __importDefault(require("os"));
const env_1 = require("../config/env");
function collectMetrics() {
    const freemem = os_1.default.freemem();
    const totalmem = os_1.default.totalmem();
    return {
        timestamp: new Date().toISOString(),
        memory: {
            total: totalmem,
            free: freemem,
            used: totalmem - freemem,
            usagePercent: Math.round(((totalmem - freemem) / totalmem) * 100),
        },
        cpu: {
            loadAvg: os_1.default.loadavg(),
            cores: os_1.default.cpus().length,
        },
        uptime: process.uptime(),
        pid: process.pid,
        nodeVersion: process.version,
        environment: env_1.env.NODE_ENV,
    };
}
function getPrometheusMetrics() {
    const metrics = collectMetrics();
    return [
        `# HELP node_memory_usage_bytes Total memory usage in bytes`,
        `# TYPE node_memory_usage_bytes gauge`,
        `node_memory_usage_bytes ${metrics.memory.used}`,
        `# HELP node_memory_total_bytes Total system memory in bytes`,
        `# TYPE node_memory_total_bytes gauge`,
        `node_memory_total_bytes ${metrics.memory.total}`,
        `# HELP node_memory_free_bytes Free system memory in bytes`,
        `# TYPE node_memory_free_bytes gauge`,
        `node_memory_free_bytes ${metrics.memory.free}`,
        `# HELP node_memory_usage_percent Memory usage percentage`,
        `# TYPE node_memory_usage_percent gauge`,
        `node_memory_usage_percent ${metrics.memory.usagePercent}`,
        `# HELP node_cpu_load_average_1m CPU load average over 1 minute`,
        `# TYPE node_cpu_load_average_1m gauge`,
        `node_cpu_load_average_1m ${metrics.cpu.loadAvg[0] || 0}`,
        `# HELP node_cpu_load_average_5m CPU load average over 5 minutes`,
        `# TYPE node_cpu_load_average_5m gauge`,
        `node_cpu_load_average_5m ${metrics.cpu.loadAvg[1] || 0}`,
        `# HELP node_cpu_load_average_15m CPU load average over 15 minutes`,
        `# TYPE node_cpu_load_average_15m gauge`,
        `node_cpu_load_average_15m ${metrics.cpu.loadAvg[2] || 0}`,
        `# HELP node_uptime_seconds System uptime in seconds`,
        `# TYPE node_uptime_seconds counter`,
        `node_uptime_seconds ${metrics.uptime}`,
        `# HELP node_environment Application environment`,
        `# TYPE node_environment gauge`,
        `node_environment{env="${metrics.environment}"} 1`,
        `# HELP node_version Node.js version`,
        `# TYPE node_version gauge`,
        `node_version{version="${metrics.nodeVersion}"} 1`,
    ].join("\n");
}
function getSentryContext() {
    const metrics = collectMetrics();
    return {
        environment: metrics.environment,
        release: `sevenstar-backend@${process.env.npm_package_version || "0.1.0"}`,
        dist: metrics.nodeVersion,
        tags: {
            pid: metrics.pid,
            uptime: Math.floor(metrics.uptime),
        },
        extra: {
            memory: metrics.memory,
            cpu: metrics.cpu,
        },
    };
}
//# sourceMappingURL=monitoring.js.map