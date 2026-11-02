import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Campus } from "./campus.entity";

@Entity("service_zones")
export class ServiceZone {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "campus_id", type: "uuid" })
  campusId!: string;

  @Column({ type: "varchar", length: 128 })
  name!: string;

  @Column({ name: "service_type", type: "varchar", length: 64 })
  serviceType!: string;

  @Column({
    type: "geometry",
    spatialFeatureType: "Polygon",
    srid: 4326,
  })
  boundary!: any;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @ManyToOne(() => Campus, (campus) => campus.serviceZones, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "campus_id" })
  campus!: Campus;
}
