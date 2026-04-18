import { z } from "zod";

export const CoverageSchema = z.union([z.literal(0.5), z.literal(0.75), z.literal(1)]);
export type Coverage = z.infer<typeof CoverageSchema>;

export const TurnaroundSchema = z.enum(["fast", "standard", "economy"]);
export type Turnaround = z.infer<typeof TurnaroundSchema>;

export const QuoteSpecSchema = z.object({
  type: z.string().min(1),
  coverage: CoverageSchema.optional(),
  quantity: z.number().int().positive(),
  colours: z.number().int().min(1).max(24),
  sizeWidthIn: z.number().positive(),
  sizeHeightIn: z.number().positive(),
  shape: z.string().min(1),
  backing: z.string().min(1),
  border: z.string().min(1),
  addons: z.array(z.string()).default([]),
  application: z.string().min(1),
  turnaround: TurnaroundSchema,
  artworkUrls: z.array(z.string()).default([]),
  comments: z.string().default(""),
  emailArtworkLater: z.boolean().default(false),
});
export type QuoteSpec = z.infer<typeof QuoteSpecSchema>;

export type AddonRule =
  | { kind: "fixed"; amount: number }
  | { kind: "multiplier"; factor: number };

export interface PricingConfig {
  version: number;
  sizeBaseLengthIn: number;
  sizeExponent: number;
  coverageFactor: Record<string, number>;
  colourAddPerUnit: Array<{ min: number; max: number; add: number }>;
  backingFeePerUnit: Record<string, number>;
  borderFeePerUnit: Record<string, number>;
  addons: Record<string, AddonRule>;
  turnaroundDiscount: Record<string, number>;
  setupFee: {
    base: number;
    quantityThreshold: number;
    belowThresholdFee: number;
    shapeSurcharges: Record<string, number>;
    requiresMouldFee: number;
  };
  types: Record<
    string,
    {
      baseA: number;
      exponentB: number;
      minUnitPrice: number;
      requiresMould?: boolean;
    }
  >;
}

export interface PricingBreakdown {
  unitPrice: number;
  unitPriceBeforeDiscount: number;
  setupFee: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  lines: Array<{ label: string; amount: number; meta?: string }>;
}
