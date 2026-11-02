import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from "typeorm";
import { Order } from "./order.entity";
import { CatalogItem } from "../../catalog/entities/catalog-item.entity";

export enum ReservationStatus {
  ACTIVE = "ACTIVE",
  CONFIRMED = "CONFIRMED",
  RELEASED = "RELEASED",
}

@Entity("inventory_reservations")
export class InventoryReservation {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "order_id", type: "uuid" })
  orderId!: string;

  @Column({ name: "catalog_item_id", type: "uuid" })
  catalogItemId!: string;

  @Column({ type: "int" })
  quantity!: number;

  @Index("idx_inventory_reservations_until")
  @Column({ name: "reserved_until", type: "timestamptz" })
  reservedUntil!: Date;

  @Column({
    type: "varchar",
    length: 32,
    default: ReservationStatus.ACTIVE,
  })
  status!: ReservationStatus;

  @ManyToOne(() => Order, { onDelete: "CASCADE" })
  @JoinColumn({ name: "order_id" })
  order!: Order;

  @ManyToOne(() => CatalogItem, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "catalog_item_id" })
  catalogItem!: CatalogItem;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
