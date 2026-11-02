import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

export enum LedgerAccountType {
  CASH_GATEWAY_RECEIVABLE = "CASH_GATEWAY_RECEIVABLE",
  VENDOR_PAYABLE = "VENDOR_PAYABLE",
  RUNNER_PAYABLE = "RUNNER_PAYABLE",
  PLATFORM_REVENUE = "PLATFORM_REVENUE",
  BUYER_ESCROW = "BUYER_ESCROW",
}

@Entity("ledger_accounts")
export class LedgerAccount {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index("idx_ledger_account_type")
  @Column({
    name: "account_type",
    type: "varchar",
    length: 64,
  })
  accountType!: LedgerAccountType;

  @Column({ name: "owner_id", type: "uuid", nullable: true })
  ownerId?: string;

  @Column({ type: "varchar", length: 3, default: "NGN" })
  currency!: string;

  @Column({
    name: "balance_kobo",
    type: "bigint",
    default: 0,
    transformer: {
      to: (v: number) => v,
      from: (v: string | number) => Number(v),
    },
  })
  balanceKobo!: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
