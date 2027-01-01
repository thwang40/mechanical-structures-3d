// Writes scripts/vocab-audio.json and prints vocab coverage per mechanism.
import { MECHS, CATEGORIES } from "../src/i18n.js";
import "../src/i18n2.js"; import "../src/i18n3.js"; import "../src/i18n4.js"; import "../src/i18n5.js"; import "../src/i18n6.js"; import "../src/i18n7.js"; import "../src/i18n8.js"; import "../src/i18n9.js"; import "../src/i18n10.js"; import "../src/i18n11.js"; import "../src/i18n12.js"; import "../src/i18n13.js"; import "../src/i18n14.js"; import "../src/i18n15.js"; import "../src/i18n16.js"; import "../src/i18n17.js"; import "../src/i18n18.js"; import "../src/i18n19.js"; import "../src/i18n20.js"; import "../src/i18n21.js"; import "../src/i18n22.js"; import "../src/i18n23.js"; import "../src/i18n24.js"; import "../src/i18n25.js"; import "../src/i18n26.js"; import "../src/i18n27.js"; import "../src/i18n28.js"; import "../src/i18n29.js"; import "../src/i18n30.js"; import "../src/i18n31.js"; import "../src/i18n32.js"; import "../src/i18n33.js"; import "../src/i18n34.js"; import "../src/i18n35.js"; import "../src/i18n36.js"; import "../src/i18n37.js"; import "../src/i18n38.js"; import "../src/i18n39.js"; import "../src/i18n40.js";
import { VOCAB, slug } from "../src/vocab.js";
import { vocabForCard } from "../src/vocabmatch.js";
import { writeFileSync } from "node:fs";
const items = [];
for (const v of VOCAB) {
  items.push({ file: slug(v.word) + "-word.mp3", text: v.word, voice: "en-US-AriaNeural" });
  items.push({ file: slug(v.word) + "-ex1.mp3", text: v.ex[0][0], voice: "en-US-AriaNeural" });
  items.push({ file: slug(v.word) + "-ex2.mp3", text: v.ex[1][0], voice: "en-US-GuyNeural" });
}
writeFileSync(new URL("./vocab-audio.json", import.meta.url), JSON.stringify(items, null, 1));
const used = new Set(), low = []; const dup = VOCAB.map((v) => slug(v.word)).filter((s, i, a) => a.indexOf(s) !== i);
for (const id of CATEGORIES.flatMap((c) => c.mechanisms)) { const ws = vocabForCard(id, MECHS[id], null); ws.forEach((x) => used.add(x.v.word)); if (ws.length < 3) low.push(id + ":" + ws.length); }
console.log("words", VOCAB.length, "audio items", items.length, "dups", dup.join(","));
console.log("mechs <3:", low.join(" ") || "none");
console.log("words never shown on a mechanism card:", VOCAB.filter((v) => !used.has(v.word)).map((v) => v.word).join(", "));
