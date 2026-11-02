import { describe, it, expect, vi, beforeEach } from "vitest";
import { Repository, DataSource, EntityManager } from "typeorm";
import { InventorySweeperService } from "../src/modules/workers/services/inventory-sweeper.service";
import {
  InventoryReservation,
  ReservationStatus,
} from "../src/modules/orders/entities/inventory-reservation.entity";
import { CatalogItem } from "../src/modules/catalog/entities/catalog-item.entity";

describe("InventorySweeperService", () => {
  let sweeper: InventorySweeperService;
  let reservationRepo: Partial<Repository<InventoryReservation>>;
  let itemRepo: Partial<Repository<CatalogItem>>;
  let dataSource: Partial<DataSource>;
  let mockEntityManager: Partial<EntityManager>;

  beforeEach(() => {
    reservationRepo = {
      find: vi.fn(),
    };
    itemRepo = {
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

    sweeper = new InventorySweeperService(
      reservationRepo as Repository<InventoryReservation>,
      itemRepo as Repository<CatalogItem>,
      dataSource as DataSource,
    );
  });

  it("should release expired inventory reservations and restore reservedStock", async () => {
    const expiredRes: Partial<InventoryReservation> = {
      id: "res-expired-1",
      catalogItemId: "item-1",
      quantity: 3,
      status: ReservationStatus.ACTIVE,
      reservedUntil: new Date(Date.now() - 60000), // 1 minute in the past
    };

    (reservationRepo.find as any).mockResolvedValue([expiredRes]);

    const mockItem: Partial<CatalogItem> = {
      id: "item-1",
      reservedStock: 5,
    };

    (mockEntityManager.findOne as any).mockImplementation((entity: any) => {
      if (entity === InventoryReservation) return { ...expiredRes };
      if (entity === CatalogItem) return mockItem;
      return null;
    });

    const count = await sweeper.sweepExpiredReservations();

    expect(count).toBe(1);
    expect(mockItem.reservedStock).toBe(2); // 5 - 3 = 2
    expect(mockEntityManager.save).toHaveBeenCalledTimes(2);
  });

  it("should return 0 when no reservations have expired", async () => {
    (reservationRepo.find as any).mockResolvedValue([]);

    const count = await sweeper.sweepExpiredReservations();

    expect(count).toBe(0);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });
});
