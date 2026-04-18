import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { scoreFaqs, summariseMatches } from "@/lib/ai/faq";

const BodySchema = z.object({ query: z.string().min(2).max(500) });

export async function POST(req: Request) {
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const faqs = await prisma.fAQ.findMany();
  const matches = scoreFaqs(parsed.data.query, faqs).slice(0, 4);
  const summary = await summariseMatches(parsed.data.query, matches);
  return NextResponse.json({
    summary,
    matches: matches.map((m) => ({
      id: m.id,
      question: m.question,
      answer: m.answer,
      score: Number(m.score.toFixed(3)),
    })),
  });
}
