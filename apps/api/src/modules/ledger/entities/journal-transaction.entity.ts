import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  Index,
} from "typeorm";
import { JournalPosting } from "./journal-posting.entity";

@Entity("journal_transactions")
export class JournalTransaction {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Index("idx_journal_ref")
  @Column({ name: "reference_type", type: "varchar", length: 64 })
  referenceType!: string;

  @Column({ name: "reference_id", type: "varchar", length: 128 })
  referenceId!: string;

  @Column({ type: "text" })
  description!: string;

  @OneToMany(() => JournalPosting, (posting) => posting.transaction, { cascade: true })
  postings!: JournalPosting[];

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
