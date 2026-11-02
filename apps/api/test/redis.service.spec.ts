import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { RedisService } from "../src/common/redis/redis.service";
import Redis from "ioredis";

describe("RedisService Distributed Locking", () => {
  let redisService: RedisService;
  let redisClient: Redis;

  beforeEach(() => {
    redisClient = new Redis({
      host: process.env.REDIS_HOST || "localhost",
      port: parseInt(process.env.REDIS_PORT || "6379", 10),
      lazyConnect: true,
    });
    redisService = new RedisService(redisClient);
  });

  afterEach(async () => {
    if (redisClient.status === "ready") {
      await redisClient.quit();
    }
  });

  it("should acquire lock when key is free", async () => {
    await redisClient.connect();
    const lockKey = "lock:test:order-123";
    const lockValue = "node-1";

    // Clean up
    await redisClient.del(lockKey);

    const acquired = await redisService.acquireLock(lockKey, lockValue, 10);
    expect(acquired).toBe(true);

    // Second acquire with different value should fail
    const secondAcquire = await redisService.acquireLock(lockKey, "node-2", 10);
    expect(secondAcquire).toBe(false);

    // Release lock
    const released = await redisService.releaseLock(lockKey, lockValue);
    expect(released).toBe(true);

    // After release, should be able to acquire again
    const thirdAcquire = await redisService.acquireLock(lockKey, "node-2", 10);
    expect(thirdAcquire).toBe(true);

    await redisService.releaseLock(lockKey, "node-2");
  });
});
