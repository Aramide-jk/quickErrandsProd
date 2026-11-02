import { CatalogItem } from "./catalog-item.entity";
import { CatalogOption } from "./catalog-option.entity";
export declare class CatalogOptionGroup {
    id: string;
    catalogItemId: string;
    name: string;
    minSelectable: number;
    maxSelectable: number;
    options: CatalogOption[];
    catalogItem: CatalogItem;
}
