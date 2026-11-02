import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { CatalogOptionGroup } from "./catalog-option-group.entity";

@Entity("catalog_options")
export class CatalogOption {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "group_id", type: "uuid" })
  groupId!: string;

  @Column({ type: "varchar", length: 128 })
  name!: string;

  @Column({
    name: "price_delta_kobo",
    type: "bigint",
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string | number) => Number(value),
    },
  })
  priceDeltaKobo!: number;

  @Column({ name: "is_available", type: "boolean", default: true })
  isAvailable!: boolean;

  @ManyToOne(() => CatalogOptionGroup, (group) => group.options, { onDelete: "CASCADE" })
  @JoinColumn({ name: "group_id" })
  group!: CatalogOptionGroup;
}
