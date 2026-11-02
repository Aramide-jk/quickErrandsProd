import { CatalogService } from "./catalog.service";
import { CatalogItem } from "./entities/catalog-item.entity";
import { CatalogOptionGroup } from "./entities/catalog-option-group.entity";
import { CatalogOption } from "./entities/catalog-option.entity";
import { CreateCatalogItemDto, UpdateCatalogItemDto, CreateCatalogOptionGroupDto, CreateCatalogOptionDto } from "./dto/catalog.dto";
export declare class CatalogController {
    private readonly catalogService;
    constructor(catalogService: CatalogService);
    getCatalog(vendorId: string, includeUnavailable?: string): Promise<CatalogItem[]>;
    addItem(vendorId: string, dto: CreateCatalogItemDto): Promise<CatalogItem>;
    updateItem(vendorId: string, itemId: string, dto: UpdateCatalogItemDto): Promise<CatalogItem>;
    deleteItem(vendorId: string, itemId: string): Promise<void>;
    addOptionGroup(vendorId: string, itemId: string, dto: CreateCatalogOptionGroupDto): Promise<CatalogOptionGroup>;
    addOption(vendorId: string, groupId: string, dto: CreateCatalogOptionDto): Promise<CatalogOption>;
}
