import { Repository, DataSource } from "typeorm";
import { InventoryReservation } from "../../orders/entities/inventory-reservation.entity";
import { CatalogItem } from "../../catalog/entities/catalog-item.entity";
export declare class InventorySweeperService {
    private readonly reservationRepo;
    private readonly itemRepo;
    private readonly dataSource;
    private readonly logger;
    constructor(reservationRepo: Repository<InventoryReservation>, itemRepo: Repository<CatalogItem>, dataSource: DataSource);
    sweepExpiredReservations(): Promise<number>;
}
