export declare enum LedgerAccountType {
    CASH_GATEWAY_RECEIVABLE = "CASH_GATEWAY_RECEIVABLE",
    VENDOR_PAYABLE = "VENDOR_PAYABLE",
    RUNNER_PAYABLE = "RUNNER_PAYABLE",
    PLATFORM_REVENUE = "PLATFORM_REVENUE",
    BUYER_ESCROW = "BUYER_ESCROW"
}
export declare class LedgerAccount {
    id: string;
    accountType: LedgerAccountType;
    ownerId?: string;
    currency: string;
    balanceKobo: number;
    createdAt: Date;
    updatedAt: Date;
}
