import { describe, it, expect } from "vitest";
import { PricingService } from "../src/modules/orders/pricing.service";

describe("PricingService (Financial Calculation in Integer Minor Units)", () => {
  const pricingService = new PricingService();

  it("calculates exact subtotal and total in integer Kobo without float drift", () => {
    // 2 plates of Jollof Rice (2,500 NGN = 250,000 Kobo each) with extra beef (+500 NGN = +50,000 Kobo each)
    const items = [
      {
        catalogItemId: "item-1",
        name: "Jollof Rice Special",
        unitPriceKobo: 250000,
        quantity: 2,
        options: [
          { name: "Extra Beef", priceDeltaKobo: 50000 },
        ],
      },
    ];

    const quote = pricingService.calculateQuote({
      items,
      distanceMeters: 1200, // 1.2km on-campus
      packagingFeeKobo: 10000, // 100 NGN container
    });

    // Subtotal: 2 * (250,000 + 50,000) = 600,000 Kobo (6,000 NGN)
    expect(quote.subtotalKobo).toBe(600000);

    // Delivery fee for <= 2000m: baseline 50,000 Kobo (500 NGN)
    expect(quote.deliveryFeeKobo).toBe(50000);

    // Packaging fee: 10,000 Kobo
    expect(quote.packagingFeeKobo).toBe(10000);

    // Service fee: 5% of 600,000 = 30,000 Kobo (300 NGN)
    expect(quote.serviceFeeKobo).toBe(30000);

    // Total: 600,000 + 50,000 + 10,000 + 30,000 = 690,000 Kobo (6,900 NGN)
    expect(quote.totalKobo).toBe(690000);
    expect(quote.currency).toBe("NGN");

    // Invariant: sum of components equals total
    expect(
      quote.subtotalKobo +
        quote.deliveryFeeKobo +
        quote.serviceFeeKobo +
        quote.packagingFeeKobo,
    ).toBe(quote.totalKobo);
  });

  it("adds incremental delivery fee for distance exceeding 2000 meters", () => {
    const quote = pricingService.calculateQuote({
      items: [
        {
          catalogItemId: "item-1",
          name: "Snack",
          unitPriceKobo: 100000,
          quantity: 1,
          options: [],
        },
      ],
      distanceMeters: 3500, // 1500m over 2000m threshold -> 3 increments of 500m
      packagingFeeKobo: 0,
    });

    // Base: 50,000 Kobo + 3 * 10,000 Kobo = 80,000 Kobo (800 NGN)
    expect(quote.deliveryFeeKobo).toBe(80000);
  });

  it("enforces PICKUP isolation with zero delivery fee and zero runner tip", () => {
    const quote = pricingService.calculateQuote({
      items: [
        {
          catalogItemId: "item-1",
          name: "Campus Burger",
          unitPriceKobo: 150000,
          quantity: 2,
        },
      ],
      distanceMeters: 4000, // Distance should be ignored for pickup
      packagingFeeKobo: 5000,
      fulfillmentMode: "PICKUP",
      tipKobo: 25000, // Tip should be stripped for counter pickup
    });

    expect(quote.deliveryFeeKobo).toBe(0);
    expect(quote.tipKobo).toBe(0);
    expect(quote.subtotalKobo).toBe(300000);
    expect(quote.packagingFeeKobo).toBe(5000);
    expect(quote.serviceFeeKobo).toBe(15000); // 5% of 300,000
    expect(quote.totalKobo).toBe(320000);
  });

  it("includes runner tip in delivery total without affecting platform service fee calculation", () => {
    const quote = pricingService.calculateQuote({
      items: [
        {
          catalogItemId: "item-1",
          name: "Jollof Rice",
          unitPriceKobo: 200000,
          quantity: 1,
        },
      ],
      distanceMeters: 1000,
      packagingFeeKobo: 0,
      fulfillmentMode: "DELIVERY",
      tipKobo: 30000, // 300 NGN tip
    });

    expect(quote.deliveryFeeKobo).toBe(50000);
    expect(quote.tipKobo).toBe(30000);
    expect(quote.subtotalKobo).toBe(200000);
    expect(quote.serviceFeeKobo).toBe(10000); // 5% of 200,000 = 10,000
    expect(quote.totalKobo).toBe(290000); // 200k + 50k + 10k + 30k
  });
});
