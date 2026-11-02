import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class PresignedUploadDto {
  @ApiProperty({ enum: ["public", "private"], example: "public" })
  @IsEnum(["public", "private"])
  bucketType!: "public" | "private";

  @ApiProperty({ enum: ["vendors", "catalog", "runners", "chat", "avatars"], example: "vendors" })
  @IsEnum(["vendors", "catalog", "runners", "chat", "avatars"])
  folder!: "vendors" | "catalog" | "runners" | "chat" | "avatars";

  @ApiProperty({ example: "banner.png" })
  @IsString()
  @IsNotEmpty()
  filename!: string;

  @ApiProperty({ example: "image/png" })
  @IsString()
  @IsNotEmpty()
  contentType!: string;

  @ApiPropertyOptional({ example: 1048576, description: "File size in bytes" })
  @IsNumber()
  @IsOptional()
  fileSizeBytes?: number;
}
