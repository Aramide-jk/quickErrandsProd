import { Injectable, Logger } from "@nestjs/common";
import Redis from "ioredis";

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly redisClient: Redis) {}

  /**
   * Acquire a distributed lock with TTL using SET key value NX EX ttlSeconds.
   */
  async acquireLock(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<boolean> {
    try {
      const result = await this.redisClient.set(
        key,
        value,
        "EX",
        ttlSeconds,
        "NX",
      );
      return result === "OK";
    } catch (err) {
      this.logger.error(`Error acquiring lock for key ${key}:`, err);
      return false;
    }
  }

  /**
   * Release lock safely using Lua script to guarantee only the owner releases it.
   */
  async releaseLock(key: string, value: string): Promise<boolean> {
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
    } catch (err) {
      this.logger.error(`Error releasing lock for key ${key}:`, err);
      return false;
    }
  }

  getClient(): Redis {
    return this.redisClient;
  }
}
