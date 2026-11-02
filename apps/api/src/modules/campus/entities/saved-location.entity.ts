import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Campus } from "./campus.entity";

@Entity("saved_locations")
export class SavedLocation {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "account_id", type: "uuid" })
  accountId!: string;

  @Column({ type: "varchar", length: 64 })
  label!: string;

  @Column({ name: "campus_id", type: "uuid" })
  campusId!: string;

  @Column({ name: "address_text", type: "text" })
  addressText!: string;

  @Column({
    type: "geometry",
    spatialFeatureType: "Point",
    srid: 4326,
  })
  location!: any;

  @Column({ name: "access_notes", type: "text", nullable: true })
  accessNotes?: string;

  @Column({ name: "is_default", type: "boolean", default: false })
  isDefault!: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @ManyToOne(() => Campus, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "campus_id" })
  campus!: Campus;
}
