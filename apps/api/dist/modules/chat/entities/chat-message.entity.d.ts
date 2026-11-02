import { Order } from "../../orders/entities/order.entity";
import { Account } from "../../auth/entities/account.entity";
export declare class ChatMessage {
    id: string;
    orderId: string;
    senderId: string;
    messageText: string;
    attachmentUrl?: string;
    isRead: boolean;
    createdAt: Date;
    order: Order;
    sender: Account;
}
