import { Order } from "./order.entity";
import { CatalogItem } from "../../catalog/entities/catalog-item.entity";
export declare enum ReservationStatus {
    ACTIVE = "ACTIVE",
    CONFIRMED = "CONFIRMED",
    RELEASED = "RELEASED"
}
export declare class InventoryReservation {
    id: string;
    orderId: string;
    catalogItemId: string;
    quantity: number;
    reservedUntil: Date;
    status: ReservationStatus;
    order: Order;
    catalogItem: CatalogItem;
    createdAt: Date;
}
