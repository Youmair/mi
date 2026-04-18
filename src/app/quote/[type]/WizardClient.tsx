"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useWizard } from "@/store/wizard";
import { useCart } from "@/store/cart";
import { Stepper } from "@/components/Stepper";
import { OrderSummary } from "@/components/OrderSummary";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { priceQuote } from "@/lib/pricing/engine";
import { DEFAULT_PRICING_CONFIG } from "@/lib/pricing/config";
import { QuoteSpecSchema, type QuoteSpec } from "@/lib/pricing/types";
import type { PatchTypeMeta } from "@/lib/patchTypes";

const STEP_LABELS = [
  "Coverage",
  "Quantity",
  "Colours",
  "Size",
  "Shape",
  "Backing",
  "Border",
  "Add-ons",
  "Artwork",
  "Application",
  "Turnaround",
];

const SHAPES = ["custom", "circle", "square", "rectangle", "oval", "shields", "hexagon", "rockers"];
const BACKINGS = Object.keys(DEFAULT_PRICING_CONFIG.backingFeePerUnit);
const BORDERS = Object.keys(DEFAULT_PRICING_CONFIG.borderFeePerUnit);
const ADDONS = Object.keys(DEFAULT_PRICING_CONFIG.addons);
const APPS = ["clothing", "hat", "bag", "keychain", "suitcase", "pet", "other"];

