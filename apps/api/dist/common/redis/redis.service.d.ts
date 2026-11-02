import Redis from "ioredis";
export declare class RedisService {
    private readonly redisClient;
    private readonly logger;
    constructor(redisClient: Redis);
    acquireLock(key: string, value: string, ttlSeconds: number): Promise<boolean>;
    releaseLock(key: string, value: string): Promise<boolean>;
    getClient(): Redis;
}
