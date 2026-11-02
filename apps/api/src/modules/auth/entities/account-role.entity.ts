import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";
import { Account } from "./account.entity";

export enum AccountRoleType {
  BUYER = "BUYER",
  RUNNER = "RUNNER",
  VENDOR_OWNER = "VENDOR_OWNER",
  VENDOR_STAFF = "VENDOR_STAFF",
  SUPER_ADMIN = "SUPER_ADMIN",
}

@Entity("account_roles")
@Unique(["accountId", "role"])
export class AccountRole {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "account_id", type: "uuid" })
  accountId!: string;

  @Column({
    type: "enum",
    enum: AccountRoleType,
    default: AccountRoleType.BUYER,
  })
  role!: AccountRoleType;

  @CreateDateColumn({ name: "granted_at", type: "timestamptz" })
  grantedAt!: Date;

  @Column({ name: "granted_by", type: "uuid", nullable: true })
  grantedBy?: string;

  @ManyToOne(() => Account, (account) => account.roles, { onDelete: "CASCADE" })
  @JoinColumn({ name: "account_id" })
  account!: Account;
}
