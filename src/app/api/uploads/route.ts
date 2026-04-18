import { NextResponse } from "next/server";
import { getStorage } from "@/lib/storage";

const MAX = 80 * 1024 * 1024;

export async function POST(req: Request) {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (file.size > MAX) {
    return NextResponse.json({ error: "File too large (max 80MB)" }, { status: 413 });
  }
  const buf = Buffer.from(await file.arrayBuffer());
  const { url } = await getStorage().put(buf, file.name || "upload", file.type || "application/octet-stream");
  return NextResponse.json({ url });
}

export const runtime = "nodejs";
