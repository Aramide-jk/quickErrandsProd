import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";
import { Vendor } from "./vendor.entity";

@Entity("vendor_hours")
@Unique("uq_vendor_day", ["vendorId", "dayOfWeek"])
export class VendorHours {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "vendor_id", type: "uuid" })
  vendorId!: string;

  @Column({ name: "day_of_week", type: "int" })
  dayOfWeek!: number; // 0 = Sunday, 1 = Monday, ..., 6 = Saturday

  @Column({ name: "open_time", type: "time" })
  openTime!: string; // HH:MM:SS or HH:MM

  @Column({ name: "close_time", type: "time" })
  closeTime!: string;

  @Column({ name: "is_closed", type: "boolean", default: false })
  isClosed!: boolean;

  @ManyToOne(() => Vendor, (vendor) => vendor.hours, { onDelete: "CASCADE" })
  @JoinColumn({ name: "vendor_id" })
  vendor!: Vendor;
}
