/**
 * Tiny keyword/BM25-lite retrieval over seeded FAQs.
 * Deliberately dependency-free so it runs in dev without an embedding store.
 */
const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "been", "being",
  "and", "or", "but", "if", "then", "in", "on", "at", "of", "for", "with",
  "to", "from", "i", "you", "your", "we", "our", "do", "does", "did",
  "can", "could", "should", "would", "how", "what", "when", "where", "why",
  "which", "this", "that", "it", "my", "me",
]);

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t && !STOPWORDS.has(t));
}

export interface FAQDoc {
  id: string;
  question: string;
  answer: string;
  tags: string[];
}

export function scoreFaqs(query: string, docs: FAQDoc[]): Array<FAQDoc & { score: number }> {
  const q = tokenize(query);
  if (q.length === 0) return [];

  // simple df
  const df: Record<string, number> = {};
  for (const d of docs) {
    const terms = new Set(tokenize(`${d.question} ${d.answer} ${d.tags.join(" ")}`));
    for (const t of terms) df[t] = (df[t] ?? 0) + 1;
  }
  const N = docs.length;

  const scored = docs.map((d) => {
    const text = `${d.question} ${d.question} ${d.answer} ${d.tags.join(" ")}`;
    const tokens = tokenize(text);
    const tf: Record<string, number> = {};
    for (const t of tokens) tf[t] = (tf[t] ?? 0) + 1;
    let score = 0;
    for (const term of q) {
      if (!tf[term]) continue;
      const idf = Math.log(1 + (N - (df[term] ?? 0) + 0.5) / ((df[term] ?? 0) + 0.5));
      score += tf[term] * idf;
    }
    return { ...d, score };
  });

  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
}

export async function summariseMatches(
  query: string,
  matches: Array<FAQDoc & { score: number }>,
): Promise<string | null> {
  if (!process.env.LLM_API_KEY) return null;
  // Stub: with an LLM key present we'd call the provider and summarise.
  // Return a deterministic stitched summary for demo purposes.
  const top = matches.slice(0, 3).map((m) => `• ${m.answer}`).join("\n");
  return `Here's what I found for "${query}":\n${top}`;
}
