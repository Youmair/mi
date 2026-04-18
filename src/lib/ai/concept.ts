import { createHash } from "node:crypto";

/**
 * Deterministic placeholder generator — renders an SVG sigil whose shapes + colours
 * are seeded from the prompt hash. Gives every prompt a stable, unique preview.
 */
export function generatePlaceholderSvg(prompt: string): string {
  const h = createHash("sha256").update(prompt).digest();
  const hue1 = h[0] * 360 / 255;
  const hue2 = h[1] * 360 / 255;
  const shape = h[2] % 4;
  const petals = 4 + (h[3] % 6);
  const c1 = `hsl(${hue1.toFixed(0)}, 70%, 50%)`;
  const c2 = `hsl(${hue2.toFixed(0)}, 60%, 40%)`;
  const base = [];
  if (shape === 0) {
    base.push(`<circle cx="100" cy="100" r="85" fill="${c1}" />`);
  } else if (shape === 1) {
    base.push(`<rect x="20" y="20" width="160" height="160" rx="18" fill="${c1}" />`);
  } else if (shape === 2) {
    base.push(`<polygon points="100,10 190,80 160,190 40,190 10,80" fill="${c1}" />`);
  } else {
    base.push(`<polygon points="100,15 185,60 185,140 100,185 15,140 15,60" fill="${c1}" />`);
  }
  const petalEls = Array.from({ length: petals }, (_, i) => {
    const ang = (i / petals) * Math.PI * 2;
    const x = 100 + Math.cos(ang) * 55;
    const y = 100 + Math.sin(ang) * 55;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${c2}" />`;
  }).join("");
  const initials = prompt
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return `<svg viewBox="0 0 200 200" width="100%" height="240" xmlns="http://www.w3.org/2000/svg" aria-label="Placeholder concept preview">
    ${base.join("")}
    ${petalEls}
    <circle cx="100" cy="100" r="32" fill="white" />
    <text x="100" y="108" text-anchor="middle" font-family="system-ui" font-size="24" font-weight="700" fill="${c2}">${initials || "PF"}</text>
  </svg>`;
}

export interface ImageProvider {
  generate(prompt: string): Promise<{ svg?: string; url?: string }>;
}

export const DevPlaceholderProvider: ImageProvider = {
  async generate(prompt) {
    return { svg: generatePlaceholderSvg(prompt) };
  },
};

export function getImageProvider(): ImageProvider {
  if (process.env.IMAGE_API_KEY) {
    // Real provider adapter goes here; fall back to placeholder for now.
    return DevPlaceholderProvider;
  }
  return DevPlaceholderProvider;
}
