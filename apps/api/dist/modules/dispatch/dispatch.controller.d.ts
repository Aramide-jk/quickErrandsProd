import { DispatchService } from "./dispatch.service";
import { FulfillmentJob } from "./entities/fulfillment-job.entity";
import { RunnerAssignment } from "./entities/runner-assignment.entity";
import { VerifyPinDto } from "./dto/dispatch.dto";
import { RunnerService } from "../runners/runner.service";
export declare class DispatchController {
    private readonly dispatchService;
    private readonly runnerService;
    constructor(dispatchService: DispatchService, runnerService: RunnerService);
    initiateDispatch(orderId: string): Promise<{
        job: FulfillmentJob;
        offers: import("./entities/dispatch-offer.entity").DispatchOffer[];
        pickupPin: string;
        deliveryPin: string;
    }>;
    claimOffer(accountId: string, offerId: string): Promise<{
        assignment: RunnerAssignment;
        job: FulfillmentJob;
    }>;
    verifyPickup(accountId: string, jobId: string, dto: VerifyPinDto): Promise<{
        success: boolean;
    }>;
    verifyDelivery(accountId: string, jobId: string, dto: VerifyPinDto): Promise<{
        success: boolean;
    }>;
    getJob(orderId: string): Promise<FulfillmentJob>;
}
