import { describe, it, expect, vi, beforeEach } from "vitest";
import { BadRequestException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { StorageService } from "../src/common/storage/storage.service";

describe("StorageService", () => {
  let storageService: StorageService;
  let configService: ConfigService;

  beforeEach(() => {
    configService = {
      get: vi.fn((key: string, defaultValue?: any) => {
        const config: Record<string, any> = {
          R2_ACCOUNT_ID: "test-account-id",
          R2_ACCESS_KEY_ID: "test-access-key",
          R2_SECRET_ACCESS_KEY: "test-secret-key",
          R2_BUCKET_PUBLIC: "quickerrand-public",
          R2_BUCKET_PRIVATE: "quickerrand-private",
          R2_PUBLIC_DOMAIN: "https://cdn.quickerrand.app",
        };
        return config[key] ?? defaultValue;
      }),
    } as unknown as ConfigService;

    storageService = new StorageService(configService);
  });

  it("should generate a presigned PUT URL for a valid public image", async () => {
    // Mock getSignedUrl internally
    vi.spyOn(storageService as any, "generateSignedUrl").mockResolvedValue(
      "https://test-account-id.r2.cloudflarestorage.com/quickerrand-public/vendors/logo.png?X-Amz-Signature=xyz",
    );

    const result = await storageService.getPresignedUploadUrl({
      bucketType: "public",
      folder: "vendors",
      filename: "logo.png",
      contentType: "image/png",
    });

    expect(result).toHaveProperty("uploadUrl");
    expect(result.uploadUrl).toContain("quickerrand-public");
    expect(result).toHaveProperty("fileKey");
    expect(result.fileKey).toMatch(/^vendors\/[a-f0-9-]+-logo\.png$/);
    expect(result.publicUrl).toContain("https://cdn.quickerrand.app/vendors/");
  });

  it("should reject disallowed MIME types with BadRequestException", async () => {
    await expect(
      storageService.getPresignedUploadUrl({
        bucketType: "public",
        folder: "vendors",
        filename: "script.exe",
        contentType: "application/x-msdownload",
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it("should not return a public URL for private documents", async () => {
    vi.spyOn(storageService as any, "generateSignedUrl").mockResolvedValue(
      "https://test-account-id.r2.cloudflarestorage.com/quickerrand-private/runners/doc.pdf?signature",
    );

    const result = await storageService.getPresignedUploadUrl({
      bucketType: "private",
      folder: "runners",
      filename: "id_card.pdf",
      contentType: "application/pdf",
    });

    expect(result.publicUrl).toBeUndefined();
    expect(result.fileKey).toMatch(/^runners\/[a-f0-9-]+-id_card\.pdf$/);
  });
});
