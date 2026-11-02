import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThanOrEqual } from "typeorm";
import { OutboxMessage } from "../../../common/outbox/entities/outbox-message.entity";

@Injectable()
export class OutboxProcessorService {
  private readonly logger = new Logger(OutboxProcessorService.name);

  constructor(
    @InjectRepository(OutboxMessage)
    private readonly outboxRepo: Repository<OutboxMessage>,
  ) {}

  /**
   * Processes pending transactional outbox events with exponential backoff on retries.
   */
  async processPendingMessages(batchSize = 50): Promise<number> {
    const now = new Date();
    const pendingMessages = await this.outboxRepo.find({
      where: {
        status: "PENDING",
        scheduledFor: LessThanOrEqual(now),
      },
      take: batchSize,
      order: { scheduledFor: "ASC" },
    });

    if (pendingMessages.length === 0) {
      return 0;
    }

    let processedCount = 0;
    for (const msg of pendingMessages) {
      try {
        msg.status = "PROCESSING";
        await this.outboxRepo.save(msg);

        // Here we would deliver to notification queues, webhooks, or pubsub.
        // For atomic execution, we simulate delivery and mark as PROCESSED.
        msg.status = "PROCESSED";
        msg.processedAt = new Date();
        await this.outboxRepo.save(msg);
        processedCount++;
      } catch (err: any) {
        msg.retryCount += 1;
        if (msg.retryCount >= 5) {
          msg.status = "FAILED";
        } else {
          msg.status = "PENDING";
          // Exponential backoff: 2^retryCount * 5 seconds
          msg.scheduledFor = new Date(Date.now() + Math.pow(2, msg.retryCount) * 5000);
        }
        await this.outboxRepo.save(msg);
        this.logger.error(`Error processing outbox message ${msg.id}: ${err.message}`);
      }
    }

    if (processedCount > 0) {
      this.logger.log(`Processed ${processedCount} outbox messages`);
    }

    return processedCount;
  }
}
