"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PricingService = void 0;
const common_1 = require("@nestjs/common");
const BASE_DELIVERY_FEE_KOBO = 50000;
const DISTANCE_THRESHOLD_METERS = 2000;
const INCREMENT_DISTANCE_METERS = 500;
const INCREMENT_FEE_KOBO = 10000;
const SERVICE_FEE_PERCENT = 0.05;
const MIN_SERVICE_FEE_KOBO = 10000;
const MAX_SERVICE_FEE_KOBO = 50000;
let PricingService = class PricingService {
    calculateQuote(request) {
        let subtotalKobo = 0;
        for (const item of request.items) {
            if (item.quantity <= 0) {
                throw new common_1.BadRequestException("Item quantity must be greater than 0");
            }
            if (item.unitPriceKobo < 0) {
                throw new common_1.BadRequestException("Item unit price cannot be negative");
            }
            const optionsTotal = (item.options || []).reduce((sum, opt) => sum + Math.max(0, opt.priceDeltaKobo), 0);
            const itemTotal = (item.unitPriceKobo + optionsTotal) * item.quantity;
            subtotalKobo += itemTotal;
        }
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
        const packagingFeeKobo = Math.max(0, request.packagingFeeKobo || 0);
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
};
exports.PricingService = PricingService;
exports.PricingService = PricingService = __decorate([
    (0, common_1.Injectable)()
], PricingService);
//# sourceMappingURL=pricing.service.js.map