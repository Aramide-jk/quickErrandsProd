export declare class PresignedUploadDto {
    bucketType: "public" | "private";
    folder: "vendors" | "catalog" | "runners" | "chat" | "avatars";
    filename: string;
    contentType: string;
    fileSizeBytes?: number;
}
