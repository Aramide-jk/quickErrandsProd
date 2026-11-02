import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";

describe("Application E2E (Health)", () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Provide test environment variables
    process.env.NODE_ENV = "test";
    process.env.DB_PASSWORD = "postgres";
    process.env.JWT_SECRET = "super-secret-key-that-is-at-least-32-chars-long";

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix("api/v1");
    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("GET /api/v1/health returns 200 OK with healthy services", async () => {
    const response = await request(app.getHttpServer())
      .get("/api/v1/health")
      .expect(200);

    expect(response.body.status).toBe("ok");
    expect(response.body.services.database).toBe("healthy");
    expect(response.body.services.redis).toBe("healthy");
    expect(response.body.version).toBe("1.0.0");
  });
});
