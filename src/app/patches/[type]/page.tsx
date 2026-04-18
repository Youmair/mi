import Link from "next/link";
import { notFound } from "next/navigation";
import { findType, PATCH_TYPES } from "@/lib/patchTypes";
import { fromUnitPrice } from "@/lib/pricing/engine";
import { Card, CardBody, CardTitle } from "@/components/ui/card";

export function generateStaticParams() {
  return PATCH_TYPES.map((t) => ({ type: t.slug }));
}

export default function PatchTypePage({ params }: { params: { type: string } }) {
  const meta = findType(params.type);
  if (!meta) notFound();
  const from = fromUnitPrice(meta!.slug);

  return (
    <article className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-6 flex items-baseline justify-between">
        <div>
          <h1 className="text-3xl font-semibold">{meta!.name} patches</h1>
          <p className="mt-2 max-w-2xl text-slate-600">{meta!.description}</p>
        </div>
        <div className="text-right">
          <div className="text-sm text-slate-500">from</div>
          <div className="text-2xl font-bold">${from.toFixed(2)}/unit</div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="flex h-36 items-center justify-center rounded-lg bg-slate-100 text-slate-400"
            aria-hidden
          >
            <span className="text-3xl">◆</span>
          </div>
        ))}
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <Card>
          <CardBody>
            <CardTitle>Great for</CardTitle>
            <p className="mt-2 text-sm text-slate-600">
              Uniforms, morale packs, event giveaways, and branded merch.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <CardTitle>Option highlights</CardTitle>
            <ul className="mt-2 list-disc pl-5 text-sm text-slate-600">
              {meta!.supportsCoverage && <li>Adjustable thread coverage (50/75/100%)</li>}
              {meta!.supportsBorder && <li>Merrow, heat-cut or laser-cut edges</li>}
              {meta!.supportsColours && <li>Up to 12+ thread colours</li>}
              {meta!.requiresMould && <li>One-time mould fee on new designs</li>}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <CardTitle>Lead time</CardTitle>
            <p className="mt-2 text-sm text-slate-600">
              Typical production: 10–14 days after proof approval. Rush options available.
            </p>
          </CardBody>
        </Card>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={`/quote/${meta!.slug}`}
          className="rounded-md bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Quote this type
        </Link>
        <Link
          href="/"
          className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold"
        >
          Back to all patches
        </Link>
      </div>
    </article>
  );
}
