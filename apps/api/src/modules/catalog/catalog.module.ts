import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CatalogItem } from "./entities/catalog-item.entity";
import { CatalogOptionGroup } from "./entities/catalog-option-group.entity";
import { CatalogOption } from "./entities/catalog-option.entity";
import { Vendor } from "../vendors/entities/vendor.entity";
import { CatalogService } from "./catalog.service";
import { CatalogController } from "./catalog.controller";
import { VendorModule } from "../vendors/vendor.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CatalogItem,
      CatalogOptionGroup,
      CatalogOption,
      Vendor,
    ]),
    VendorModule,
  ],
  controllers: [CatalogController],
  providers: [CatalogService],
  exports: [CatalogService],
})
export class CatalogModule {}
