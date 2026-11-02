import { Order } from "./order.entity";
export declare class OrderLineSnapshot {
    id: string;
    orderId: string;
    catalogItemId?: string;
    name: string;
    unitPriceKobo: number;
    quantity: number;
    totalPriceKobo: number;
    optionsSnapshot: any;
    order: Order;
}
