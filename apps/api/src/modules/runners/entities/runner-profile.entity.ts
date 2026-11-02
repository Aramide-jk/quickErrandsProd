import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
} from "typeorm";
import { Account } from "../../auth/entities/account.entity";
import { RunnerPresence } from "./runner-presence.entity";

export enum VehicleType {
  BICYCLE = "BICYCLE",
  MOTORCYCLE = "MOTORCYCLE",
  CAR = "CAR",
  WALKER = "WALKER",
}

export enum RunnerStatus {
  PENDING_REVIEW = "PENDING_REVIEW",
  APPROVED = "APPROVED",
  SUSPENDED = "SUSPENDED",
  REJECTED = "REJECTED",
}

@Entity("runner_profiles")
export class RunnerProfile {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "account_id", type: "uuid", unique: true })
  accountId!: string;

  @Column({ name: "campus_id", type: "uuid" })
  campusId!: string;

  @Column({ name: "vehicle_type", type: "varchar", length: 32 })
  vehicleType!: VehicleType;

  @Column({ name: "is_verified", type: "boolean", default: false })
  isVerified!: boolean;

  // SAFETY INVARIANT: Cooking Gas Refill is gated.
  // Standard onboarding NEVER sets this to TRUE.
  // Requires explicit audited Super Admin action.
  @Column({ name: "is_gas_eligible", type: "boolean", default: false })
  isGasEligible!: boolean;

  @Column({ name: "gas_eligibility_approved_by", type: "uuid", nullable: true })
  gasEligibilityApprovedBy?: string;

  @Column({ name: "gas_eligibility_approved_at", type: "timestamptz", nullable: true })
  gasEligibilityApprovedAt?: Date;

  @Column({ name: "student_id_url", type: "text" })
  studentIdUrl!: string;

  @Column({ name: "national_id_url", type: "text", nullable: true })
  nationalIdUrl?: string;

  @Column({ type: "varchar", length: 32, default: RunnerStatus.PENDING_REVIEW })
  status!: RunnerStatus;

  @OneToOne(() => RunnerPresence, (presence) => presence.runner, { cascade: true })
  presence?: RunnerPresence;

  @OneToOne(() => Account)
  @JoinColumn({ name: "account_id" })
  account!: Account;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
