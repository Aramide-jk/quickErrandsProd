import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Order } from "./order.entity";

@Entity("order_line_snapshots")
export class OrderLineSnapshot {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "order_id", type: "uuid" })
  orderId!: string;

  @Column({ name: "catalog_item_id", type: "uuid", nullable: true })
  catalogItemId?: string;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({
    name: "unit_price_kobo",
    type: "bigint",
    transformer: {
      to: (v: number) => v,
      from: (v: string | number) => Number(v),
    },
  })
  unitPriceKobo!: number;

  @Column({ type: "int" })
  quantity!: number;

  @Column({
    name: "total_price_kobo",
    type: "bigint",
    transformer: {
      to: (v: number) => v,
      from: (v: string | number) => Number(v),
    },
  })
  totalPriceKobo!: number;

  @Column({ name: "options_snapshot", type: "jsonb", default: () => "'[]'" })
  optionsSnapshot!: any;

  @ManyToOne(() => Order, (order) => order.lineSnapshots, { onDelete: "CASCADE" })
  @JoinColumn({ name: "order_id" })
  order!: Order;
}
