import { Order } from "./order.entity";
export declare enum PaymentStatus {
    PENDING = "PENDING",
    AUTHORIZED = "AUTHORIZED",
    PAID = "PAID",
    FAILED = "FAILED",
    REFUNDED = "REFUNDED"
}
export declare class PaymentIntent {
    id: string;
    orderId: string;
    amountKobo: number;
    currency: string;
    status: PaymentStatus;
    provider: string;
    providerReference?: string;
    simulationMode: boolean;
    idempotencyKey: string;
    createdAt: Date;
    updatedAt: Date;
    order: Order;
}
