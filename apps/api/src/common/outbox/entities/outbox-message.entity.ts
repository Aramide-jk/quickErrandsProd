import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity("outbox_messages")
export class OutboxMessage {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "event_type", type: "varchar", length: 128 })
  eventType!: string;

  @Column({ name: "aggregate_type", type: "varchar", length: 64 })
  aggregateType!: string;

  @Column({ name: "aggregate_id", type: "uuid" })
  aggregateId!: string;

  @Column({ type: "jsonb" })
  payload!: any;

  @Column({ type: "varchar", length: 32, default: "PENDING" })
  status!: string;

  @Column({ name: "retry_count", type: "int", default: 0 })
  retryCount!: number;

  @Column({ name: "scheduled_for", type: "timestamptz", default: () => "NOW()" })
  scheduledFor!: Date;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @Column({ name: "processed_at", type: "timestamptz", nullable: true })
  processedAt?: Date;
}
