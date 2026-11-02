import { Repository, DataSource } from "typeorm";
import { LedgerAccount, LedgerAccountType } from "./entities/ledger-account.entity";
import { JournalTransaction } from "./entities/journal-transaction.entity";
import { JournalPosting } from "./entities/journal-posting.entity";
export interface OrderPaymentAllocation {
    orderId: string;
    subtotalKobo: number;
    deliveryFeeKobo: number;
    serviceFeeKobo: number;
    packagingFeeKobo: number;
    tipKobo: number;
    totalKobo: number;
    vendorId?: string;
    runnerId?: string;
}
export declare class LedgerService {
    private readonly accountRepo;
    private readonly transactionRepo;
    private readonly postingRepo;
    private readonly dataSource;
    private readonly logger;
    private readonly VENDOR_COMMISSION_PERCENT;
    private readonly PLATFORM_DELIVERY_CUT_PERCENT;
    constructor(accountRepo: Repository<LedgerAccount>, transactionRepo: Repository<JournalTransaction>, postingRepo: Repository<JournalPosting>, dataSource: DataSource);
    getOrCreateAccount(accountType: LedgerAccountType, ownerId?: string): Promise<LedgerAccount>;
    recordOrderPayment(allocation: OrderPaymentAllocation): Promise<JournalTransaction>;
    getAccountBalance(accountId: string): Promise<number>;
}
