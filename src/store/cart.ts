"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { PricingBreakdown, QuoteSpec } from "@/lib/pricing/types";

export interface CartLine {
  id: string;
  spec: QuoteSpec;
  pricing: PricingBreakdown;
}

interface CartState {
  lines: CartLine[];
  add: (line: Omit<CartLine, "id">) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line) =>
        set((s) => ({
          lines: [...s.lines, { ...line, id: crypto.randomUUID() }],
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    { name: "patchforge-cart" },
  ),
);
