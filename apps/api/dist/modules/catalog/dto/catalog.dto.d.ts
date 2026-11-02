export declare class CreateCatalogItemDto {
    name: string;
    description?: string;
    priceKobo: number;
    imageUrl?: string;
    isAvailable?: boolean;
}
export declare class UpdateCatalogItemDto {
    name?: string;
    description?: string;
    priceKobo?: number;
    imageUrl?: string;
    isAvailable?: boolean;
}
export declare class CreateCatalogOptionGroupDto {
    name: string;
    minSelectable: number;
    maxSelectable: number;
}
export declare class CreateCatalogOptionDto {
    name: string;
    priceDeltaKobo: number;
    isAvailable?: boolean;
}
