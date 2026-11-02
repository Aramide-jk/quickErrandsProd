import { Repository } from "typeorm";
import { OutboxMessage } from "../../../common/outbox/entities/outbox-message.entity";
export declare class OutboxProcessorService {
    private readonly outboxRepo;
    private readonly logger;
    constructor(outboxRepo: Repository<OutboxMessage>);
    processPendingMessages(batchSize?: number): Promise<number>;
}
