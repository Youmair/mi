"use client";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface Match {
  id: string;
  question: string;
  answer: string;
  score: number;
}

export function AskAI() {
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [matches, setMatches] = useState<Match[]>([]);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!q.trim()) return;
    setLoading(true);
    setSummary(null);
    try {
      const res = await fetch("/api/ai/faq", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const data = await res.json();
      setSummary(data.summary ?? null);
      setMatches(data.matches ?? []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border bg-white p-5">
      <h3 className="mb-1 text-lg font-semibold">Ask our FAQ assistant</h3>
      <p className="mb-3 text-sm text-slate-600">
        Type a question; we&rsquo;ll pull answers from our help library with citations.
      </p>
      <form onSubmit={ask} className="flex gap-2">
        <Input
          aria-label="Ask a question"
          placeholder="e.g. can I order a single patch?"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Thinking…" : "Ask"}
        </Button>
      </form>
      {summary && <p className="mt-4 rounded-md bg-brand-50 p-3 text-sm">{summary}</p>}
      {matches.length > 0 && (
        <ul className="mt-4 space-y-3 text-sm">
          {matches.map((m) => (
            <li key={m.id} className="border-l-4 border-brand-500 pl-3">
              <div className="font-medium">{m.question}</div>
              <div className="text-slate-600">{m.answer}</div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
