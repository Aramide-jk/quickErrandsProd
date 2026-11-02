import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { GlobalExceptionFilter } from "../src/common/filters/http-exception.filter";
import { DataSource } from "typeorm";
import { AccountRoleType } from "../src/modules/auth/entities/account-role.entity";

describe("Runner Onboarding, Presence & Gas Safety Gate E2E", () => {
  let app: INestApplication;
  let runnerToken: string;
  let runnerAccountId: string;
  let runnerId: string;
  let adminToken: string;
  let adminAccountId: string;
  let campusId: string;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    process.env.DB_PORT = "5433";
    process.env.DB_PASSWORD = "postgres";
    process.env.JWT_SECRET = "super-secret-key-that-is-at-least-32-chars-long";

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalExceptionFilter());
    app.setGlobalPrefix("api/v1");
    await app.init();

    // 1. Get ABU Samaru campus ID
    const campusRes = await request(app.getHttpServer()).get("/api/v1/campuses");
    campusId = campusRes.body.find((c: any) => c.code === "ABU_SAMARU").id;

    // 2. Register runner account
    const runnerRes = await request(app.getHttpServer())
      .post("/api/v1/auth/register")
      .send({
        email: `runner.candidate.${Date.now()}@abu.edu.ng`,
        phone: `+23480${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: "RunnerPassword123!",
        fullName: "Aliyu Haruna",
      });
    runnerToken = runnerRes.body.accessToken;
    runnerAccountId = runnerRes.body.user.id;

    // 3. Register and promote admin account
    const adminRes = await request(app.getHttpServer())
      .post("/api/v1/auth/register")
      .send({
        email: `super.admin.${Date.now()}@abu.edu.ng`,
        phone: `+23480${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: "AdminPassword123!",
        fullName: "System Admin",
      });
    adminToken = adminRes.body.accessToken;
    adminAccountId = adminRes.body.user.id;

    // Assign SUPER_ADMIN role in database directly for setup
    const dataSource = app.get(DataSource);
    await dataSource.query(
      `INSERT INTO account_roles (id, account_id, role) VALUES (gen_random_uuid(), $1, $2)`,
      [adminAccountId, AccountRoleType.SUPER_ADMIN],
    );
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("POST /api/v1/runners/onboard creates a runner profile with isGasEligible strictly FALSE", async () => {
    const res = await request(app.getHttpServer())
      .post("/api/v1/runners/onboard")
      .set("Authorization", `Bearer ${runnerToken}`)
      .send({
        campusId,
        vehicleType: "MOTORCYCLE",
        studentIdUrl: "runners/student_id.pdf",
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    runnerId = res.body.id;

    // PRODUCT INVARIANT: Never eligible for cooking gas upon onboarding
    expect(res.body.isGasEligible).toBe(false);
    expect(res.body.status).toBe("PENDING_REVIEW");
  });

  it("PATCH /api/v1/runners/me/status blocks unapproved runner from going online", async () => {
    await request(app.getHttpServer())
      .patch("/api/v1/runners/me/status")
      .set("Authorization", `Bearer ${runnerToken}`)
      .send({ isOnline: true })
      .expect(403);
  });

  it("PATCH /api/v1/admin/runners/:id/gas-eligibility rejects non-admin with 403", async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/runners/${runnerId}/gas-eligibility`)
      .set("Authorization", `Bearer ${runnerToken}`)
      .send({ isEligible: true })
      .expect(403);
  });

  it("PATCH /api/v1/admin/runners/:id/status allows Super Admin to approve runner", async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/admin/runners/${runnerId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "APPROVED" })
      .expect(200);

    expect(res.body.status).toBe("APPROVED");
    expect(res.body.isVerified).toBe(true);
  });

  it("PATCH /api/v1/runners/me/status allows approved runner to go online", async () => {
    const res = await request(app.getHttpServer())
      .patch("/api/v1/runners/me/status")
      .set("Authorization", `Bearer ${runnerToken}`)
      .send({ isOnline: true })
      .expect(200);

    expect(res.body.isOnline).toBe(true);
  });

  it("POST /api/v1/runners/me/location updates runner GPS location in PostGIS", async () => {
    const res = await request(app.getHttpServer())
      .post("/api/v1/runners/me/location")
      .set("Authorization", `Bearer ${runnerToken}`)
      .send({
        latitude: 11.1523,
        longitude: 7.6489,
        accuracyMeters: 5.0,
      })
      .expect(200);

    expect(res.body.success).toBe(true);
  });

  it("PATCH /api/v1/admin/runners/:id/gas-eligibility allows Super Admin to grant Cooking Gas safety certification", async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/admin/runners/${runnerId}/gas-eligibility`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isEligible: true })
      .expect(200);

    expect(res.body.isGasEligible).toBe(true);
    expect(res.body.gasEligibilityApprovedBy).toBe(adminAccountId);
    expect(res.body.gasEligibilityApprovedAt).toBeDefined();

    // Verify runner profile now reflects gas certification
    const profileRes = await request(app.getHttpServer())
      .get("/api/v1/runners/me/profile")
      .set("Authorization", `Bearer ${runnerToken}`)
      .expect(200);

    expect(profileRes.body.isGasEligible).toBe(true);
  });
});
