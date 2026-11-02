import { FulfillmentJob } from "./fulfillment-job.entity";
import { RunnerProfile } from "../../runners/entities/runner-profile.entity";
export declare enum AssignmentStatus {
    PROVISIONAL = "PROVISIONAL",
    ACCEPTED = "ACCEPTED",
    COMPLETED = "COMPLETED",
    UNASSIGNED = "UNASSIGNED"
}
export declare class RunnerAssignment {
    id: string;
    jobId: string;
    runnerId: string;
    status: AssignmentStatus;
    assignedAt: Date;
    completedAt?: Date;
    job: FulfillmentJob;
    runner: RunnerProfile;
}
