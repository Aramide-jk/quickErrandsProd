import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ChatMessage } from "./entities/chat-message.entity";
import { Order } from "../orders/entities/order.entity";
import { RunnerAssignment, AssignmentStatus } from "../dispatch/entities/runner-assignment.entity";

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatMessage)
    private readonly chatRepo: Repository<ChatMessage>,
    @InjectRepository(Order)
    private readonly orderRepo: Repository<Order>,
    @InjectRepository(RunnerAssignment)
    private readonly assignmentRepo: Repository<RunnerAssignment>,
  ) {}

  async validateParticipant(actorId: string, orderId: string): Promise<void> {
    const order = await this.orderRepo.findOne({
      where: { id: orderId },
      relations: ["vendor"],
    });
    if (!order) {
      throw new NotFoundException(`Order ${orderId} not found`);
    }

    if (order.buyerId === actorId || order.vendor?.ownerId === actorId) {
      return;
    }

    // Check if actor is an assigned runner
    const assignment = await this.assignmentRepo.findOne({
      where: {
        job: { orderId },
        runner: { accountId: actorId },
        status: AssignmentStatus.ACCEPTED,
      },
      relations: ["job", "runner"],
    });

    if (assignment) {
      return;
    }

    throw new ForbiddenException("You are not an authorized participant in this order chat");
  }

  async sendMessage(
    senderId: string,
    orderId: string,
    text: string,
    attachmentUrl?: string,
  ): Promise<ChatMessage> {
    await this.validateParticipant(senderId, orderId);

    const msg = this.chatRepo.create({
      orderId,
      senderId,
      messageText: text,
      attachmentUrl,
      isRead: false,
    });

    return this.chatRepo.save(msg);
  }

  async getMessages(actorId: string, orderId: string): Promise<ChatMessage[]> {
    await this.validateParticipant(actorId, orderId);

    return this.chatRepo.find({
      where: { orderId },
      relations: ["sender"],
      order: { createdAt: "ASC" },
    });
  }
}
