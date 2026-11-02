import { Controller, Post, Body, UseGuards } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { StorageService, PresignedUploadResponse } from "./storage.service";
import { PresignedUploadDto } from "./dto/upload.dto";
import { JwtAuthGuard } from "../guards/jwt-auth.guard";

@ApiTags("Storage & Uploads")
@Controller("uploads")
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post("presigned-url")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: "Get presigned PUT upload URL for Cloudflare R2" })
  @ApiResponse({ status: 201, description: "Presigned URL generated successfully" })
  async getPresignedUrl(@Body() dto: PresignedUploadDto): Promise<PresignedUploadResponse> {
    return this.storageService.getPresignedUploadUrl(dto);
  }
}