export function WizardClient({ meta }: { meta: PatchTypeMeta }) {
  const router = useRouter();
  const { step, spec, setStep, setType, patch } = useWizard();
  const addCartLine = useCart((s) => s.add);
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // hydrate type + skip coverage step when unsupported
  useEffect(() => {
    setType(meta.slug);
    if (!meta.supportsCoverage && step === 1) setStep(2);
  }, [meta.slug, meta.supportsCoverage, setType, setStep, step]);

  const current: QuoteSpec = useMemo(
    () =>
      ({
        ...spec,
        type: meta.slug,
        coverage: meta.supportsCoverage ? (spec.coverage ?? 1) : undefined,
        addons: spec.addons ?? ["standard"],
      }) as QuoteSpec,
    [spec, meta],
  );

  const parsed = QuoteSpecSchema.safeParse(current);
  const pricing = parsed.success ? priceQuote(parsed.data) : null;

  const next = () => setStep(step + 1);
  const back = () => {
    if (step === 2 && !meta.supportsCoverage) {
      router.push(`/patches/${meta.slug}`);
      return;
    }
    setStep(step - 1);
  };

  async function addToCart() {
    if (!parsed.success || !pricing) return;
    addCartLine({ spec: parsed.data, pricing });
    router.push("/cart");
  }

  async function submitInquiry(form: { name: string; email: string }) {
    if (!parsed.success) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, spec: parsed.data }),
      });
      const data = await res.json();
      if (res.ok) setSubmittedId(data.id);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-4 flex items-baseline justify-between">
        <h1 className="text-2xl font-semibold">Quote: {meta.name}</h1>
        <span className="text-xs text-slate-500">Pricing updates live</span>
      </div>

      <Stepper step={step} total={11} labels={STEP_LABELS} onJump={(n) => setStep(n)} />

      <div className="grid gap-6 md:grid-cols-[1fr,320px]">
        <section className="rounded-xl border bg-white p-6" aria-live="polite">
          {step === 1 && meta.supportsCoverage && (
            <StepCoverage value={current.coverage ?? 1} onChange={(v) => patch({ coverage: v })} />
          )}
          {step === 2 && (
            <StepQuantity value={current.quantity} onChange={(v) => patch({ quantity: v })} />
          )}
          {step === 3 && meta.supportsColours && (
            <StepColours value={current.colours} onChange={(v) => patch({ colours: v })} />
          )}
          {step === 4 && (
            <StepSize
              widthIn={current.sizeWidthIn}
              heightIn={current.sizeHeightIn}
              onChange={(w, h) => patch({ sizeWidthIn: w, sizeHeightIn: h })}
            />
          )}
          {step === 5 && <StepShape value={current.shape} onChange={(v) => patch({ shape: v })} />}
          {step === 6 && (
            <StepBacking value={current.backing} onChange={(v) => patch({ backing: v })} />
          )}
          {step === 7 && meta.supportsBorder && (
            <StepBorder value={current.border} onChange={(v) => patch({ border: v })} />
          )}
          {step === 8 && (
            <StepAddons
              value={current.addons ?? []}
              onChange={(v) => patch({ addons: v.length ? v : ["standard"] })}
            />
          )}
          {step === 9 && (
            <StepArtwork
              urls={current.artworkUrls ?? []}
              comments={current.comments ?? ""}
              later={current.emailArtworkLater ?? false}
              onChange={(p) => patch(p)}
            />
          )}
          {step === 10 && (
            <StepApplication value={current.application} onChange={(v) => patch({ application: v })} />
          )}
          {step === 11 && (
            <StepTurnaround
              value={current.turnaround}
              onChange={(v) => patch({ turnaround: v })}
              onAddCart={addToCart}
              onSubmit={submitInquiry}
              submitting={submitting}
              submittedId={submittedId}
            />
          )}

          <div className="mt-6 flex justify-between">
            <Button variant="outline" onClick={back} disabled={step <= 1}>
              Back
            </Button>
            {step < 11 ? (
              <Button onClick={next}>Next</Button>
            ) : (
              <Button onClick={addToCart}>Add to Cart</Button>
            )}
          </div>

          {!parsed.success && (
            <p className="mt-3 text-xs text-amber-700">
              Complete the remaining fields to finalise pricing.
            </p>
          )}
        </section>

        <div>
          {pricing ? (
            <OrderSummary pricing={pricing} quantity={current.quantity} />
          ) : (
            <div className="rounded-xl border bg-white p-5 text-sm text-slate-500">
              Fill in the fields to see a live quote.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- step components ---------- */

function StepCoverage({ value, onChange }: { value: number; onChange: (v: 0.5 | 0.75 | 1) => void }) {
  const opts: { v: 0.5 | 0.75 | 1; label: string }[] = [
    { v: 0.5, label: "50% coverage" },
    { v: 0.75, label: "75% coverage" },
    { v: 1, label: "100% coverage" },
  ];
  return (
    <Fieldset title="Thread coverage" hint="How much of the patch is stitched?">
      <div className="grid gap-2 sm:grid-cols-3">
        {opts.map((o) => (
          <RadioTile key={o.v} active={value === o.v} onClick={() => onChange(o.v)}>
            {o.label}
          </RadioTile>
        ))}
      </div>
    </Fieldset>
  );
}

function StepQuantity({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const presets = [25, 50, 100, 250, 500, 1000];
  return (
    <Fieldset title="How many patches?" hint="Per-unit price drops as quantity grows.">
      <div className="flex flex-wrap gap-2">
        {presets.map((q) => (
          <RadioTile key={q} active={value === q} onClick={() => onChange(q)}>
            {q}
          </RadioTile>
        ))}
      </div>
      <label className="mt-4 block text-sm">
        Custom quantity
        <Input
          type="number"
          min={1}
          value={value}
          onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))}
        />
      </label>
    </Fieldset>
  );
}

function StepColours({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <Fieldset title="Thread colours" hint="1–9 colours free. 10 adds a small per-unit fee; 11–12 a bit more.">
      <Input
        type="number"
        min={1}
        max={24}
        value={value}
        onChange={(e) => onChange(Math.max(1, Number(e.target.value) || 1))}
      />
    </Fieldset>
  );
}

