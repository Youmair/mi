import { DEFAULT_PRICING_CONFIG } from "./config";
import type { PricingBreakdown, PricingConfig, QuoteSpec } from "./types";

const round2 = (n: number) => Math.round(n * 100) / 100;

function colourAddOn(cfg: PricingConfig, colours: number): number {
  for (const rule of cfg.colourAddPerUnit) {
    if (colours >= rule.min && colours <= rule.max) return rule.add;
  }
  const last = cfg.colourAddPerUnit[cfg.colourAddPerUnit.length - 1];
  return last ? last.add : 0;
}

function coverageMultiplier(cfg: PricingConfig, coverage: number | undefined): number {
  if (coverage == null) return 1;
  const key = String(coverage);
  return cfg.coverageFactor[key] ?? 1;
}

function sizeMultiplier(cfg: PricingConfig, widthIn: number, heightIn: number): number {
  const longest = Math.max(widthIn, heightIn);
  const L0 = cfg.sizeBaseLengthIn;
  return Math.pow(longest / L0, cfg.sizeExponent);
}

function baseUnitPrice(cfg: PricingConfig, type: string, quantity: number): number {
  const p = cfg.types[type];
  if (!p) throw new Error(`Unknown patch type: ${type}`);
  const raw = p.baseA * Math.pow(quantity, -p.exponentB);
  return Math.max(p.minUnitPrice, raw);
}

function computeSetupFee(
  cfg: PricingConfig,
  spec: QuoteSpec,
  requiresMould: boolean,
): { amount: number; reason: string[] } {
  const reasons: string[] = [];
  let fee = cfg.setupFee.base;
  if (cfg.setupFee.base > 0) reasons.push("base");

  if (spec.quantity < cfg.setupFee.quantityThreshold) {
    fee += cfg.setupFee.belowThresholdFee;
    reasons.push(`small order (<${cfg.setupFee.quantityThreshold})`);
  }

  const shapeKey = spec.shape.toLowerCase();
  const shapeSurcharge = cfg.setupFee.shapeSurcharges[shapeKey];
  if (shapeSurcharge && shapeSurcharge > 0) {
    fee += shapeSurcharge;
    reasons.push(`shape: ${shapeKey}`);
  }

  if (requiresMould) {
    fee += cfg.setupFee.requiresMouldFee;
    reasons.push("mould required");
  }

  return { amount: round2(fee), reason: reasons };
}

/**
 * Pricing pipeline (documented order — mirrored in tests):
 *   1. base unit price from power law (clamped at min)
 *   2. multiply by coverage factor (if type supports coverage)
 *   3. multiply by size factor (longest dimension)
 *   4. add fixed per-unit fees (colour add, backing, border, fixed addons)
 *   5. apply addon multipliers (compounded in config order)
 *   6. round to cents => unitPrice
 *   7. subtotal = unitPrice * qty + setupFee
 *   8. turnaround discount applied to subtotal (post-setup) => total
 */
export function priceQuote(
  spec: QuoteSpec,
  cfg: PricingConfig = DEFAULT_PRICING_CONFIG,
): PricingBreakdown {
  const typeCfg = cfg.types[spec.type];
  if (!typeCfg) throw new Error(`Unknown patch type: ${spec.type}`);

  const base = baseUnitPrice(cfg, spec.type, spec.quantity);
  const coverage = coverageMultiplier(cfg, spec.coverage);
  const size = sizeMultiplier(cfg, spec.sizeWidthIn, spec.sizeHeightIn);

  let unit = base * coverage * size;

  const colourAdd = colourAddOn(cfg, spec.colours);
  const backingFee = cfg.backingFeePerUnit[spec.backing] ?? 0;
  const borderFee = cfg.borderFeePerUnit[spec.border] ?? 0;

  let fixedAddonSum = 0;
  const multiplierAddons: Array<{ name: string; factor: number }> = [];
  for (const name of spec.addons) {
    const rule = cfg.addons[name];
    if (!rule) continue;
    if (rule.kind === "fixed") fixedAddonSum += rule.amount;
    else multiplierAddons.push({ name, factor: rule.factor });
  }

  unit += colourAdd + backingFee + borderFee + fixedAddonSum;
  for (const m of multiplierAddons) unit *= m.factor;

  const unitPrice = round2(unit);
  const lineQty = spec.quantity;

  const setup = computeSetupFee(cfg, spec, !!typeCfg.requiresMould);
  const subtotal = round2(unitPrice * lineQty + setup.amount);

  const discountRate = cfg.turnaroundDiscount[spec.turnaround] ?? 0;
  const discountAmount = round2(subtotal * discountRate);
  const total = round2(subtotal - discountAmount);

  const lines: PricingBreakdown["lines"] = [
    { label: "Base unit price", amount: round2(base), meta: `${spec.type} x ${lineQty}` },
    { label: "Coverage factor", amount: round2(coverage), meta: spec.coverage ? `${spec.coverage * 100}%` : "n/a" },
    { label: "Size factor", amount: round2(size), meta: `${Math.max(spec.sizeWidthIn, spec.sizeHeightIn)}" longest` },
    { label: "Colour add-on", amount: round2(colourAdd), meta: `${spec.colours} colours` },
    { label: "Backing", amount: round2(backingFee), meta: spec.backing },
    { label: "Border", amount: round2(borderFee), meta: spec.border },
    { label: "Fixed add-ons", amount: round2(fixedAddonSum) },
    ...multiplierAddons.map((m) => ({
      label: `Add-on x${m.factor}`,
      amount: m.factor,
      meta: m.name,
    })),
    { label: "Unit price", amount: unitPrice },
    { label: "Setup fee", amount: setup.amount, meta: setup.reason.join(", ") || "none" },
    { label: "Subtotal", amount: subtotal },
    { label: `Turnaround discount (${spec.turnaround})`, amount: -discountAmount },
    { label: "Total", amount: total },
  ];

  return {
    unitPrice,
    unitPriceBeforeDiscount: unitPrice,
    setupFee: setup.amount,
    subtotal,
    discountAmount,
    total,
    lines,
  };
}

/** Baseline "from $X/unit" for marketing tiles. */
export function fromUnitPrice(
  type: string,
  cfg: PricingConfig = DEFAULT_PRICING_CONFIG,
  quantity = 100,
  sizeIn = 3,
): number {
  const base = baseUnitPrice(cfg, type, quantity);
  const size = sizeMultiplier(cfg, sizeIn, sizeIn);
  return round2(base * size);
}
