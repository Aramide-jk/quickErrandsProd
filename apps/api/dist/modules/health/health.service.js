"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const ioredis_1 = require("ioredis");
let HealthService = class HealthService {
    dataSource;
    redisClient;
    constructor(dataSource, redisClient) {
        this.dataSource = dataSource;
        this.redisClient = redisClient;
    }
    async checkHealth() {
        let databaseStatus = "healthy";
        let redisStatus = "healthy";
        if (this.dataSource) {
            try {
                await this.dataSource.query("SELECT 1");
            }
            catch {
                databaseStatus = "unhealthy";
            }
        }
        if (this.redisClient) {
            try {
                const ping = await this.redisClient.ping();
                if (ping !== "PONG") {
                    redisStatus = "unhealthy";
                }
            }
            catch {
                redisStatus = "unhealthy";
            }
        }
        const overallStatus = databaseStatus === "healthy" && redisStatus === "healthy"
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
};
exports.HealthService = HealthService;
exports.HealthService = HealthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Optional)()),
    __param(1, (0, common_1.Optional)()),
    __param(1, (0, common_1.Inject)("REDIS_CLIENT")),
    __metadata("design:paramtypes", [typeorm_1.DataSource,
        ioredis_1.default])
], HealthService);
//# sourceMappingURL=health.service.js.map