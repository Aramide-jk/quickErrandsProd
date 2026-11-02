import { Repository, DataSource } from "typeorm";
import { DispatchOffer } from "../../dispatch/entities/dispatch-offer.entity";
import { FulfillmentJob } from "../../dispatch/entities/fulfillment-job.entity";
export declare class DispatchSweeperService {
    private readonly offerRepo;
    private readonly jobRepo;
    private readonly dataSource;
    private readonly logger;
    constructor(offerRepo: Repository<DispatchOffer>, jobRepo: Repository<FulfillmentJob>, dataSource: DataSource);
    sweepExpiredOffers(): Promise<number>;
}
