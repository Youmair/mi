"use client";
import type { PricingBreakdown } from "@/lib/pricing/types";

export function OrderSummary({
  pricing,
  quantity,
}: {
  pricing: PricingBreakdown;
  quantity: number;
}) {
  return (
    <aside className="sticky top-4 rounded-xl border bg-white p-5 shadow-sm">
      <h3 className="mb-3 text-base font-semibold">Order summary</h3>

      <div className="flex items-baseline justify-between">
        <span className="text-sm text-slate-600">Unit price</span>
        <span className="text-lg font-semibold">${pricing.unitPrice.toFixed(2)}</span>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-slate-600">Quantity</span>
        <span>{quantity}</span>
      </div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-slate-600">Setup fee</span>
        <span>${pricing.setupFee.toFixed(2)}</span>
      </div>
      <hr className="my-3" />
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-slate-600">Subtotal</span>
        <span>${pricing.subtotal.toFixed(2)}</span>
      </div>
      {pricing.discountAmount > 0 && (
        <div className="flex items-baseline justify-between text-emerald-700">
          <span className="text-sm">Turnaround discount</span>
          <span>-${pricing.discountAmount.toFixed(2)}</span>
        </div>
      )}
      <div className="mt-2 flex items-baseline justify-between border-t pt-3">
        <span className="font-semibold">Total</span>
        <span className="text-xl font-bold">${pricing.total.toFixed(2)}</span>
      </div>

      <details className="mt-4 text-xs text-slate-600">
        <summary className="cursor-pointer select-none">Breakdown</summary>
        <ul className="mt-2 space-y-1">
          {pricing.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4">
              <span className="truncate">
                {l.label}
                {l.meta && <span className="text-slate-400"> · {l.meta}</span>}
              </span>
              <span>{l.amount.toFixed(2)}</span>
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-800">Free proof</span>
        <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-800">Free shipping eligible</span>
      </div>
    </aside>
  );
}
