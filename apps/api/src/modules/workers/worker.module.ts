import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { InventoryReservation } from "../orders/entities/inventory-reservation.entity";
import { CatalogItem } from "../catalog/entities/catalog-item.entity";
import { DispatchOffer } from "../dispatch/entities/dispatch-offer.entity";
import { FulfillmentJob } from "../dispatch/entities/fulfillment-job.entity";
import { OutboxMessage } from "../../common/outbox/entities/outbox-message.entity";
import { InventorySweeperService } from "./services/inventory-sweeper.service";
import { DispatchSweeperService } from "./services/dispatch-sweeper.service";
import { OutboxProcessorService } from "./services/outbox-processor.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      InventoryReservation,
      CatalogItem,
      DispatchOffer,
      FulfillmentJob,
      OutboxMessage,
    ]),
  ],
  providers: [
    InventorySweeperService,
    DispatchSweeperService,
    OutboxProcessorService,
  ],
  exports: [
    InventorySweeperService,
    DispatchSweeperService,
    OutboxProcessorService,
  ],
})
export class WorkerModule {}