function StepSize({
  widthIn,
  heightIn,
  onChange,
}: {
  widthIn: number;
  heightIn: number;
  onChange: (w: number, h: number) => void;
}) {
  const presets = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  const longest = Math.max(widthIn, heightIn);
  return (
    <Fieldset
      title="Size"
      hint="Priced by the LONGEST dimension in inches. Pick a preset or enter a custom size."
    >
      <div className="mb-4 flex flex-wrap gap-2">
        {presets.map((s) => (
          <RadioTile key={s} active={longest === s} onClick={() => onChange(s, s)}>
            {s}&quot;
          </RadioTile>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">
          Width (in)
          <Input
            type="number"
            min={0.5}
            step={0.25}
            value={widthIn}
            onChange={(e) => onChange(Number(e.target.value) || 1, heightIn)}
          />
        </label>
        <label className="text-sm">
          Height (in)
          <Input
            type="number"
            min={0.5}
            step={0.25}
            value={heightIn}
            onChange={(e) => onChange(widthIn, Number(e.target.value) || 1)}
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Longest dimension used for pricing: <b>{longest}&quot;</b>.
      </p>
    </Fieldset>
  );
}

function StepShape({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Fieldset title="Shape">
      <div className="grid gap-2 sm:grid-cols-3 md:grid-cols-4">
        {SHAPES.map((s) => (
          <RadioTile key={s} active={value === s} onClick={() => onChange(s)}>
            {s}
          </RadioTile>
        ))}
      </div>
    </Fieldset>
  );
}

function StepBacking({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Fieldset title="Backing">
      <div className="grid gap-2 sm:grid-cols-2">
        {BACKINGS.map((b) => {
          const fee = DEFAULT_PRICING_CONFIG.backingFeePerUnit[b] ?? 0;
          return (
            <RadioTile key={b} active={value === b} onClick={() => onChange(b)}>
              <div className="flex w-full items-center justify-between">
                <span>{b.replace(/-/g, " ")}</span>
                <span className="text-xs text-slate-500">
                  {fee === 0 ? "free" : `+$${fee.toFixed(2)}/u`}
                </span>
              </div>
            </RadioTile>
          );
        })}
      </div>
    </Fieldset>
  );
}

function StepBorder({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Fieldset title="Border">
      <div className="grid gap-2 sm:grid-cols-3">
        {BORDERS.map((b) => {
          const fee = DEFAULT_PRICING_CONFIG.borderFeePerUnit[b] ?? 0;
          return (
            <RadioTile key={b} active={value === b} onClick={() => onChange(b)}>
              <div className="flex w-full items-center justify-between">
                <span>{b.replace(/-/g, " ")}</span>
                <span className="text-xs text-slate-500">
                  {fee === 0 ? "free" : `+$${fee.toFixed(2)}/u`}
                </span>
              </div>
            </RadioTile>
          );
        })}
      </div>
    </Fieldset>
  );
}

function StepAddons({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  function toggle(a: string) {
    if (value.includes(a)) onChange(value.filter((x) => x !== a));
    else onChange([...value, a]);
  }
  return (
    <Fieldset title="Add-ons">
      <div className="grid gap-2 sm:grid-cols-2">
        {ADDONS.map((a) => {
          const rule = DEFAULT_PRICING_CONFIG.addons[a];
          const fee =
            rule.kind === "fixed"
              ? rule.amount === 0
                ? "included"
                : `+$${rule.amount.toFixed(2)}/u`
              : `x${rule.factor}`;
          return (
            <label
              key={a}
              className="flex cursor-pointer items-center justify-between rounded-md border p-3 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={value.includes(a)}
                  onChange={() => toggle(a)}
                />
                <span>{a.replace(/-/g, " ")}</span>
              </span>
              <span className="text-xs text-slate-500">{fee}</span>
            </label>
          );
        })}
      </div>
    </Fieldset>
  );
}

function StepArtwork({
  urls,
  comments,
  later,
  onChange,
}: {
  urls: string[];
  comments: string;
  later: boolean;
  onChange: (p: Partial<QuoteSpec>) => void;
}) {
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 80 * 1024 * 1024) {
      alert("Max file size is 80MB.");
      return;
    }
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/uploads", { method: "POST", body: fd });
    if (res.ok) {
      const { url } = await res.json();
      onChange({ artworkUrls: [...urls, url] });
    }
  }
  return (
    <Fieldset title="Artwork & notes">
      <label className="block rounded-md border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-600 hover:bg-slate-50">
        <input
          type="file"
          className="sr-only"
          accept="image/*,.ai,.pdf,.psd,.svg"
          onChange={onFile}
        />
        <span>Click to upload or drop a file (max 80MB)</span>
      </label>
      {urls.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs">
          {urls.map((u) => (
            <li key={u}>
              <a href={u} target="_blank" rel="noreferrer" className="text-brand-700 underline">
                {u}
              </a>
            </li>
          ))}
        </ul>
      )}
      <label className="mt-4 flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={later}
          onChange={(e) => onChange({ emailArtworkLater: e.target.checked })}
        />
        I&rsquo;ll email artwork later
      </label>
      <div className="mt-4">
        <label className="text-sm">
          Comments
          <Textarea
            rows={4}
            value={comments}
            onChange={(e) => onChange({ comments: e.target.value })}
            placeholder="Pantone codes, special instructions, thread colours…"
          />
        </label>
      </div>
    </Fieldset>
  );
}

function StepApplication({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Fieldset title="Where will this be applied?">
      <div className="grid gap-2 sm:grid-cols-3">
        {APPS.map((a) => (
          <RadioTile key={a} active={value === a} onClick={() => onChange(a)}>
            {a}
          </RadioTile>
        ))}
      </div>
    </Fieldset>
  );
}

function StepTurnaround({
  value,
  onChange,
  onAddCart,
  onSubmit,
  submitting,
  submittedId,
}: {
  value: "fast" | "standard" | "economy";
  onChange: (v: "fast" | "standard" | "economy") => void;
  onAddCart: () => void;
  onSubmit: (f: { name: string; email: string }) => void;
  submitting: boolean;
  submittedId: string | null;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const turnarounds: { v: "fast" | "standard" | "economy"; label: string; note: string }[] = [
    { v: "fast", label: "Fast", note: "No discount — expedited production." },
    { v: "standard", label: "Standard", note: "10% discount applied." },
    { v: "economy", label: "Economy", note: "20% discount applied." },
  ];
  return (
    <Fieldset
      title="Turnaround"
      hint="Production time starts after proof approval. Discounts apply to longer lead times."
    >
      <div className="grid gap-2 sm:grid-cols-3">
        {turnarounds.map((t) => (
          <RadioTile key={t.v} active={value === t.v} onClick={() => onChange(t.v)}>
            <div className="text-left">
              <div className="font-semibold">{t.label}</div>
              <div className="text-xs text-slate-500">{t.note}</div>
            </div>
          </RadioTile>
        ))}
      </div>

      <div className="mt-6 rounded-lg border bg-slate-50 p-4">
        <h4 className="text-sm font-semibold">Submit inquiry</h4>
        <p className="text-xs text-slate-500">
          Or add the configuration to your cart. Submitting saves your quote and emails a copy.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Name
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="text-sm">
            Email
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        </div>
        <div className="mt-3 flex gap-2">
          <Button
            variant="secondary"
            onClick={() => onSubmit({ name, email })}
            disabled={submitting || !email}
          >
            {submitting ? "Submitting…" : "Submit Inquiry"}
          </Button>
          <Button variant="outline" onClick={onAddCart}>
            Add to Cart
          </Button>
        </div>
        {submittedId && (
          <p className="mt-3 text-sm text-emerald-700">
            Inquiry received. Reference: <b>{submittedId}</b>
          </p>
        )}
      </div>
    </Fieldset>
  );
}

/* ---------- small helpers ---------- */

function Fieldset({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="text-lg font-semibold">{title}</legend>
      {hint && <p className="mb-4 mt-1 text-sm text-slate-500">{hint}</p>}
      <div className="mt-2">{children}</div>
    </fieldset>
  );
}

function RadioTile({
  active,
  onClick,
  children,
}: {
  active?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className={`flex w-full items-center justify-start rounded-md border p-3 text-sm transition ${
        active ? "border-brand-500 bg-brand-50 text-brand-700" : "hover:bg-slate-50"
      }`}
    >
      {children}
    </button>
  );
}
