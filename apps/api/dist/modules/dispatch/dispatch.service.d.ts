import { Repository, DataSource } from "typeorm";
import { FulfillmentJob } from "./entities/fulfillment-job.entity";
import { DispatchOffer } from "./entities/dispatch-offer.entity";
import { RunnerAssignment } from "./entities/runner-assignment.entity";
import { Order } from "../orders/entities/order.entity";
import { RunnerService } from "../runners/runner.service";
export declare class DispatchService {
    private readonly jobRepo;
    private readonly offerRepo;
    private readonly assignmentRepo;
    private readonly orderRepo;
    private readonly runnerService;
    private readonly dataSource;
    constructor(jobRepo: Repository<FulfillmentJob>, offerRepo: Repository<DispatchOffer>, assignmentRepo: Repository<RunnerAssignment>, orderRepo: Repository<Order>, runnerService: RunnerService, dataSource: DataSource);
    hashPin(orderId: string, pin: string): string;
    initiateDispatch(orderId: string): Promise<{
        job: FulfillmentJob;
        offers: DispatchOffer[];
        pickupPin: string;
        deliveryPin: string;
    }>;
    claimOffer(runnerId: string, offerId: string): Promise<{
        assignment: RunnerAssignment;
        job: FulfillmentJob;
    }>;
    verifyPickupPin(runnerId: string, jobId: string, pin: string): Promise<{
        success: boolean;
    }>;
    verifyDeliveryPin(runnerId: string, jobId: string, pin: string): Promise<{
        success: boolean;
    }>;
    getJobByOrderId(orderId: string): Promise<FulfillmentJob>;
}
