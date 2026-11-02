import {
  Entity,
  PrimaryColumn,
  Column,
  OneToOne,
  JoinColumn,
  UpdateDateColumn,
} from "typeorm";
import { RunnerProfile } from "./runner-profile.entity";

@Entity("runner_presence")
export class RunnerPresence {
  @PrimaryColumn({ name: "runner_id", type: "uuid" })
  runnerId!: string;

  @Column({
    type: "geometry",
    spatialFeatureType: "Point",
    srid: 4326,
  })
  location!: any;

  @Column({ name: "accuracy_meters", type: "numeric", precision: 6, scale: 2, nullable: true })
  accuracyMeters?: number;

  @Column({ name: "is_online", type: "boolean", default: false })
  isOnline!: boolean;

  @Column({ name: "current_job_id", type: "uuid", nullable: true })
  currentJobId?: string;

  @UpdateDateColumn({ name: "last_seen_at" })
  lastSeenAt!: Date;

  @OneToOne(() => RunnerProfile, (runner) => runner.presence, { onDelete: "CASCADE" })
  @JoinColumn({ name: "runner_id" })
  runner!: RunnerProfile;
}
