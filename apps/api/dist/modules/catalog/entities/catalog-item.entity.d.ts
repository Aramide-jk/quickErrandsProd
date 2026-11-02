import { Vendor } from "../../vendors/entities/vendor.entity";
import { CatalogOptionGroup } from "./catalog-option-group.entity";
export declare class CatalogItem {
    id: string;
    vendorId: string;
    name: string;
    description?: string;
    priceKobo: number;
    isAvailable: boolean;
    stock?: number;
    reservedStock: number;
    imageUrl?: string;
    optionGroups: CatalogOptionGroup[];
    vendor: Vendor;
    createdAt: Date;
    updatedAt: Date;
}
