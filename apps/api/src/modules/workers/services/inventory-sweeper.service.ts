import { Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, DataSource, LessThan } from "typeorm";
import {
  InventoryReservation,
  ReservationStatus,
} from "../../orders/entities/inventory-reservation.entity";
import { CatalogItem } from "../../catalog/entities/catalog-item.entity";

@Injectable()
export class InventorySweeperService {
  private readonly logger = new Logger(InventorySweeperService.name);

  constructor(
    @InjectRepository(InventoryReservation)
    private readonly reservationRepo: Repository<InventoryReservation>,
    @InjectRepository(CatalogItem)
    private readonly itemRepo: Repository<CatalogItem>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Periodically sweeps active inventory leases that have passed their 15-minute lease hold.
   * Atomically releases the reservation and restores catalog reservedStock.
   */
  async sweepExpiredReservations(): Promise<number> {
    const now = new Date();
    const expiredReservations = await this.reservationRepo.find({
      where: {
        status: ReservationStatus.ACTIVE,
        reservedUntil: LessThan(now),
      },
    });

    if (expiredReservations.length === 0) {
      return 0;
    }

    let releasedCount = 0;
    for (const res of expiredReservations) {
      await this.dataSource.transaction(async (em) => {
        const lockedRes = await em.findOne(InventoryReservation, {
          where: { id: res.id, status: ReservationStatus.ACTIVE },
          lock: { mode: "pessimistic_write" },
        });

        if (!lockedRes) return;

        const item = await em.findOne(CatalogItem, {
          where: { id: lockedRes.catalogItemId },
          lock: { mode: "pessimistic_write" },
        });

        if (item) {
          item.reservedStock = Math.max(0, (item.reservedStock || 0) - lockedRes.quantity);
          await em.save(item);
        }

        lockedRes.status = ReservationStatus.RELEASED;
        await em.save(lockedRes);
        releasedCount++;
      });
    }

    if (releasedCount > 0) {
      this.logger.log(`Released ${releasedCount} expired inventory reservations`);
    }

    return releasedCount;
  }
}
