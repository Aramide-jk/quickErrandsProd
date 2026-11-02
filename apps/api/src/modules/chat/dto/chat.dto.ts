import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class SendMessageDto {
  @ApiProperty({ example: "I am downstairs at the lobby" })
  @IsString()
  @IsNotEmpty()
  messageText!: string;

  @ApiPropertyOptional({ example: "https://cdn.quickerrand.app/chat/photo.jpg" })
  @IsString()
  @IsOptional()
  attachmentUrl?: string;
}
