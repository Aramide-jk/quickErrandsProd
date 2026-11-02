import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { FulfillmentJob } from "./fulfillment-job.entity";
import { RunnerProfile } from "../../runners/entities/runner-profile.entity";

export enum AssignmentStatus {
  PROVISIONAL = "PROVISIONAL",
  ACCEPTED = "ACCEPTED",
  COMPLETED = "COMPLETED",
  UNASSIGNED = "UNASSIGNED",
}

@Entity("runner_assignments")
export class RunnerAssignment {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "job_id", type: "uuid" })
  jobId!: string;

  @Column({ name: "runner_id", type: "uuid" })
  runnerId!: string;

  @Column({ type: "varchar", length: 32, default: AssignmentStatus.ACCEPTED })
  status!: AssignmentStatus;

  @CreateDateColumn({ name: "assigned_at" })
  assignedAt!: Date;

  @Column({ name: "completed_at", type: "timestamptz", nullable: true })
  completedAt?: Date;

  @ManyToOne(() => FulfillmentJob, (job) => job.assignments, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "job_id" })
  job!: FulfillmentJob;

  @ManyToOne(() => RunnerProfile, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "runner_id" })
  runner!: RunnerProfile;
}
