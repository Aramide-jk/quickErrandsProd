import { describe, it, expect, vi, beforeEach } from "vitest";
import { Repository } from "typeorm";
import { OutboxProcessorService } from "../src/modules/workers/services/outbox-processor.service";
import { OutboxMessage } from "../src/common/outbox/entities/outbox-message.entity";

describe("OutboxProcessorService", () => {
  let processor: OutboxProcessorService;
  let outboxRepo: Partial<Repository<OutboxMessage>>;

  beforeEach(() => {
    outboxRepo = {
      find: vi.fn(),
      save: vi.fn().mockImplementation(async (m: any) => m),
    };

    processor = new OutboxProcessorService(outboxRepo as Repository<OutboxMessage>);
  });

  it("should process pending outbox messages and mark as PROCESSED", async () => {
    const mockMsg: Partial<OutboxMessage> = {
      id: "msg-1",
      eventType: "ORDER_CONFIRMED",
      aggregateType: "ORDER",
      aggregateId: "order-1",
      payload: { orderId: "order-1" },
      status: "PENDING",
      retryCount: 0,
      scheduledFor: new Date(Date.now() - 1000),
    };

    (outboxRepo.find as any).mockResolvedValue([mockMsg]);

    const count = await processor.processPendingMessages();

    expect(count).toBe(1);
    expect(mockMsg.status).toBe("PROCESSED");
    expect(mockMsg.processedAt).toBeInstanceOf(Date);
  });

  it("should return 0 when no pending outbox messages exist", async () => {
    (outboxRepo.find as any).mockResolvedValue([]);

    const count = await processor.processPendingMessages();

    expect(count).toBe(0);
  });
});
