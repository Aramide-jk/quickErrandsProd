import { Account } from "../../auth/entities/account.entity";
import { RunnerPresence } from "./runner-presence.entity";
export declare enum VehicleType {
    BICYCLE = "BICYCLE",
    MOTORCYCLE = "MOTORCYCLE",
    CAR = "CAR",
    WALKER = "WALKER"
}
export declare enum RunnerStatus {
    PENDING_REVIEW = "PENDING_REVIEW",
    APPROVED = "APPROVED",
    SUSPENDED = "SUSPENDED",
    REJECTED = "REJECTED"
}
export declare class RunnerProfile {
    id: string;
    accountId: string;
    campusId: string;
    vehicleType: VehicleType;
    isVerified: boolean;
    isGasEligible: boolean;
    gasEligibilityApprovedBy?: string;
    gasEligibilityApprovedAt?: Date;
    studentIdUrl: string;
    nationalIdUrl?: string;
    status: RunnerStatus;
    presence?: RunnerPresence;
    account: Account;
    createdAt: Date;
    updatedAt: Date;
}
