"use client";
import { useState } from "react";

export function FAQAccordion({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="divide-y rounded-lg border bg-white">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <div key={i}>
            <button
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between px-4 py-3 text-left font-medium hover:bg-slate-50"
              onClick={() => setOpen(isOpen ? null : i)}
            >
              <span>{it.question}</span>
              <span aria-hidden>{isOpen ? "−" : "+"}</span>
            </button>
            {isOpen && <div className="px-4 pb-4 text-sm text-slate-600">{it.answer}</div>}
          </div>
        );
      })}
    </div>
  );
}
