import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";
import { Vendor } from "../../vendors/entities/vendor.entity";
import { CatalogOptionGroup } from "./catalog-option-group.entity";

@Entity("catalog_items")
export class CatalogItem {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "vendor_id", type: "uuid" })
  vendorId!: string;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @Column({
    name: "price_kobo",
    type: "bigint",
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
  })
  priceKobo!: number;

  @Column({ name: "is_available", type: "boolean", default: true })
  isAvailable!: boolean;

  @Column({ type: "int", nullable: true })
  stock?: number;

  @Column({ name: "reserved_stock", type: "int", default: 0 })
  reservedStock!: number;

  @Column({ name: "image_url", type: "text", nullable: true })
  imageUrl?: string;

  @OneToMany(() => CatalogOptionGroup, (group) => group.catalogItem, { cascade: true })
  optionGroups!: CatalogOptionGroup[];

  @ManyToOne(() => Vendor, (vendor) => vendor.catalogItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "vendor_id" })
  vendor!: Vendor;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
