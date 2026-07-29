export interface MetricsSnapshot {
    timestamp: string;
    memory: {
        total: number;
        free: number;
        used: number;
        usagePercent: number;
    };
    cpu: {
        loadAvg: number[];
        cores: number;
    };
    uptime: number;
    pid: number;
    nodeVersion: string;
    environment: string;
}
export declare function collectMetrics(): MetricsSnapshot;
export declare function getPrometheusMetrics(): string;
export declare function getSentryContext(): Record<string, unknown>;
//# sourceMappingURL=monitoring.d.ts.map