import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { CatalogItem } from "./entities/catalog-item.entity";
import { CatalogOptionGroup } from "./entities/catalog-option-group.entity";
import { CatalogOption } from "./entities/catalog-option.entity";
import { Vendor } from "../vendors/entities/vendor.entity";
import {
  CreateCatalogItemDto,
  UpdateCatalogItemDto,
  CreateCatalogOptionGroupDto,
  CreateCatalogOptionDto,
} from "./dto/catalog.dto";

@Injectable()
export class CatalogService {
  constructor(
    @InjectRepository(CatalogItem)
    private readonly itemRepo: Repository<CatalogItem>,
    @InjectRepository(CatalogOptionGroup)
    private readonly groupRepo: Repository<CatalogOptionGroup>,
    @InjectRepository(CatalogOption)
    private readonly optionRepo: Repository<CatalogOption>,
    @InjectRepository(Vendor)
    private readonly vendorRepo: Repository<Vendor>,
  ) {}

  async getCatalog(vendorId: string, includeUnavailable = false): Promise<CatalogItem[]> {
    const qb = this.itemRepo
      .createQueryBuilder("item")
      .leftJoinAndSelect("item.optionGroups", "group")
      .leftJoinAndSelect("group.options", "option")
      .where("item.vendor_id = :vendorId", { vendorId });

    if (!includeUnavailable) {
      qb.andWhere("item.is_available = TRUE");
    }

    qb.orderBy("item.created_at", "ASC")
      .addOrderBy("group.name", "ASC")
      .addOrderBy("option.price_delta_kobo", "ASC");

    return qb.getMany();
  }

  async addItem(vendorId: string, dto: CreateCatalogItemDto): Promise<CatalogItem> {
    const vendor = await this.vendorRepo.findOne({ where: { id: vendorId } });
    if (!vendor) {
      throw new NotFoundException(`Vendor with id ${vendorId} not found`);
    }

    if (dto.priceKobo < 0) {
      throw new BadRequestException("Price in kobo must be greater than or equal to 0");
    }

    const item = this.itemRepo.create({
      vendorId,
      name: dto.name,
      description: dto.description,
      priceKobo: dto.priceKobo,
      imageUrl: dto.imageUrl,
      isAvailable: dto.isAvailable ?? true,
    });

    return this.itemRepo.save(item);
  }

  async updateItem(
    vendorId: string,
    itemId: string,
    dto: UpdateCatalogItemDto,
  ): Promise<CatalogItem> {
    const item = await this.itemRepo.findOne({
      where: { id: itemId, vendorId },
    });
    if (!item) {
      throw new NotFoundException(`Catalog item ${itemId} not found for vendor`);
    }

    if (dto.priceKobo !== undefined) {
      if (dto.priceKobo < 0) {
        throw new BadRequestException("Price in kobo must be greater than or equal to 0");
      }
      item.priceKobo = dto.priceKobo;
    }

    if (dto.name !== undefined) item.name = dto.name;
    if (dto.description !== undefined) item.description = dto.description;
    if (dto.imageUrl !== undefined) item.imageUrl = dto.imageUrl;
    if (dto.isAvailable !== undefined) item.isAvailable = dto.isAvailable;

    return this.itemRepo.save(item);
  }

  async deleteItem(vendorId: string, itemId: string): Promise<void> {
    const item = await this.itemRepo.findOne({
      where: { id: itemId, vendorId },
    });
    if (!item) {
      throw new NotFoundException(`Catalog item ${itemId} not found for vendor`);
    }

    await this.itemRepo.remove(item);
  }

  async addOptionGroup(
    vendorId: string,
    itemId: string,
    dto: CreateCatalogOptionGroupDto,
  ): Promise<CatalogOptionGroup> {
    const item = await this.itemRepo.findOne({
      where: { id: itemId, vendorId },
    });
    if (!item) {
      throw new NotFoundException(`Catalog item ${itemId} not found for vendor`);
    }

    if (dto.minSelectable > dto.maxSelectable) {
      throw new BadRequestException("minSelectable cannot be greater than maxSelectable");
    }

    const group = this.groupRepo.create({
      catalogItemId: itemId,
      name: dto.name,
      minSelectable: dto.minSelectable,
      maxSelectable: dto.maxSelectable,
    });

    return this.groupRepo.save(group);
  }

  async addOption(
    vendorId: string,
    groupId: string,
    dto: CreateCatalogOptionDto,
  ): Promise<CatalogOption> {
    const group = await this.groupRepo.findOne({
      where: { id: groupId },
      relations: ["catalogItem"],
    });

    if (!group || group.catalogItem?.vendorId !== vendorId) {
      throw new NotFoundException(`Option group ${groupId} not found for vendor`);
    }

    if (dto.priceDeltaKobo < 0) {
      throw new BadRequestException("priceDeltaKobo must be greater than or equal to 0");
    }

    const option = this.optionRepo.create({
      groupId,
      name: dto.name,
      priceDeltaKobo: dto.priceDeltaKobo,
      isAvailable: dto.isAvailable ?? true,
    });

    return this.optionRepo.save(option);
  }
}
