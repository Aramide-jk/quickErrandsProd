import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { Order } from "./order.entity";

export enum PaymentStatus {
  PENDING = "PENDING",
  AUTHORIZED = "AUTHORIZED",
  PAID = "PAID",
  FAILED = "FAILED",
  REFUNDED = "REFUNDED",
}

@Entity("payment_intents")
export class PaymentIntent {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "order_id", type: "uuid" })
  orderId!: string;

  @Column({
    name: "amount_kobo",
    type: "bigint",
    transformer: {
      to: (v: number) => v,
      from: (v: string | number) => Number(v),
    },
  })
  amountKobo!: number;

  @Column({ type: "varchar", length: 3, default: "NGN" })
  currency!: string;

  @Column({ type: "varchar", length: 32, default: PaymentStatus.PENDING })
  status!: PaymentStatus;

  @Column({ type: "varchar", length: 32, default: "SIMULATED" })
  provider!: string;

  @Column({ name: "provider_reference", type: "varchar", length: 255, nullable: true, unique: true })
  providerReference?: string;

  @Column({ name: "simulation_mode", type: "boolean", default: false })
  simulationMode!: boolean;

  @Column({ name: "idempotency_key", type: "varchar", length: 255, unique: true })
  idempotencyKey!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @OneToOne(() => Order, (order) => order.paymentIntent, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "order_id" })
  order!: Order;
}
