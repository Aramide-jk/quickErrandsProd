import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { FulfillmentJob } from "./entities/fulfillment-job.entity";
import { DispatchOffer } from "./entities/dispatch-offer.entity";
import { RunnerAssignment } from "./entities/runner-assignment.entity";
import { Order } from "../orders/entities/order.entity";
import { DispatchService } from "./dispatch.service";
import { DispatchController } from "./dispatch.controller";
import { TrackingGateway } from "./tracking.gateway";
import { RunnerModule } from "../runners/runner.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FulfillmentJob,
      DispatchOffer,
      RunnerAssignment,
      Order,
    ]),
    RunnerModule,
  ],
  controllers: [DispatchController],
  providers: [DispatchService, TrackingGateway],
  exports: [DispatchService, TrackingGateway],
})
export class DispatchModule {}
