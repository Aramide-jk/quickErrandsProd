import { ChatService } from "./chat.service";
import { ChatMessage } from "./entities/chat-message.entity";
import { SendMessageDto } from "./dto/chat.dto";
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    sendMessage(senderId: string, orderId: string, dto: SendMessageDto): Promise<ChatMessage>;
    getMessages(actorId: string, orderId: string): Promise<ChatMessage[]>;
}
