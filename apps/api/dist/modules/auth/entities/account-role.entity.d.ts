import { Account } from "./account.entity";
export declare enum AccountRoleType {
    BUYER = "BUYER",
    RUNNER = "RUNNER",
    VENDOR_OWNER = "VENDOR_OWNER",
    VENDOR_STAFF = "VENDOR_STAFF",
    SUPER_ADMIN = "SUPER_ADMIN"
}
export declare class AccountRole {
    id: string;
    accountId: string;
    role: AccountRoleType;
    grantedAt: Date;
    grantedBy?: string;
    account: Account;
}
