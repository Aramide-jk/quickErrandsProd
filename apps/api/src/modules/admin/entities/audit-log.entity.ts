import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Account } from "../../auth/entities/account.entity";

@Entity("audit_logs")
export class AuditLog {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "actor_id", type: "uuid", nullable: true })
  actorId?: string;

  @Column({ name: "actor_role", type: "varchar", length: 64 })
  actorRole!: string;

  @Column({ type: "varchar", length: 128 })
  action!: string;

  @Column({ name: "resource_type", type: "varchar", length: 64 })
  resourceType!: string;

  @Column({ name: "resource_id", type: "varchar", length: 128 })
  resourceId!: string;

  @Column({ name: "before_state", type: "jsonb", nullable: true })
  beforeState?: any;

  @Column({ name: "after_state", type: "jsonb", nullable: true })
  afterState?: any;

  @Column({ name: "ip_address", type: "varchar", length: 45, nullable: true })
  ipAddress?: string;

  @Column({ name: "user_agent", type: "text", nullable: true })
  userAgent?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @ManyToOne(() => Account, { nullable: true, onDelete: "SET NULL" })
  @JoinColumn({ name: "actor_id" })
  actor?: Account;
}
