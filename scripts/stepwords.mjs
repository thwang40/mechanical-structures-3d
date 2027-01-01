// Lists step-caption words: not in VOCAB (candidates) and in VOCAB but missing from the mechanism card.
import { MECHS, CATEGORIES } from "../src/i18n.js";
import "../src/i18n2.js"; import "../src/i18n3.js"; import "../src/i18n4.js"; import "../src/i18n5.js"; import "../src/i18n6.js"; import "../src/i18n7.js"; import "../src/i18n8.js"; import "../src/i18n9.js"; import "../src/i18n10.js"; import "../src/i18n11.js"; import "../src/i18n12.js"; import "../src/i18n13.js"; import "../src/i18n14.js"; import "../src/i18n15.js"; import "../src/i18n16.js"; import "../src/i18n17.js"; import "../src/i18n18.js"; import "../src/i18n19.js"; import "../src/i18n20.js"; import "../src/i18n21.js"; import "../src/i18n22.js"; import "../src/i18n23.js"; import "../src/i18n24.js"; import "../src/i18n25.js"; import "../src/i18n26.js"; import "../src/i18n27.js"; import "../src/i18n28.js"; import "../src/i18n29.js"; import "../src/i18n30.js"; import "../src/i18n31.js"; import "../src/i18n32.js"; import "../src/i18n33.js"; import "../src/i18n34.js"; import "../src/i18n35.js"; import "../src/i18n36.js"; import "../src/i18n37.js"; import "../src/i18n38.js"; import "../src/i18n39.js"; import "../src/i18n40.js";
import { VOCAB } from "../src/vocab.js";
import { vocabForCard } from "../src/vocabmatch.js";
const re = VOCAB.map((v) => [v, new RegExp("\\b(" + v.match + ")\\b", "i")]);
const words = new Map(); let n = 0; const miss = [];
for (const id of CATEGORIES.flatMap((c) => c.mechanisms)) { const m = MECHS[id]; const card = vocabForCard(id, m, null).map((x) => x.v.word);
  const st = (m.steps || []).map((s) => s.title.en + ". " + s.text.en).join(" "); n += (m.steps || []).length;
  for (const [v, r] of re) if (r.test(st) && !card.includes(v.word)) miss.push(id + ":" + v.word);
  for (const w of st.toLowerCase().match(/[a-z][a-z-]+/g) || []) { if (re.some(([, r]) => r.test(w))) continue; if (!words.has(w)) words.set(w, new Set()); words.get(w).add(id); } }
console.log("steps", n, "vocab", VOCAB.length);
console.log("IN-VOCAB-MISSING:", miss.join(" "));
console.log([...words.keys()].filter((w) => w.length >= 6).sort().join(" "));
