import { PrismaClient } from "@prisma/client";
import { PATCH_TYPES } from "../src/lib/patchTypes";
import { DEFAULT_PRICING_CONFIG } from "../src/lib/pricing/config";

const prisma = new PrismaClient();

const REVIEWS = [
  { name: "Marta L.", rating: 5, text: "Proof was back the next morning. Colours were spot-on." },
  { name: "Dan K.", rating: 5, text: "Reordered twice — the merrow edge holds up to tough laundering." },
  { name: "Priya S.", rating: 4, text: "Great small-run pricing for our charity event." },
  { name: "Oskar H.", rating: 5, text: "The 3D embroidery on our caps looks sharper than I expected." },
  { name: "Nia R.", rating: 5, text: "Support team walked me through the artwork fixes in one call." },
  { name: "Rob T.", rating: 4, text: "Solid PVC patches for our dog training club. Would order again." },
  { name: "Jules A.", rating: 5, text: "Ordered 40 velcro-backed name patches — zero QC issues." },
  { name: "Harper W.", rating: 5, text: "Printed photo patch turned out exactly like the mockup." },
  { name: "Mika Z.", rating: 4, text: "Fast turnaround was worth the rush charge." },
  { name: "Leo B.", rating: 5, text: "The chenille letters on our bomber jackets look fantastic." },
  { name: "Chloe F.", rating: 5, text: "Clean laser-cut border, exactly the shape we uploaded." },
  { name: "Yusuf E.", rating: 4, text: "Reasonable minimums and flexible backing options." },
];

const FAQS = [
  { q: "Is there a minimum order quantity?", a: "No — we quote from a single patch upward, though per-unit pricing improves at higher volumes.", tags: ["ordering"] },
  { q: "How long does production take?", a: "Standard turnaround begins after proof approval and is typically 10–14 business days. Rush options are available at checkout.", tags: ["turnaround"] },
  { q: "What file types work best for artwork?", a: "Vector (SVG/AI/PDF) is ideal. High-resolution PNG/JPG is accepted. Our artwork team will clean up whatever you send.", tags: ["artwork"] },
  { q: "Do I pay before or after proof approval?", a: "Full payment is collected after you approve the digital proof; production only begins after approval.", tags: ["payment"] },
  { q: "What backing options are available?", a: "Sew-on, iron-on, adhesive, plastic, velcro hook, velcro loop, double velcro, and safety pin.", tags: ["backing"] },
  { q: "What’s the difference between merrow and laser-cut borders?", a: "Merrow is a thick overlock stitch on simple shapes. Laser-cut gives a clean edge on custom outlines.", tags: ["border"] },
  { q: "Can you match a specific Pantone colour?", a: "Yes — send a PMS number and we’ll match within thread-availability tolerances.", tags: ["colour"] },
  { q: "What’s the maximum patch size?", a: "We quote up to 12 inches on the longest side; larger sizes are possible on request.", tags: ["size"] },
  { q: "Are the patches washable?", a: "Embroidered, woven and PVC patches are machine-washable. Follow the garment care instructions.", tags: ["care"] },
  { q: "Can I order blanks to decorate in-house?", a: "Yes — we stock blank twill in multiple shapes and sizes.", tags: ["blank"] },
  { q: "Do you do rush orders?", a: "Fast turnaround is available on most patch types for an expedited fee (no discount applied).", tags: ["turnaround"] },
  { q: "Do you ship internationally?", a: "Yes, we ship worldwide. Rates are calculated at checkout.", tags: ["shipping"] },
  { q: "How are setup fees calculated?", a: "Setup fees cover digitisation or mould creation and scale with shape complexity and whether a mould is required.", tags: ["pricing"] },
  { q: "Is my artwork kept confidential?", a: "Yes. We never reuse customer artwork without explicit permission.", tags: ["privacy"] },
  { q: "What thread count corresponds to a colour?", a: "Each distinct thread colour in your artwork counts as one colour for pricing.", tags: ["colour"] },
  { q: "Can I order a single prototype?", a: "Yes. Small-run setup applies, but we’ll happily make one.", tags: ["ordering"] },
  { q: "Do you guarantee colour accuracy on PVC?", a: "PVC colours are matched to a Pantone swatch with ±1 shade tolerance.", tags: ["pvc"] },
  { q: "What happens if I’m not happy with my patches?", a: "We remake defects at our cost and work with you on fit-for-purpose concerns.", tags: ["guarantee"] },
  { q: "Can I add a button loop?", a: "Yes — add it in step 8 of the quote wizard; it’s a small per-unit add-on.", tags: ["addon"] },
  { q: "Do you sponsor charity runs or events?", a: "We offer event discounts — send us a message with your details.", tags: ["support"] },
];

const POSTS = [
  { slug: "choose-the-right-backing", title: "How to choose the right patch backing", excerpt: "A quick guide to picking backings based on garment, use case and durability." },
  { slug: "artwork-prep-essentials", title: "Artwork prep essentials for crisp patches", excerpt: "Vector basics, stroke handling, and the two fixes we make most often." },
  { slug: "embroidered-vs-woven", title: "Embroidered vs woven: which is right for you?", excerpt: "When you need fine detail and when you want that dimensional stitch feel." },
  { slug: "small-batch-runs", title: "Small-batch runs: our tips for teams under 50 patches", excerpt: "Getting the best unit price on a small order without compromising quality." },
  { slug: "morale-patch-trends-2026", title: "Morale patch trends we’re seeing in 2026", excerpt: "Matte PVC, subdued palettes, and the rise of modular velcro sets." },
  { slug: "care-and-cleaning", title: "Care and cleaning for a decade-long patch life", excerpt: "Simple laundering rules that keep stitches bright and edges crisp." },
];

async function main() {
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.inquiry.deleteMany({});
  await prisma.quoteDraft.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.fAQ.deleteMany({});
  await prisma.blogPost.deleteMany({});
  await prisma.patchType.deleteMany({});
  await prisma.quoteConfig.deleteMany({});

  for (const t of PATCH_TYPES) {
    await prisma.patchType.create({ data: t });
  }

  await prisma.quoteConfig.create({
    data: {
      version: 1,
      active: true,
      json: DEFAULT_PRICING_CONFIG as unknown as object,
      notes: "Initial seeded pricing configuration",
    },
  });

  for (const r of REVIEWS) await prisma.review.create({ data: r });
  for (const f of FAQS) await prisma.fAQ.create({ data: { question: f.q, answer: f.a, tags: f.tags } });
  for (const p of POSTS)
    await prisma.blogPost.create({
      data: {
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: `${p.excerpt}\n\n(placeholder body — replace in /admin)`,
      },
    });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
