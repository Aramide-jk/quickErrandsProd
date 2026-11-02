export interface QuoteItemOption {
    name: string;
    priceDeltaKobo: number;
}
export interface QuoteItem {
    catalogItemId?: string;
    name: string;
    unitPriceKobo: number;
    quantity: number;
    options?: QuoteItemOption[];
}
export interface QuoteRequest {
    items: QuoteItem[];
    distanceMeters?: number;
    packagingFeeKobo?: number;
    fulfillmentMode?: string;
    tipKobo?: number;
}
export interface QuoteResponse {
    subtotalKobo: number;
    deliveryFeeKobo: number;
    serviceFeeKobo: number;
    packagingFeeKobo: number;
    tipKobo: number;
    totalKobo: number;
    currency: string;
}
export declare class PricingService {
    calculateQuote(request: QuoteRequest): QuoteResponse;
}
