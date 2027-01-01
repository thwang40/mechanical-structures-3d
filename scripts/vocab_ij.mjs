import { MECHS, CATEGORIES } from "../src/i18n.js";
import "../src/i18n2.js"; import "../src/i18n3.js"; import "../src/i18n4.js"; import "../src/i18n5.js"; import "../src/i18n6.js"; import "../src/i18n7.js"; import "../src/i18n8.js"; import "../src/i18n9.js"; import "../src/i18n10.js"; import "../src/i18n11.js"; import "../src/i18n12.js"; import "../src/i18n13.js"; import "../src/i18n14.js"; import "../src/i18n15.js"; import "../src/i18n16.js"; import "../src/i18n17.js"; import "../src/i18n18.js"; import "../src/i18n19.js"; import "../src/i18n20.js"; import "../src/i18n21.js"; import "../src/i18n22.js"; import "../src/i18n23.js"; import "../src/i18n24.js"; import "../src/i18n25.js"; import "../src/i18n26.js"; import "../src/i18n27.js"; import "../src/i18n28.js"; import "../src/i18n29.js"; import "../src/i18n30.js"; import "../src/i18n31.js"; import "../src/i18n32.js"; import "../src/i18n33.js"; import "../src/i18n34.js"; import "../src/i18n35.js"; import "../src/i18n36.js"; import "../src/i18n37.js"; import "../src/i18n38.js"; import "../src/i18n39.js"; import "../src/i18n40.js";
import { POOLS, vocabForCardIJ } from "../src/vocab_ij.js";
import { writeFileSync } from "node:fs";
const VO = { id: ["id-ID-GadisNeural", "id-ID-ArdiNeural"], ja: ["ja-JP-NanamiNeural", "ja-JP-KeitaNeural"] };
const items = [];
for (const set of ["id", "ja"]) for (const v of POOLS[set]) {
  items.push({ dir: "vocab-" + set, file: v.slug + "-word.mp3", text: set === "ja" ? v.read : v.word, voice: VO[set][0] });
  items.push({ dir: "vocab-" + set, file: v.slug + "-ex1.mp3", text: v.ex[0].t, voice: VO[set][0] });
  items.push({ dir: "vocab-" + set, file: v.slug + "-ex2.mp3", text: v.ex[1].t, voice: VO[set][1] });
}
writeFileSync(new URL("./vocab-ij-audio.json", import.meta.url), JSON.stringify(items, null, 1));
const ids = CATEGORIES.flatMap((c) => c.mechanisms);
for (const set of ["id", "ja"]) {
  const used = new Set(), hist = {}; const bad = [];
  for (const id of ids) { const ws = vocabForCardIJ(set, MECHS[id], null); ws.forEach((v) => used.add(v.word)); hist[ws.length] = (hist[ws.length] || 0) + 1; if (ws.length < 4) bad.push(id); for (const pid of Object.keys(MECHS[id].parts)) { const p = vocabForCardIJ(set, MECHS[id], pid); if (p.length < 4) bad.push(id + "/" + pid); } }
  console.log(set, "words", POOLS[set].length, "hist", JSON.stringify(hist), "bad", bad.length, bad.slice(0, 5).join(","), "unused on overviews", POOLS[set].length - used.size);
  console.log("  sample", set, ["lock", "xrayMachine", "bloodGlucoseMeter"].map((id) => id + ":" + vocabForCardIJ(set, MECHS[id], null).map((v) => v.word).join("/")).join("  "));
}
console.log("items", items.length);
