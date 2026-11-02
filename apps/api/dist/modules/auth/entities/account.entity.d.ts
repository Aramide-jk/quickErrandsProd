import { AccountRole } from "./account-role.entity";
export declare class Account {
    id: string;
    email: string;
    phone: string;
    passwordHash: string;
    fullName: string;
    isActive: boolean;
    isPhoneVerified: boolean;
    isEmailVerified: boolean;
    createdAt: Date;
    updatedAt: Date;
    roles: AccountRole[];
}
