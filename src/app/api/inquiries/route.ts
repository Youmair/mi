import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { priceQuote } from "@/lib/pricing/engine";
import { QuoteSpecSchema } from "@/lib/pricing/types";
import { sendEmail } from "@/lib/email";

const BodySchema = z.object({
  name: z.string().optional(),
  email: z.string().email(),
  phone: z.string().optional(),
  spec: QuoteSpecSchema,
});

export async function POST(req: Request) {
  const json = await req.json().catch(() => null);
  const parsed = BodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { name, email, phone, spec } = parsed.data;
  const pricing = priceQuote(spec);

  const inquiry = await prisma.inquiry.create({
    data: {
      customerName: name,
      email,
      phone,
      type: spec.type,
      spec: spec as unknown as object,
      fileUrls: spec.artworkUrls,
      pricing: pricing as unknown as object,
    },
  });

  await sendEmail({
    to: email,
    subject: `PatchForge quote #${inquiry.id.slice(0, 8)}`,
    body: `Thanks for the inquiry! Estimated total: $${pricing.total.toFixed(2)} (qty ${spec.quantity}).`,
  });

  return NextResponse.json({ id: inquiry.id, pricing });
}
