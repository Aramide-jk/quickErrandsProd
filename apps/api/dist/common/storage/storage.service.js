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
Object.defineProperty(exports, "__esModule", { value: true });
exports.StorageService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const node_crypto_1 = require("node:crypto");
const ALLOWED_MIME_TYPES = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "application/pdf",
]);
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_DOC_SIZE = 10 * 1024 * 1024;
let StorageService = class StorageService {
    config;
    s3Client;
    publicBucket;
    privateBucket;
    publicDomain;
    constructor(config) {
        this.config = config;
        const accountId = this.config.get("R2_ACCOUNT_ID", "local-r2-account");
        const accessKeyId = this.config.get("R2_ACCESS_KEY_ID", "local-access-key");
        const secretAccessKey = this.config.get("R2_SECRET_ACCESS_KEY", "local-secret-key");
        this.publicBucket = this.config.get("R2_BUCKET_PUBLIC", "quickerrand-public");
        this.privateBucket = this.config.get("R2_BUCKET_PRIVATE", "quickerrand-private");
        this.publicDomain = this.config.get("R2_PUBLIC_DOMAIN", "https://cdn.quickerrand.app").replace(/\/$/, "");
        this.s3Client = new client_s3_1.S3Client({
            region: "auto",
            endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
            credentials: {
                accessKeyId,
                secretAccessKey,
            },
        });
    }
    async getPresignedUploadUrl(request) {
        if (!ALLOWED_MIME_TYPES.has(request.contentType.toLowerCase())) {
            throw new common_1.BadRequestException(`Disallowed file type: ${request.contentType}. Allowed types: ${Array.from(ALLOWED_MIME_TYPES).join(", ")}`);
        }
        const maxSize = request.contentType === "application/pdf" ? MAX_DOC_SIZE : MAX_IMAGE_SIZE;
        if (request.fileSizeBytes && request.fileSizeBytes > maxSize) {
            throw new common_1.BadRequestException(`File size exceeds maximum permitted limit (${maxSize / (1024 * 1024)}MB)`);
        }
        const sanitizedFilename = request.filename.replace(/[^a-zA-Z0-9._-]/g, "_");
        const fileKey = `${request.folder}/${(0, node_crypto_1.randomUUID)()}-${sanitizedFilename}`;
        const bucket = request.bucketType === "public" ? this.publicBucket : this.privateBucket;
        const expiresIn = 900;
        const uploadUrl = await this.generateSignedUrl(bucket, fileKey, request.contentType, expiresIn);
        return {
            uploadUrl,
            fileKey,
            publicUrl: request.bucketType === "public" ? `${this.publicDomain}/${fileKey}` : undefined,
            expiresInSeconds: expiresIn,
        };
    }
    async generateSignedUrl(bucket, key, contentType, expiresIn) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket: bucket,
            Key: key,
            ContentType: contentType,
        });
        return (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, { expiresIn });
    }
    async getPresignedDownloadUrl(fileKey, expiresIn = 300) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket: this.privateBucket,
            Key: fileKey,
        });
        return (0, s3_request_presigner_1.getSignedUrl)(this.s3Client, command, { expiresIn });
    }
};
exports.StorageService = StorageService;
exports.StorageService = StorageService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], StorageService);
//# sourceMappingURL=storage.service.js.map