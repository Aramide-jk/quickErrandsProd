import { StorageService, PresignedUploadResponse } from "./storage.service";
import { PresignedUploadDto } from "./dto/upload.dto";
export declare class StorageController {
    private readonly storageService;
    constructor(storageService: StorageService);
    getPresignedUrl(dto: PresignedUploadDto): Promise<PresignedUploadResponse>;
}
