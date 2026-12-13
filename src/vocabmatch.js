// Which words a card shows: literal matches in its English text first, then words from the mechanism's parts (so every mechanism has ≥ 3).
import { VOCAB } from "./vocab.js";
export const vocabRegex = (v) => new RegExp("\\b(" + v.match + ")\\b", "i");
export function cardEnglish(m, partId) {
  if (partId) { const p = m.parts[partId]; return [p.name.en, p.fn.en, ...p.facts.map((f) => f.en), m.summary.en].join(" \n "); }
  return [m.name.en, m.summary.en, ...m.facts.map((f) => f.en)].join(" \n ");
}
const partsEnglish = (m) => Object.values(m.parts).map((p) => [p.name.en, p.fn.en, ...p.facts.map((f) => f.en)].join(" ")).join(" \n ");
export const VOCAB_MIN = 4, VOCAB_MAX = 7, VOCAB_STEP_MAX = 14;
// v14: Step-by-step captions also feed the mechanism overview card
export const stepsEnglish = (m) => (m.steps || []).map((s) => s.title.en + " \n " + s.text.en).join(" \n ");
export function vocabForCard(id, m, partId) {
  const txt = cardEnglish(m, partId), tag = "mech:" + id;
  const cnt = (v) => (txt.match(new RegExp("\\b(" + v.match + ")\\b", "gi")) || []).length;
  const lit = VOCAB.map((v) => [v, cnt(v) + (v.topics.includes(tag) ? 0.5 : 0)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1] || b[0].word.length - a[0].word.length).map(([v]) => ({ v, literal: true }));
  if (lit.length < VOCAB_MIN) { const pt = partsEnglish(m); for (const v of VOCAB) { if (lit.length >= VOCAB_MIN + 1) break; if (!lit.some((x) => x.v === v) && vocabRegex(v).test(pt)) lit.push({ v, literal: false }); } }
  const base = lit.slice(0, VOCAB_MAX);
  if (partId) return base;
  const st = stepsEnglish(m), sc = (v) => (st.match(new RegExp("\\b(" + v.match + ")\\b", "gi")) || []).length;
  const extra = VOCAB.filter((v) => !base.some((x) => x.v === v)).map((v) => [v, sc(v)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1] || b[0].word.length - a[0].word.length).map(([v]) => ({ v, literal: true, step: true }));
  return [...base.filter((x) => x.literal), ...extra, ...base.filter((x) => !x.literal)].slice(0, VOCAB_STEP_MAX);
}
