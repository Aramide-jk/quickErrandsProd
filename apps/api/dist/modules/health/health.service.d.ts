import { DataSource } from "typeorm";
import Redis from "ioredis";
export interface HealthCheckResult {
    status: "ok" | "degraded" | "error";
    timestamp: string;
    uptimeSeconds: number;
    version: string;
    services: {
        database: "healthy" | "unhealthy";
        redis: "healthy" | "unhealthy";
    };
}
export declare class HealthService {
    private readonly dataSource?;
    private readonly redisClient?;
    constructor(dataSource?: DataSource | undefined, redisClient?: Redis | undefined);
    checkHealth(): Promise<HealthCheckResult>;
}
