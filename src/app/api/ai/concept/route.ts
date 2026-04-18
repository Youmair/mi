import { NextResponse } from "next/server";
import { z } from "zod";
import { getImageProvider } from "@/lib/ai/concept";

const BodySchema = z.object({ prompt: z.string().min(2).max(500) });

export async function POST(req: Request) {
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const out = await getImageProvider().generate(parsed.data.prompt);
  return NextResponse.json(out);
}
