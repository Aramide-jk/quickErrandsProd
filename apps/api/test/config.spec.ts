import { describe, it, expect } from "vitest";
import { validateConfig } from "../src/config/env.validation";

describe("Environment Configuration Validation", () => {
  it("should successfully validate complete environment configuration", () => {
    const validEnv = {
      NODE_ENV: "test",
      PORT: 4000,
      DB_HOST: "localhost",
      DB_PORT: 5432,
      DB_USER: "postgres",
      DB_PASSWORD: "postgres",
      DB_NAME: "quickerrand",
      REDIS_HOST: "localhost",
      REDIS_PORT: 6379,
      JWT_SECRET: "super-secret-key-that-is-at-least-32-chars-long",
      JWT_EXPIRES_IN: "15m",
      REFRESH_TOKEN_EXPIRES_IN: "7d",
      S3_ENDPOINT: "http://localhost:9000",
      S3_REGION: "auto",
      S3_ACCESS_KEY: "minioadmin",
      S3_SECRET_KEY: "minioadmin",
      S3_PUBLIC_BUCKET: "quickerrand-public",
      S3_PRIVATE_BUCKET: "quickerrand-private",
      CDN_BASE_URL: "http://localhost:9000/quickerrand-public",
    };

    const validated = validateConfig(validEnv);
    expect(validated.PORT).toBe(4000);
    expect(validated.DB_NAME).toBe("quickerrand");
    expect(validated.NODE_ENV).toBe("test");
  });

  it("should throw error if required database or jwt secrets are missing", () => {
    const invalidEnv = {
      NODE_ENV: "production",
      // Missing DB_PASSWORD, JWT_SECRET
    };

    expect(() => validateConfig(invalidEnv)).toThrow();
  });
});
