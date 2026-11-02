import { Controller, Get } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { HealthService, HealthCheckResult } from "./health.service";

@ApiTags("System Health")
@Controller("health")
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: "Check system health and database/redis connectivity" })
  @ApiResponse({ status: 200, description: "System is healthy" })
  async getHealth(): Promise<HealthCheckResult> {
    return this.healthService.checkHealth();
  }
}
