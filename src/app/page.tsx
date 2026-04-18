import Link from "next/link";
import { PATCH_TYPES } from "@/lib/patchTypes";
import { fromUnitPrice } from "@/lib/pricing/engine";
import { FAQAccordion } from "@/components/FAQAccordion";
import { AskAI } from "@/components/AskAI";
import { Card, CardBody, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

async function getFaqs() {
  try {
    const { prisma } = await import("@/lib/db");
    return await prisma.fAQ.findMany({ take: 10 });
  } catch {
    return [];
  }
}
async function getReviews() {
  try {
    const { prisma } = await import("@/lib/db");
    return await prisma.review.findMany({ take: 6, orderBy: { createdAt: "desc" } });
  } catch {
    return [];
  }
}
async function getPosts() {
  try {
    const { prisma } = await import("@/lib/db");
    return await prisma.blogPost.findMany({ take: 3, orderBy: { publishedAt: "desc" } });
  } catch {
    return [];
  }
}

const BACKINGS = [
  { key: "sew-on", name: "Sew-on", desc: "The traditional, strongest attachment for garments and gear." },
  { key: "iron-on", name: "Iron-on", desc: "Heat-activated adhesive for quick home application on cotton." },
  { key: "adhesive", name: "Adhesive", desc: "Peel-and-stick for short-term wear or non-sewable surfaces." },
  { key: "plastic", name: "Plastic backing", desc: "Stiffer feel, keeps shape on hats and structured panels." },
  { key: "velcro-hook", name: "Velcro (hook)", desc: "Swap patches across kits; pairs with loop-field panels." },
  { key: "velcro-loop", name: "Velcro (loop)", desc: "Create swap-friendly patch boards on jackets and bags." },
  { key: "double-velcro", name: "Double velcro", desc: "Both hook and loop for modular display setups." },
  { key: "safety-pin", name: "Safety pin", desc: "Non-destructive attachment for lanyards and aprons." },
];

export default async function Home() {
  const [faqs, reviews, posts] = await Promise.all([getFaqs(), getReviews(), getPosts()]);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-50 via-white to-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
              Custom patches, priced instantly.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Configure, upload artwork, and get a live quote — from one patch to ten thousand. No
              minimums, free proofs, and global shipping.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/quote/embroidered"
                className="rounded-md bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Get Instant Quote
              </Link>
              <Link
                href="/ai"
                className="rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-900 hover:bg-slate-50"
              >
                Start with AI Concept
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-6 text-sm text-slate-600">
              <span>✓ No minimum order</span>
              <span>✓ Free digital proof</span>
              <span>✓ Free shipping options</span>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="grid grid-cols-2 gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex h-36 w-36 items-center justify-center rounded-xl bg-brand-100 text-brand-600 shadow-sm"
                  aria-hidden
                >
                  <span className="text-4xl">✦</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Patch types grid */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-6 text-2xl font-semibold">Pick a patch type</h2>
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {PATCH_TYPES.map((t) => {
            const from = fromUnitPrice(t.slug);
            return (
              <Link
                key={t.slug}
                href={`/patches/${t.slug}`}
                className="group flex flex-col rounded-xl border bg-white p-4 transition hover:shadow-md"
              >
                <div className="mb-3 flex h-24 items-center justify-center rounded-lg bg-slate-100 text-slate-500" aria-hidden>
                  <span className="text-3xl">●</span>
                </div>
                <div className="font-semibold">{t.name}</div>
                <div className="text-xs text-slate-500">from ${from.toFixed(2)}/unit</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* No min order + quote in seconds */}
      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-12 md:grid-cols-2">
          <Card>
            <CardBody>
              <CardTitle>No minimum order</CardTitle>
              <p className="mt-2 text-sm text-slate-600">
                Quote from a single patch. Small-run setup fees are transparent and shown live in
                your order summary.
              </p>
            </CardBody>
          </Card>
          <Card>
            <CardBody>
              <CardTitle>Get a quote in seconds</CardTitle>
              <p className="mt-2 text-sm text-slate-600">
                Our wizard prices every option as you click. No waiting for a sales rep.
              </p>
              <Link
                href="/quote/embroidered"
                className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline"
              >
                Launch the wizard →
              </Link>
            </CardBody>
          </Card>
        </div>
      </section>

      {/* Size guide */}
      <section id="size" className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-2 text-2xl font-semibold">Size guide</h2>
        <p className="mb-6 text-sm text-slate-600">
          Sizing is measured by the longest dimension. Use these ranges as a starting point.
        </p>
        <div className="grid gap-4 md:grid-cols-4">
          {[
            { for: "Hats & caps", range: "2\"–3.5\"" },
            { for: "Shirt chest", range: "3\"–4\"" },
            { for: "Jacket back", range: "8\"–12\"" },
            { for: "Bags & gear", range: "3\"–6\"" },
          ].map((s) => (
            <Card key={s.for}>
              <CardBody>
                <div className="font-semibold">{s.for}</div>
                <div className="text-sm text-slate-600">{s.range}</div>
              </CardBody>
            </Card>
          ))}
        </div>
      </section>

      {/* Backing guide */}
      <section id="backing" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-6 text-2xl font-semibold">Backing guide</h2>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {BACKINGS.map((b) => (
              <Card key={b.key}>
                <CardBody>
                  <CardTitle>{b.name}</CardTitle>
                  <p className="mt-2 text-sm text-slate-600">{b.desc}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Options summary */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="mb-6 text-2xl font-semibold">Options at a glance</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card><CardBody><CardTitle>Borders</CardTitle><p className="mt-2 text-sm text-slate-600">Merrow overlock, heat cut, or laser cut for custom shapes.</p></CardBody></Card>
          <Card><CardBody><CardTitle>Threads</CardTitle><p className="mt-2 text-sm text-slate-600">Standard, metallic, gold/silver, glow-in-the-dark, fluorescent, reflective.</p></CardBody></Card>
          <Card><CardBody><CardTitle>Add-ons</CardTitle><p className="mt-2 text-sm text-slate-600">Button loops, specialty backings, and mixed-thread effects.</p></CardBody></Card>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-6 text-2xl font-semibold">What customers say</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((r) => (
              <Card key={r.id}>
                <CardBody>
                  <div className="text-amber-500" aria-label={`${r.rating} of 5 stars`}>
                    {"★".repeat(r.rating)}
                    {"☆".repeat(5 - r.rating)}
                  </div>
                  <p className="mt-2 text-sm text-slate-700">&ldquo;{r.text}&rdquo;</p>
                  <div className="mt-2 text-xs text-slate-500">— {r.name}</div>
                </CardBody>
              </Card>
            ))}
            {reviews.length === 0 && (
              <p className="text-sm text-slate-500">Reviews load after you run the seed script.</p>
            )}
          </div>
        </div>
      </section>

      {/* FAQ + Ask AI */}
      <section id="faq" className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="mb-6 text-2xl font-semibold">Frequently asked</h2>
            <FAQAccordion items={faqs.map((f) => ({ question: f.question, answer: f.answer }))} />
            {faqs.length === 0 && (
              <p className="text-sm text-slate-500">FAQs load after seeding the database.</p>
            )}
          </div>
          <AskAI />
        </div>
      </section>

      {/* Blog */}
      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="mb-6 text-2xl font-semibold">From the workshop</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {posts.map((p) => (
              <Card key={p.id}>
                <CardBody>
                  <CardTitle>{p.title}</CardTitle>
                  <p className="mt-2 text-sm text-slate-600">{p.excerpt}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
