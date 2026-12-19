// A small BM25 search: the same ranking idea used by many retrieval systems before (and alongside) embeddings.
// It runs in the browser over the site's own text, and every result keeps the section it came from.

export type Passage = { id: string; section: string; text: string };
export type Hit = Passage & { score: number };

const STOP = new Set(
  "a an and are as at be by for from has have he his i in is it its of on or that the this to was were will with what which who how did does do you your my me tony about built build done made make any ever".split(" "),
);

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9%.+]+/g, " ")
    .split(" ")
    .map((t) => t.replace(/^\.+|\.+$/g, ""))
    .filter((t) => t && !STOP.has(t))
    .map((t) => (t.length > 4 && t.endsWith("s") && !t.endsWith("ss") ? t.slice(0, -1) : t));
}

export class Bm25 {
  private docs: { p: Passage; tf: Map<string, number>; len: number }[] = [];
  private df = new Map<string, number>();
  private avg = 0;
  private k1: number;
  private b: number;

  constructor(passages: Passage[], k1 = 1.4, b = 0.75) {
    this.k1 = k1;
    this.b = b;
    for (const p of passages) {
      const toks = tokenize(`${p.section} ${p.text}`);
      const tf = new Map<string, number>();
      for (const t of toks) tf.set(t, (tf.get(t) ?? 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      this.docs.push({ p, tf, len: toks.length });
    }
    this.avg = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(1, this.docs.length);
  }

  search(query: string, limit = 3): Hit[] {
    const q = [...new Set(tokenize(query))];
    const n = this.docs.length;
    const hits: Hit[] = [];
    for (const d of this.docs) {
      let score = 0;
      for (const t of q) {
        const f = d.tf.get(t);
        if (!f) continue;
        const df = this.df.get(t) ?? 0;
        const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
        score += (idf * f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * d.len) / this.avg));
      }
      if (score > 0) hits.push({ ...d.p, score });
    }
    return hits.sort((a, b) => b.score - a.score).slice(0, limit);
  }
}
