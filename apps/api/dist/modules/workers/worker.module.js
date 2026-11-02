"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WorkerModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const inventory_reservation_entity_1 = require("../orders/entities/inventory-reservation.entity");
const catalog_item_entity_1 = require("../catalog/entities/catalog-item.entity");
const dispatch_offer_entity_1 = require("../dispatch/entities/dispatch-offer.entity");
const fulfillment_job_entity_1 = require("../dispatch/entities/fulfillment-job.entity");
const outbox_message_entity_1 = require("../../common/outbox/entities/outbox-message.entity");
const inventory_sweeper_service_1 = require("./services/inventory-sweeper.service");
const dispatch_sweeper_service_1 = require("./services/dispatch-sweeper.service");
const outbox_processor_service_1 = require("./services/outbox-processor.service");
let WorkerModule = class WorkerModule {
};
exports.WorkerModule = WorkerModule;
exports.WorkerModule = WorkerModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                inventory_reservation_entity_1.InventoryReservation,
                catalog_item_entity_1.CatalogItem,
                dispatch_offer_entity_1.DispatchOffer,
                fulfillment_job_entity_1.FulfillmentJob,
                outbox_message_entity_1.OutboxMessage,
            ]),
        ],
        providers: [
            inventory_sweeper_service_1.InventorySweeperService,
            dispatch_sweeper_service_1.DispatchSweeperService,
            outbox_processor_service_1.OutboxProcessorService,
        ],
        exports: [
            inventory_sweeper_service_1.InventorySweeperService,
            dispatch_sweeper_service_1.DispatchSweeperService,
            outbox_processor_service_1.OutboxProcessorService,
        ],
    })
], WorkerModule);
//# sourceMappingURL=worker.module.js.map