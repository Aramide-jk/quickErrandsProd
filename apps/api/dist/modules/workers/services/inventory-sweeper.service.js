"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var InventorySweeperService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventorySweeperService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const inventory_reservation_entity_1 = require("../../orders/entities/inventory-reservation.entity");
const catalog_item_entity_1 = require("../../catalog/entities/catalog-item.entity");
let InventorySweeperService = InventorySweeperService_1 = class InventorySweeperService {
    reservationRepo;
    itemRepo;
    dataSource;
    logger = new common_1.Logger(InventorySweeperService_1.name);
    constructor(reservationRepo, itemRepo, dataSource) {
        this.reservationRepo = reservationRepo;
        this.itemRepo = itemRepo;
        this.dataSource = dataSource;
    }
    async sweepExpiredReservations() {
        const now = new Date();
        const expiredReservations = await this.reservationRepo.find({
            where: {
                status: inventory_reservation_entity_1.ReservationStatus.ACTIVE,
                reservedUntil: (0, typeorm_2.LessThan)(now),
            },
        });
        if (expiredReservations.length === 0) {
            return 0;
        }
        let releasedCount = 0;
        for (const res of expiredReservations) {
            await this.dataSource.transaction(async (em) => {
                const lockedRes = await em.findOne(inventory_reservation_entity_1.InventoryReservation, {
                    where: { id: res.id, status: inventory_reservation_entity_1.ReservationStatus.ACTIVE },
                    lock: { mode: "pessimistic_write" },
                });
                if (!lockedRes)
                    return;
                const item = await em.findOne(catalog_item_entity_1.CatalogItem, {
                    where: { id: lockedRes.catalogItemId },
                    lock: { mode: "pessimistic_write" },
                });
                if (item) {
                    item.reservedStock = Math.max(0, (item.reservedStock || 0) - lockedRes.quantity);
                    await em.save(item);
                }
                lockedRes.status = inventory_reservation_entity_1.ReservationStatus.RELEASED;
                await em.save(lockedRes);
                releasedCount++;
            });
        }
        if (releasedCount > 0) {
            this.logger.log(`Released ${releasedCount} expired inventory reservations`);
        }
        return releasedCount;
    }
};
exports.InventorySweeperService = InventorySweeperService;
exports.InventorySweeperService = InventorySweeperService = InventorySweeperService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(inventory_reservation_entity_1.InventoryReservation)),
    __param(1, (0, typeorm_1.InjectRepository)(catalog_item_entity_1.CatalogItem)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], InventorySweeperService);
//# sourceMappingURL=inventory-sweeper.service.js.map