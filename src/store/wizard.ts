"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { QuoteSpec } from "@/lib/pricing/types";

export interface WizardState {
  step: number;
  spec: Partial<QuoteSpec>;
  setType: (type: string) => void;
  setStep: (n: number) => void;
  patch: (p: Partial<QuoteSpec>) => void;
  reset: (type?: string) => void;
}

const initial: Partial<QuoteSpec> = {
  quantity: 50,
  colours: 4,
  sizeWidthIn: 3,
  sizeHeightIn: 3,
  shape: "circle",
  backing: "sew-on",
  border: "merrow",
  addons: ["standard"],
  application: "clothing",
  turnaround: "standard",
  coverage: 1,
  artworkUrls: [],
  comments: "",
  emailArtworkLater: false,
};

export const useWizard = create<WizardState>()(
  persist(
    (set) => ({
      step: 1,
      spec: initial,
      setType: (type) => set((s) => ({ spec: { ...s.spec, type } })),
      setStep: (n) => set({ step: Math.max(1, Math.min(11, n)) }),
      patch: (p) => set((s) => ({ spec: { ...s.spec, ...p } })),
      reset: (type) => set({ step: 1, spec: { ...initial, type } }),
    }),
    { name: "patchforge-wizard" },
  ),
);
