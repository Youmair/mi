"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";

export default function AIConceptPage() {
  const [prompt, setPrompt] = useState("");
  const [svg, setSvg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function generate() {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/concept", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      setSvg(data.svg || null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-semibold">AI Concept Generator</h1>
      <p className="mb-6 text-sm text-slate-600">
        Describe your patch idea. In dev we generate a deterministic placeholder from the prompt
        hash; with IMAGE_API_KEY set we call the provider adapter.
      </p>
      <Textarea
        rows={5}
        placeholder="e.g. vintage mountaineering badge with pine trees and a compass"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />
      <div className="mt-3 flex gap-2">
        <Button onClick={generate} disabled={loading}>
          {loading ? "Generating…" : "Generate concept"}
        </Button>
        <Link
          href="/quote/embroidered"
          className="rounded-md border px-4 py-2 text-sm font-semibold"
        >
          Use in quote wizard
        </Link>
      </div>
      {svg && (
        <div
          className="mt-6 rounded-xl border bg-white p-6"
          dangerouslySetInnerHTML={{ __html: svg }}
          aria-label="Generated placeholder concept"
        />
      )}
    </div>
  );
}
