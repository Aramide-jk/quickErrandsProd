import { describe, it, expect, vi, beforeEach } from "vitest";
import { Repository, DataSource, EntityManager } from "typeorm";
import { DispatchSweeperService } from "../src/modules/workers/services/dispatch-sweeper.service";
import {
  DispatchOffer,
  OfferStatus,
} from "../src/modules/dispatch/entities/dispatch-offer.entity";
import { FulfillmentJob } from "../src/modules/dispatch/entities/fulfillment-job.entity";

describe("DispatchSweeperService", () => {
  let sweeper: DispatchSweeperService;
  let offerRepo: Partial<Repository<DispatchOffer>>;
  let jobRepo: Partial<Repository<FulfillmentJob>>;
  let dataSource: Partial<DataSource>;
  let mockEntityManager: Partial<EntityManager>;

  beforeEach(() => {
    offerRepo = {
      find: vi.fn(),
    };
    jobRepo = {
      findOne: vi.fn(),
      save: vi.fn(),
    };

    mockEntityManager = {
      findOne: vi.fn(),
      save: vi.fn().mockImplementation(async (e: any) => e),
    };

    dataSource = {
      transaction: vi.fn().mockImplementation(async (cb: (em: EntityManager) => Promise<any>) => {
        return cb(mockEntityManager as EntityManager);
      }),
    };

    sweeper = new DispatchSweeperService(
      offerRepo as Repository<DispatchOffer>,
      jobRepo as Repository<FulfillmentJob>,
      dataSource as DataSource,
    );
  });

  it("should mark expired offers as EXPIRED", async () => {
    const expiredOffer: Partial<DispatchOffer> = {
      id: "offer-1",
      status: OfferStatus.OFFERED,
      expiresAt: new Date(Date.now() - 5000),
    };

    (offerRepo.find as any).mockResolvedValue([expiredOffer]);
    (mockEntityManager.findOne as any).mockResolvedValue({ ...expiredOffer });

    const count = await sweeper.sweepExpiredOffers();

    expect(count).toBe(1);
    expect(mockEntityManager.save).toHaveBeenCalled();
  });

  it("should return 0 when no offers are expired", async () => {
    (offerRepo.find as any).mockResolvedValue([]);

    const count = await sweeper.sweepExpiredOffers();

    expect(count).toBe(0);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });
});
