import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ChatMessage } from "./entities/chat-message.entity";
import { Order } from "../orders/entities/order.entity";
import { RunnerAssignment } from "../dispatch/entities/runner-assignment.entity";
import { ChatService } from "./chat.service";
import { ChatController } from "./chat.controller";

@Module({
  imports: [TypeOrmModule.forFeature([ChatMessage, Order, RunnerAssignment])],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
