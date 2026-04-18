export interface PatchTypeMeta {
  slug: string;
  name: string;
  description: string;
  supportsCoverage: boolean;
  supportsBorder: boolean;
  supportsColours: boolean;
  requiresMould: boolean;
}

export const PATCH_TYPES: PatchTypeMeta[] = [
  {
    slug: "embroidered",
    name: "Embroidered",
    description:
      "Classic stitched patches with vibrant thread coverage. Great for uniforms, jackets and hats.",
    supportsCoverage: true,
    supportsBorder: true,
    supportsColours: true,
    requiresMould: false,
  },
  {
    slug: "pvc",
    name: "PVC / Rubber",
    description:
      "Weather-proof moulded rubber patches for tactical kit, outdoor gear and morale packs.",
    supportsCoverage: false,
    supportsBorder: false,
    supportsColours: true,
    requiresMould: true,
  },
  {
    slug: "woven",
    name: "Woven",
    description:
      "Tightly woven threads render fine detail and small text at high resolution.",
    supportsCoverage: false,
    supportsBorder: true,
    supportsColours: true,
    requiresMould: false,
  },
  {
    slug: "printed",
    name: "Printed / Dye-Sub",
    description:
      "Full-colour photographic artwork printed directly onto fabric with a stitched edge.",
    supportsCoverage: false,
    supportsBorder: true,
    supportsColours: false,
    requiresMould: false,
  },
  {
    slug: "leather",
    name: "Leather",
    description:
      "Debossed, laser-engraved, or printed genuine and vegan leather for a premium finish.",
    supportsCoverage: false,
    supportsBorder: true,
    supportsColours: false,
    requiresMould: false,
  },
  {
    slug: "chenille",
    name: "Chenille",
    description:
      "Varsity-style fuzzy chenille for letter patches, jackets and team apparel.",
    supportsCoverage: false,
    supportsBorder: true,
    supportsColours: true,
    requiresMould: false,
  },
  {
    slug: "3d-embroidery",
    name: "3D Embroidery",
    description:
      "Raised foam backing under stitches delivers a bold, dimensional look.",
    supportsCoverage: true,
    supportsBorder: true,
    supportsColours: true,
    requiresMould: false,
  },
  {
    slug: "blank-name",
    name: "Blank & Name",
    description:
      "Quick-turn name tapes and blank patches priced for small runs.",
    supportsCoverage: false,
    supportsBorder: true,
    supportsColours: true,
    requiresMould: false,
  },
  {
    slug: "silicone",
    name: "Silicone",
    description:
      "Flexible moulded silicone, popular for athletic gear, caps and backpacks.",
    supportsCoverage: false,
    supportsBorder: false,
    supportsColours: true,
    requiresMould: true,
  },
  {
    slug: "heat-transfer",
    name: "Heat Transfer",
    description:
      "Thin, durable printed transfers applied with heat — ideal for performance fabrics.",
    supportsCoverage: false,
    supportsBorder: false,
    supportsColours: false,
    requiresMould: false,
  },
];

export function findType(slug: string): PatchTypeMeta | undefined {
  return PATCH_TYPES.find((t) => t.slug === slug);
}
