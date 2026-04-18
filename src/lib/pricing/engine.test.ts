import { describe, expect, it } from "vitest";
import { priceQuote, fromUnitPrice } from "./engine";
import { DEFAULT_PRICING_CONFIG } from "./config";
import type { QuoteSpec } from "./types";

const base: QuoteSpec = {
  type: "embroidered",
  coverage: 1,
  quantity: 100,
  colours: 4,
  sizeWidthIn: 3,
  sizeHeightIn: 3,
  shape: "circle",
  backing: "sew-on",
  border: "merrow",
  addons: ["standard"],
  application: "clothing",
  turnaround: "fast",
  artworkUrls: [],
  comments: "",
  emailArtworkLater: false,
};

describe("pricing engine", () => {
  it("unit price decreases (non-strict) as quantity increases, bounded by min floor", () => {
    let prev = Infinity;
    let anyAtFloor = false;
    const min = DEFAULT_PRICING_CONFIG.types.embroidered.minUnitPrice;
    for (const q of [25, 50, 100, 250, 500, 1000, 5000]) {
      const p = priceQuote({ ...base, quantity: q }).unitPrice;
      expect(p).toBeLessThanOrEqual(prev + 1e-9);
      if (p <= min + 1e-6) anyAtFloor = true;
      prev = p;
    }
    // at 5000 we should be at or near floor
    expect(anyAtFloor).toBe(true);
  });

  it("size uses longest dimension (WxH vs HxW gives same price)", () => {
    const a = priceQuote({ ...base, sizeWidthIn: 5, sizeHeightIn: 2 });
    const b = priceQuote({ ...base, sizeWidthIn: 2, sizeHeightIn: 5 });
    expect(a.unitPrice).toBeCloseTo(b.unitPrice, 6);
  });

  it("size factor increases monotonically with longest dim", () => {
    const prices = [1, 2, 3, 4, 6, 8, 12].map(
      (L) => priceQuote({ ...base, sizeWidthIn: L, sizeHeightIn: 1 }).unitPrice,
    );
    for (let i = 1; i < prices.length; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i - 1]);
    }
  });

  it("colour tiers apply the configured per-unit add", () => {
    const q4 = priceQuote({ ...base, colours: 4 }).unitPrice;
    const q10 = priceQuote({ ...base, colours: 10 }).unitPrice;
    const q11 = priceQuote({ ...base, colours: 11 }).unitPrice;
    expect(q10).toBeGreaterThan(q4);
    expect(q11).toBeGreaterThan(q10);
    // +0.08 at 10, +0.28 at 11 (no multipliers in base spec)
    expect(q10 - q4).toBeCloseTo(0.08, 2);
    expect(q11 - q4).toBeCloseTo(0.28, 2);
  });

  it("backing + border fees add per-unit", () => {
    const none = priceQuote({ ...base, backing: "sew-on", border: "merrow" }).unitPrice;
    const both = priceQuote({ ...base, backing: "iron-on", border: "heat-cut" }).unitPrice;
    expect(both - none).toBeCloseTo(0.24, 2); // 0.12 + 0.12
  });

  it("multiplier add-ons are applied after fixed add-ons (order documented)", () => {
    const plain = priceQuote({ ...base, addons: ["standard"] }).unitPrice;
    const metallic = priceQuote({ ...base, addons: ["metallic-thread"] }).unitPrice;
    expect(metallic).toBeGreaterThan(plain);
    // metallic = plain * 1.26 (within cent rounding)
    expect(metallic / plain).toBeCloseTo(1.26, 1);
  });

  it("compound multiplier add-ons multiply in order", () => {
    const single = priceQuote({ ...base, addons: ["metallic-thread"] }).unitPrice;
    const double = priceQuote({
      ...base,
      addons: ["metallic-thread", "reflective"],
    }).unitPrice;
    // reflective = 1.19x on top
    expect(double / single).toBeCloseTo(1.19, 1);
  });

  it("turnaround discount applies to (unitPrice*qty + setupFee)", () => {
    const fast = priceQuote({ ...base, turnaround: "fast" });
    const eco = priceQuote({ ...base, turnaround: "economy" });
    expect(eco.discountAmount).toBeCloseTo(fast.subtotal * 0.2, 2);
    expect(eco.total).toBeCloseTo(fast.subtotal * 0.8, 2);
  });

  it("setup fee applied for small orders and mould-requiring types", () => {
    const small = priceQuote({ ...base, quantity: 20 });
    const big = priceQuote({ ...base, quantity: 500 });
    expect(small.setupFee).toBeGreaterThan(big.setupFee);

    const pvc = priceQuote({ ...base, type: "pvc", quantity: 500 });
    expect(pvc.setupFee).toBeGreaterThanOrEqual(
      DEFAULT_PRICING_CONFIG.setupFee.requiresMouldFee,
    );
  });

  it("coverage factor increases unit price when supported", () => {
    const half = priceQuote({ ...base, coverage: 0.5 }).unitPrice;
    const full = priceQuote({ ...base, coverage: 1 }).unitPrice;
    expect(full).toBeGreaterThan(half);
    expect(full / half).toBeCloseTo(1.35 / 1.0, 1);
  });

  it("fromUnitPrice returns sensible tile prices for all seeded types", () => {
    for (const t of Object.keys(DEFAULT_PRICING_CONFIG.types)) {
      const p = fromUnitPrice(t);
      expect(p).toBeGreaterThan(0);
      expect(p).toBeLessThan(50);
    }
  });
});
