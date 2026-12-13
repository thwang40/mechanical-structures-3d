// v11: Indonesian beginner + JLPT N5 Japanese vocab pools, mapped to every mechanism (4–6 words each).
import { VOCAB_ID_RAW } from "./vocab_id.js";
import { VOCAB_JA_RAW } from "./vocab_ja.js";
const ascii = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const uniq = (arr) => { const seen = {}; for (const v of arr) { let s = v.slug, n = 2; while (seen[s]) s = v.slug + "-" + n++; seen[s] = 1; v.slug = s; } return arr; };
export const VOCAB_ID = uniq(VOCAB_ID_RAW.map(([word, pos, zh, roots, e1, z1, e2, z2]) => ({ set: "id", slug: ascii(word), word, read: "", pos, zh, src: "\\b(?:mem|men|meng|meny|me|di|ber|ter|pem|pen|peng|peny|pe)?(?:" + roots + ")\\w*", ex: [{ t: e1, zh: z1 }, { t: e2, zh: z2 }] })));
export const VOCAB_JA = uniq(VOCAB_JA_RAW.map(([word, read, romaji, pos, zh, m, e1, k1, z1, e2, k2, z2]) => ({ set: "ja", slug: ascii(romaji), word, read, romaji, pos, zh, src: m, ex: [{ t: e1, kana: k1, zh: z1 }, { t: e2, kana: k2, zh: z2 }] })));
export const POOLS = { id: VOCAB_ID, ja: VOCAB_JA };
for (const p of Object.values(POOLS)) for (const v of p) v.re = new RegExp(v.src, v.set === "id" ? "i" : "");
// fallbacks so every mechanism has ≥ 4 everyday words that always make sense for a machine
const FALLBACK = { id: ["pakai", "tekan", "tangan", "aman", "mesin"], ja: ["使う", "便利", "手", "押す", "見る"] };
const own = (m, l, pid) => pid ? [m.parts[pid].name[l], m.parts[pid].fn[l], ...m.parts[pid].facts.map((f) => f[l]), m.summary[l]].join(" ") : [m.name[l], m.summary[l], ...m.facts.map((f) => f[l])].join(" ");
const partsTxt = (m, l) => Object.values(m.parts).map((p) => p.name[l] + " " + p.fn[l]).join(" ");
export const IJ_MIN = 4, IJ_MAX = 6;
export function vocabForCardIJ(set, m, pid) {
  const pool = POOLS[set], t1 = own(m, set, pid), t2 = partsTxt(m, set), out = [];
  // score by how often the word appears in this card's own text, so the most relevant come first
  const GENERIC = /^(上|下|中|外|前|後ろ|本|分|目|人|今|一つ|色|口|手|少し|同じ|dalam|atas|bawah|luar|isi|tempat|besar|kecil|tengah|sisi|ujung)$/;
  const sc = (v, t) => { const n = (t.match(new RegExp(v.src, "g" + (set === "id" ? "i" : ""))) || []).length; return n ? n * (GENERIC.test(v.word) ? 0.4 : 1) * (set === "ja" && v.word.length > 1 ? 1.5 : 1) : 0; };
  const lit = pool.map((v) => [v, sc(v, t1)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
  for (const v of lit) if (out.length < IJ_MAX) out.push(v);
  if (out.length < IJ_MIN) for (const v of pool.map((v) => [v, sc(v, t2)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0])) { if (out.length >= IJ_MIN + 1) break; if (!out.includes(v)) out.push(v); }
  for (const w of FALLBACK[set]) { if (out.length >= IJ_MIN) break; const v = pool.find((x) => x.word === w); if (v && !out.includes(v)) out.push(v); }
  if (!pid) { // v14: words from this mechanism's Step-by-step captions
    const st = (m.steps || []).map((s) => s.title[set] + " " + s.text[set]).join(" ");
    for (const v of pool.map((v) => [v, sc(v, st)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0])) { if (out.length >= IJ_MAX + 3) break; if (!out.includes(v)) out.push(v); }
  }
  return out;
}
// one combined regex for inline highlighting (longest sources first so 押し / 押す etc. never nest)
export function ijRegex(list) { if (!list.length) return null; return new RegExp(list.map((v) => "(" + v.src + ")").join("|"), list[0].set === "id" ? "gi" : "g"); }
