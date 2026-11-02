import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Campus } from "./entities/campus.entity";
import { ServiceZone } from "./entities/service-zone.entity";
import { SavedLocation } from "./entities/saved-location.entity";
import { CampusService } from "./campus.service";
import { CampusController } from "./campus.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Campus, ServiceZone, SavedLocation])],
  controllers: [CampusController],
  providers: [CampusService],
  exports: [CampusService],
})
export class CampusModule {}
