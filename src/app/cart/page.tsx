"use client";
import Link from "next/link";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";

export default function CartPage() {
  const { lines, remove, clear } = useCart();
  const total = lines.reduce((s, l) => s + l.pricing.total, 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="mb-4 text-3xl font-semibold">Your cart</h1>
      {lines.length === 0 && (
        <p className="text-sm text-slate-600">
          Cart is empty.{" "}
          <Link className="text-brand-700 underline" href="/quote/embroidered">
            Start a quote
          </Link>
          .
        </p>
      )}
      <div className="space-y-3">
        {lines.map((l) => (
          <Card key={l.id}>
            <CardBody className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="font-semibold capitalize">{l.spec.type}</div>
                <div className="text-xs text-slate-500">
                  qty {l.spec.quantity} · {Math.max(l.spec.sizeWidthIn, l.spec.sizeHeightIn)}&quot;{" "}
                  · {l.spec.backing} · {l.spec.border} · {l.spec.turnaround}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-slate-500">
                    ${l.pricing.unitPrice.toFixed(2)}/unit
                  </div>
                  <div className="font-semibold">${l.pricing.total.toFixed(2)}</div>
                </div>
                <Link
                  href={`/quote/${l.spec.type}`}
                  className="text-sm text-brand-700 underline"
                >
                  Edit
                </Link>
                <Button variant="outline" size="sm" onClick={() => remove(l.id)}>
                  Remove
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
      {lines.length > 0 && (
        <div className="mt-6 flex items-center justify-between rounded-xl border bg-white p-4">
          <div>
            <div className="text-sm text-slate-500">Cart total</div>
            <div className="text-2xl font-bold">${total.toFixed(2)}</div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={clear}>
              Clear
            </Button>
            <Button>Checkout (stub)</Button>
          </div>
        </div>
      )}
    </div>
  );
}
