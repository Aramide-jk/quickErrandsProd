export declare class OutboxMessage {
    id: string;
    eventType: string;
    aggregateType: string;
    aggregateId: string;
    payload: any;
    status: string;
    retryCount: number;
    scheduledFor: Date;
    createdAt: Date;
    processedAt?: Date;
}
