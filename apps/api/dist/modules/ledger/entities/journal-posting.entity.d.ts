import { JournalTransaction } from "./journal-transaction.entity";
import { LedgerAccount } from "./ledger-account.entity";
export declare enum EntryType {
    DEBIT = "DEBIT",
    CREDIT = "CREDIT"
}
export declare class JournalPosting {
    id: string;
    transactionId: string;
    accountId: string;
    entryType: EntryType;
    amountKobo: number;
    currency: string;
    transaction: JournalTransaction;
    account: LedgerAccount;
    createdAt: Date;
}
