// v15: dumps every Indonesian clip as sentence segments for Pocket TTS (scripts/pt-id-jobs.json)
import { readFileSync, writeFileSync } from "node:fs";
import { MECHS, CATEGORIES } from "../src/i18n.js";
import "../src/i18n2.js"; import "../src/i18n3.js"; import "../src/i18n4.js"; import "../src/i18n5.js"; import "../src/i18n6.js"; import "../src/i18n7.js"; import "../src/i18n8.js"; import "../src/i18n9.js"; import "../src/i18n10.js"; import "../src/i18n11.js"; import "../src/i18n12.js"; import "../src/i18n13.js"; import "../src/i18n14.js"; import "../src/i18n15.js"; import "../src/i18n16.js"; import "../src/i18n17.js"; import "../src/i18n18.js"; import "../src/i18n19.js"; import "../src/i18n20.js"; import "../src/i18n21.js"; import "../src/i18n22.js"; import "../src/i18n23.js"; import "../src/i18n24.js"; import "../src/i18n25.js"; import "../src/i18n26.js"; import "../src/i18n27.js"; import "../src/i18n28.js"; import "../src/i18n29.js"; import "../src/i18n30.js"; import "../src/i18n31.js"; import "../src/i18n32.js"; import "../src/i18n33.js"; import "../src/i18n34.js"; import "../src/i18n35.js"; import "../src/i18n36.js"; import "../src/i18n37.js"; import "../src/i18n38.js"; import "../src/i18n39.js"; import "../src/i18n40.js";
import { narrSlots, flatSegments, splitSentences } from "../src/narrseg.js";
import { stepText } from "../src/speechText.js";
const jobs = []; let v = 0;
for (const id of CATEGORIES.flatMap((c) => c.mechanisms)) {
  const m = MECHS[id];
  jobs.push({ out: "id/mech_" + id, segs: flatSegments(narrSlots(m, null, "id")), cue: true, voice: v++ % 4 });
  for (const pid of Object.keys(m.parts)) jobs.push({ out: "id/part_" + id + "_" + pid, segs: flatSegments(narrSlots(m, pid, "id")), cue: true, voice: v++ % 4 });
  (m.steps || []).forEach((s, i) => jobs.push({ out: "id/step_" + id + "_" + i, segs: splitSentences(stepText(s, "id"), "id"), cue: false, voice: v++ % 4 }));
}
const voc = JSON.parse(readFileSync(new URL("./vocab-ij-audio.json", import.meta.url))).filter((x) => x.dir === "vocab-id");
voc.forEach((x, i) => jobs.push({ out: "vocab-id/" + x.file.replace(/\.mp3$/, ""), segs: [x.text], cue: false, voice: i % 4 }));
writeFileSync(new URL("./pt-id-jobs.json", import.meta.url), JSON.stringify(jobs));
console.log("jobs", jobs.length, "segs", jobs.reduce((a, j) => a + j.segs.length, 0));
