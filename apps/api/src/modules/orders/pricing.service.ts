import { Injectable, BadRequestException } from "@nestjs/common";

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

const BASE_DELIVERY_FEE_KOBO = 50000; // 500 NGN
const DISTANCE_THRESHOLD_METERS = 2000; // 2km
const INCREMENT_DISTANCE_METERS = 500;
const INCREMENT_FEE_KOBO = 10000; // 100 NGN per 500m
const SERVICE_FEE_PERCENT = 0.05; // 5%
const MIN_SERVICE_FEE_KOBO = 10000; // 100 NGN
const MAX_SERVICE_FEE_KOBO = 50000; // 500 NGN

@Injectable()
export class PricingService {
  calculateQuote(request: QuoteRequest): QuoteResponse {
    let subtotalKobo = 0;

    for (const item of request.items) {
      if (item.quantity <= 0) {
        throw new BadRequestException("Item quantity must be greater than 0");
      }
      if (item.unitPriceKobo < 0) {
        throw new BadRequestException("Item unit price cannot be negative");
      }

      const optionsTotal = (item.options || []).reduce(
        (sum, opt) => sum + Math.max(0, opt.priceDeltaKobo),
        0,
      );

      const itemTotal = (item.unitPriceKobo + optionsTotal) * item.quantity;
      subtotalKobo += itemTotal;
    }

    // Delivery fee and tip calculation (PICKUP isolation: fee is 0 and tip is 0)
    const isPickup = request.fulfillmentMode?.toUpperCase() === "PICKUP";
    let deliveryFeeKobo = 0;
    let tipKobo = 0;

    if (!isPickup) {
      deliveryFeeKobo = BASE_DELIVERY_FEE_KOBO;
      const distance = request.distanceMeters || 0;
      if (distance > DISTANCE_THRESHOLD_METERS) {
        const extraMeters = distance - DISTANCE_THRESHOLD_METERS;
        const extraSteps = Math.ceil(extraMeters / INCREMENT_DISTANCE_METERS);
        deliveryFeeKobo += extraSteps * INCREMENT_FEE_KOBO;
      }
      tipKobo = Math.max(0, request.tipKobo || 0);
    }

    // Packaging fee
    const packagingFeeKobo = Math.max(0, request.packagingFeeKobo || 0);

    // Platform service fee (5% clamped between 100 NGN and 500 NGN)
    let serviceFeeKobo = 0;
    if (subtotalKobo > 0) {
      serviceFeeKobo = Math.round(subtotalKobo * SERVICE_FEE_PERCENT);
      serviceFeeKobo = Math.max(MIN_SERVICE_FEE_KOBO, Math.min(MAX_SERVICE_FEE_KOBO, serviceFeeKobo));
    }

    const totalKobo = subtotalKobo + deliveryFeeKobo + packagingFeeKobo + serviceFeeKobo + tipKobo;

    return {
      subtotalKobo,
      deliveryFeeKobo,
      serviceFeeKobo,
      packagingFeeKobo,
      tipKobo,
      totalKobo,
      currency: "NGN",
    };
  }
}
