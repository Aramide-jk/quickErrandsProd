import { Injectable, Optional, Inject } from "@nestjs/common";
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

@Injectable()
export class HealthService {
  constructor(
    @Optional() private readonly dataSource?: DataSource,
    @Optional() @Inject("REDIS_CLIENT") private readonly redisClient?: Redis,
  ) {}

  async checkHealth(): Promise<HealthCheckResult> {
    let databaseStatus: "healthy" | "unhealthy" = "healthy";
    let redisStatus: "healthy" | "unhealthy" = "healthy";

    if (this.dataSource) {
      try {
        await this.dataSource.query("SELECT 1");
      } catch {
        databaseStatus = "unhealthy";
      }
    }

    if (this.redisClient) {
      try {
        const ping = await this.redisClient.ping();
        if (ping !== "PONG") {
          redisStatus = "unhealthy";
        }
      } catch {
        redisStatus = "unhealthy";
      }
    }

    const overallStatus =
      databaseStatus === "healthy" && redisStatus === "healthy"
        ? "ok"
        : "degraded";

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      version: "1.0.0",
      services: {
        database: databaseStatus,
        redis: redisStatus,
      },
    };
  }
}
