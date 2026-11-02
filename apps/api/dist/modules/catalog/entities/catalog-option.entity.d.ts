import { CatalogOptionGroup } from "./catalog-option-group.entity";
export declare class CatalogOption {
    id: string;
    groupId: string;
    name: string;
    priceDeltaKobo: number;
    isAvailable: boolean;
    group: CatalogOptionGroup;
}
