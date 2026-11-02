import { Account } from "../../auth/entities/account.entity";
export declare class AuditLog {
    id: string;
    actorId?: string;
    actorRole: string;
    action: string;
    resourceType: string;
    resourceId: string;
    beforeState?: any;
    afterState?: any;
    ipAddress?: string;
    userAgent?: string;
    createdAt: Date;
    actor?: Account;
}
