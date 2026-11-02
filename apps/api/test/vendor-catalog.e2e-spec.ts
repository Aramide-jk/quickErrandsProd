import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Test, TestingModule } from "@nestjs/testing";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { GlobalExceptionFilter } from "../src/common/filters/http-exception.filter";

describe("Vendor & Catalog E2E Lifecycle", () => {
  let app: INestApplication;
  let ownerToken: string;
  let intruderToken: string;
  let campusId: string;
  let vendorId: string;
  let itemId: string;
  let groupId: string;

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

    // 2. Register Vendor Owner
    const ownerRes = await request(app.getHttpServer())
      .post("/api/v1/auth/register")
      .send({
        email: `vendor.owner.${Date.now()}@abu.edu.ng`,
        phone: `+23480${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: "OwnerPassword123!",
        fullName: "Hajiya Bilkisu",
      });
    ownerToken = ownerRes.body.accessToken;

    // 3. Register Intruder User
    const intruderRes = await request(app.getHttpServer())
      .post("/api/v1/auth/register")
      .send({
        email: `intruder.${Date.now()}@abu.edu.ng`,
        phone: `+23480${Math.floor(10000000 + Math.random() * 90000000)}`,
        password: "IntruderPassword123!",
        fullName: "Intruder Dan",
      });
    intruderToken = intruderRes.body.accessToken;
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it("POST /api/v1/vendors creates a vendor store and grants VENDOR_MANAGER role", async () => {
    const res = await request(app.getHttpServer())
      .post("/api/v1/vendors")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        campusId,
        name: `Bilkisu Kitchen ${Date.now()}`,
        category: "FOOD_AND_DRINKS",
        description: "Fresh homemade Nigerian meals",
        addressText: "Behind Ribadu Hall, Samaru Campus",
        latitude: 11.1568,
        longitude: 7.6489,
        phone: "+2348033221100",
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.category).toBe("FOOD_AND_DRINKS");
    expect(res.body.isOpen).toBe(true);
    vendorId = res.body.id;

    // Verify owner now has VENDOR_OWNER role
    const profileRes = await request(app.getHttpServer())
      .get("/api/v1/auth/me")
      .set("Authorization", `Bearer ${ownerToken}`)
      .expect(200);

    expect(profileRes.body.roles).toContain("VENDOR_OWNER");
  });

  it("PATCH /api/v1/vendors/:id rejects unauthorized intruder with 403 Forbidden", async () => {
    await request(app.getHttpServer())
      .patch(`/api/v1/vendors/${vendorId}`)
      .set("Authorization", `Bearer ${intruderToken}`)
      .send({
        name: "Hacked Kitchen",
      })
      .expect(403);
  });

  it("PATCH /api/v1/vendors/:id allows vendor owner to update profile", async () => {
    const res = await request(app.getHttpServer())
      .patch(`/api/v1/vendors/${vendorId}`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        description: "Updated description: Best local delicacies",
      })
      .expect(200);

    expect(res.body.description).toBe("Updated description: Best local delicacies");
  });

  it("POST /api/v1/vendors/:vendorId/catalog/items creates an item with integer kobo price", async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/vendors/${vendorId}/catalog/items`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Tuwo Shinkafa & Miyan Kuka",
        description: "Served with assorted soft meat",
        priceKobo: 180000, // 1,800 NGN
        isAvailable: true,
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.priceKobo).toBe(180000);
    itemId = res.body.id;
  });

  it("POST /api/v1/vendors/:vendorId/catalog/items rejects negative price with 400 Bad Request", async () => {
    await request(app.getHttpServer())
      .post(`/api/v1/vendors/${vendorId}/catalog/items`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Negative Price Item",
        priceKobo: -100,
      })
      .expect(400);
  });

  it("POST /api/v1/vendors/:vendorId/catalog/items/:itemId/option-groups creates option group", async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/vendors/${vendorId}/catalog/items/${itemId}/option-groups`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Meat Selection",
        minSelectable: 1,
        maxSelectable: 2,
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.name).toBe("Meat Selection");
    groupId = res.body.id;
  });

  it("POST /api/v1/vendors/:vendorId/catalog/option-groups/:groupId/options creates choice option", async () => {
    const res = await request(app.getHttpServer())
      .post(`/api/v1/vendors/${vendorId}/catalog/option-groups/${groupId}/options`)
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        name: "Extra Goat Meat",
        priceDeltaKobo: 50000, // +500 NGN
        isAvailable: true,
      })
      .expect(201);

    expect(res.body).toHaveProperty("id");
    expect(res.body.priceDeltaKobo).toBe(50000);
  });

  it("GET /api/v1/campuses/:campusId/vendors lists vendor publicly", async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/campuses/${campusId}/vendors`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    const created = res.body.find((v: any) => v.id === vendorId);
    expect(created).toBeDefined();
    expect(created.category).toBe("FOOD_AND_DRINKS");
  });

  it("GET /api/v1/vendors/:vendorId/catalog retrieves catalog with options for buyers", async () => {
    const res = await request(app.getHttpServer())
      .get(`/api/v1/vendors/${vendorId}/catalog`)
      .expect(200);

    expect(Array.isArray(res.body)).toBe(true);
    const item = res.body.find((i: any) => i.id === itemId);
    expect(item).toBeDefined();
    expect(item.name).toBe("Tuwo Shinkafa & Miyan Kuka");
    expect(item.optionGroups).toBeDefined();
    expect(item.optionGroups.length).toBeGreaterThan(0);
    expect(item.optionGroups[0].options[0].name).toBe("Extra Goat Meat");
  });

  it("POST /api/v1/uploads/presigned-url returns valid presigned upload URL for vendor banner", async () => {
    const res = await request(app.getHttpServer())
      .post("/api/v1/uploads/presigned-url")
      .set("Authorization", `Bearer ${ownerToken}`)
      .send({
        bucketType: "public",
        folder: "vendors",
        filename: "kitchen-banner.webp",
        contentType: "image/webp",
      })
      .expect(201);

    expect(res.body).toHaveProperty("uploadUrl");
    expect(res.body).toHaveProperty("fileKey");
    expect(res.body).toHaveProperty("publicUrl");
    expect(res.body.publicUrl).toContain("cdn.quickerrand.app/vendors/");
  });
});
