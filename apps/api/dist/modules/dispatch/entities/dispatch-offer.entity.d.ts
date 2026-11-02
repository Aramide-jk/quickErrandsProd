import { FulfillmentJob } from "./fulfillment-job.entity";
import { RunnerProfile } from "../../runners/entities/runner-profile.entity";
export declare enum OfferStatus {
    OFFERED = "OFFERED",
    ACCEPTED = "ACCEPTED",
    REJECTED = "REJECTED",
    EXPIRED = "EXPIRED"
}
export declare class DispatchOffer {
    id: string;
    jobId: string;
    runnerId: string;
    status: OfferStatus;
    expiresAt: Date;
    createdAt: Date;
    job: FulfillmentJob;
    runner: RunnerProfile;
}
