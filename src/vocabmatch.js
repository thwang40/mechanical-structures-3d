// Which words a card shows: literal matches in its English text first, then words from the mechanism's parts (so every mechanism has ≥ 3).
import { VOCAB } from "./vocab.js";
export const vocabRegex = (v) => new RegExp("\\b(" + v.match + ")\\b", "i");
export function cardEnglish(m, partId) {
  if (partId) { const p = m.parts[partId]; return [p.name.en, p.fn.en, ...p.facts.map((f) => f.en), m.summary.en].join(" \n "); }
  return [m.name.en, m.summary.en, ...m.facts.map((f) => f.en)].join(" \n ");
}
const partsEnglish = (m) => Object.values(m.parts).map((p) => [p.name.en, p.fn.en, ...p.facts.map((f) => f.en)].join(" ")).join(" \n ");
export const VOCAB_MIN = 4, VOCAB_MAX = 8;
export function vocabForCard(id, m, partId) {
  const txt = cardEnglish(m, partId), tag = "mech:" + id;
  const lit = [...VOCAB.filter((v) => v.topics.includes(tag)), ...VOCAB.filter((v) => !v.topics.includes(tag) && vocabRegex(v).test(txt))].map((v) => ({ v, literal: true }));
  if (lit.length < VOCAB_MIN) { const pt = partsEnglish(m); for (const v of VOCAB) { if (lit.length >= VOCAB_MIN + 1) break; if (!lit.some((x) => x.v === v) && vocabRegex(v).test(pt)) lit.push({ v, literal: false }); } }
  return lit.slice(0, VOCAB_MAX);
}
