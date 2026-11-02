import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { LedgerAccount } from "./entities/ledger-account.entity";
import { JournalTransaction } from "./entities/journal-transaction.entity";
import { JournalPosting } from "./entities/journal-posting.entity";
import { LedgerService } from "./ledger.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      LedgerAccount,
      JournalTransaction,
      JournalPosting,
    ]),
  ],
  providers: [LedgerService],
  exports: [LedgerService],
})
export class LedgerModule {}
