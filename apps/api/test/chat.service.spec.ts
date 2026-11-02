import { describe, it, expect, vi, beforeEach } from "vitest";
import { ForbiddenException, NotFoundException } from "@nestjs/common";
import { Repository } from "typeorm";
import { ChatService } from "../src/modules/chat/chat.service";
import { ChatMessage } from "../src/modules/chat/entities/chat-message.entity";
import { Order } from "../src/modules/orders/entities/order.entity";
import { RunnerAssignment, AssignmentStatus } from "../src/modules/dispatch/entities/runner-assignment.entity";

describe("ChatService (Order-Scoped Messaging)", () => {
  let chatService: ChatService;
  let chatRepo: Partial<Repository<ChatMessage>>;
  let orderRepo: Partial<Repository<Order>>;
  let assignmentRepo: Partial<Repository<RunnerAssignment>>;

  beforeEach(() => {
    chatRepo = {
      findOne: vi.fn(),
      find: vi.fn(),
      save: vi.fn(),
      create: vi.fn(),
    };
    orderRepo = {
      findOne: vi.fn(),
    };
    assignmentRepo = {
      findOne: vi.fn(),
    };

    chatService = new ChatService(
      chatRepo as Repository<ChatMessage>,
      orderRepo as Repository<Order>,
      assignmentRepo as Repository<RunnerAssignment>,
    );
  });

  it("should allow buyer to send message on their order", async () => {
    const mockOrder: Partial<Order> = {
      id: "order-1",
      buyerId: "buyer-uuid",
      vendor: { ownerId: "vendor-uuid" } as any,
    };
    (orderRepo.findOne as any).mockResolvedValue(mockOrder);
    (chatRepo.create as any).mockImplementation((dto: any) => ({ ...dto, id: "msg-1" }));
    (chatRepo.save as any).mockImplementation(async (m: any) => m);

    const result = await chatService.sendMessage(
      "buyer-uuid",
      "order-1",
      "Please knock twice upon arrival",
    );

    expect(result).toHaveProperty("id", "msg-1");
    expect(result.messageText).toBe("Please knock twice upon arrival");
  });

  it("should reject unauthorized outsider from messaging on order with ForbiddenException", async () => {
    const mockOrder: Partial<Order> = {
      id: "order-1",
      buyerId: "buyer-uuid",
      vendor: { ownerId: "vendor-uuid" } as any,
    };
    (orderRepo.findOne as any).mockResolvedValue(mockOrder);
    (assignmentRepo.findOne as any).mockResolvedValue(null);

    await expect(
      chatService.sendMessage("intruder-uuid", "order-1", "Hacked"),
    ).rejects.toThrow(ForbiddenException);
  });
});
