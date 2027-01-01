// Dumps every text the app reads aloud, per language, to scripts/tts-manifest.json
import { writeFileSync } from "node:fs";
import { MECHS, CATEGORIES } from "../src/i18n.js";
import "../src/i18n2.js"; import "../src/i18n3.js"; import "../src/i18n4.js"; import "../src/i18n5.js"; import "../src/i18n6.js"; import "../src/i18n7.js"; import "../src/i18n8.js"; import "../src/i18n9.js"; import "../src/i18n10.js"; import "../src/i18n11.js"; import "../src/i18n12.js"; import "../src/i18n13.js"; import "../src/i18n14.js"; import "../src/i18n15.js"; import "../src/i18n16.js"; import "../src/i18n17.js"; import "../src/i18n18.js"; import "../src/i18n19.js"; import "../src/i18n20.js"; import "../src/i18n21.js"; import "../src/i18n22.js"; import "../src/i18n23.js"; import "../src/i18n24.js"; import "../src/i18n25.js"; import "../src/i18n26.js"; import "../src/i18n27.js"; import "../src/i18n28.js"; import "../src/i18n29.js";
import "../src/i18n30.js"; import "../src/i18n31.js"; import "../src/i18n32.js"; import "../src/i18n33.js"; import "../src/i18n34.js"; import "../src/i18n35.js"; import "../src/i18n36.js"; import "../src/i18n37.js"; import "../src/i18n38.js"; import "../src/i18n39.js"; import "../src/i18n40.js";
import { mechText, partText, stepText } from "../src/speechText.js";
const LANGS = ["en", "zh-TW", "id", "ja", "fr"];
const out = {}; let n = 0;
const ids = CATEGORIES.flatMap((c) => c.mechanisms);
for (const lang of LANGS) {
  const o = (out[lang] = {});
  for (const id of ids) {
    const m = MECHS[id];
    o["mech_" + id] = mechText(m, lang);
    for (const pid of Object.keys(m.parts)) o["part_" + id + "_" + pid] = partText(m.parts[pid], lang);
    (m.steps || []).forEach((s, i) => (o["step_" + id + "_" + i] = stepText(s, lang)));
    n += Object.keys(o).length;
  }
}
writeFileSync(new URL("./tts-manifest.json", import.meta.url), JSON.stringify(out, null, 1));
console.log("mechs", ids.length, "clips per lang", Object.keys(out.en).length, "total", LANGS.length * Object.keys(out.en).length);
