import { ConfigService } from "@nestjs/config";
export interface PresignedUploadRequest {
    bucketType: "public" | "private";
    folder: "vendors" | "catalog" | "runners" | "chat" | "avatars";
    filename: string;
    contentType: string;
    fileSizeBytes?: number;
}
export interface PresignedUploadResponse {
    uploadUrl: string;
    fileKey: string;
    publicUrl?: string;
    expiresInSeconds: number;
}
export declare class StorageService {
    private readonly config;
    private readonly s3Client;
    private readonly publicBucket;
    private readonly privateBucket;
    private readonly publicDomain;
    constructor(config: ConfigService);
    getPresignedUploadUrl(request: PresignedUploadRequest): Promise<PresignedUploadResponse>;
    protected generateSignedUrl(bucket: string, key: string, contentType: string, expiresIn: number): Promise<string>;
    getPresignedDownloadUrl(fileKey: string, expiresIn?: number): Promise<string>;
}
