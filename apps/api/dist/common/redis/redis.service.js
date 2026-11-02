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
var RedisService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisService = void 0;
const common_1 = require("@nestjs/common");
const ioredis_1 = require("ioredis");
let RedisService = RedisService_1 = class RedisService {
    redisClient;
    logger = new common_1.Logger(RedisService_1.name);
    constructor(redisClient) {
        this.redisClient = redisClient;
    }
    async acquireLock(key, value, ttlSeconds) {
        try {
            const result = await this.redisClient.set(key, value, "EX", ttlSeconds, "NX");
            return result === "OK";
        }
        catch (err) {
            this.logger.error(`Error acquiring lock for key ${key}:`, err);
            return false;
        }
    }
    async releaseLock(key, value) {
        const luaScript = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;
        try {
            const result = await this.redisClient.eval(luaScript, 1, key, value);
            return result === 1;
        }
        catch (err) {
            this.logger.error(`Error releasing lock for key ${key}:`, err);
            return false;
        }
    }
    getClient() {
        return this.redisClient;
    }
};
exports.RedisService = RedisService;
exports.RedisService = RedisService = RedisService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [ioredis_1.default])
], RedisService);
//# sourceMappingURL=redis.service.js.map