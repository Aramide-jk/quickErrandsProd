import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
} from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { ChatService } from "./chat.service";
import { ChatMessage } from "./entities/chat-message.entity";
import { SendMessageDto } from "./dto/chat.dto";
import { JwtAuthGuard } from "../../common/guards/jwt-auth.guard";
import { CurrentUser } from "../../common/decorators/current-user.decorator";

@ApiTags("Order In-App Messaging")
@Controller("orders/:orderId/messages")
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  @ApiOperation({ summary: "Send a message within an order's secure channel" })
  @ApiResponse({ status: 201, description: "Message sent" })
  async sendMessage(
    @CurrentUser("id") senderId: string,
    @Param("orderId") orderId: string,
    @Body() dto: SendMessageDto,
  ): Promise<ChatMessage> {
    return this.chatService.sendMessage(senderId, orderId, dto.messageText, dto.attachmentUrl);
  }

  @Get()
  @ApiOperation({ summary: "Get order conversation message history" })
  async getMessages(
    @CurrentUser("id") actorId: string,
    @Param("orderId") orderId: string,
  ): Promise<ChatMessage[]> {
    return this.chatService.getMessages(actorId, orderId);
  }
}
