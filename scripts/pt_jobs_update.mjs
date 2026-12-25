// v17: refresh only xrayMachine & ultrasoundMachine entries in scripts/pt-id-jobs.json (keeps every other job and its voice untouched)
import { readFileSync, writeFileSync } from "node:fs";
import { MECHS } from "../src/i18n.js";
for (let i = 2; i <= 36; i++) await import("../src/i18n" + i + ".js");
const { narrSlots, flatSegments, splitSentences } = await import("../src/narrseg.js");
const { stepText } = await import("../src/speechText.js");
const IDS = (process.env.PT_MECHS || "xrayMachine,ultrasoundMachine").split(",");
const path = new URL("./pt-id-jobs.json", import.meta.url); const jobs = JSON.parse(readFileSync(path));
const only = [];
for (const id of IDS) { const m = MECHS[id];
  const want = [{ out: "id/mech_" + id, segs: flatSegments(narrSlots(m, null, "id")), cue: true }];
  for (const pid of Object.keys(m.parts)) want.push({ out: "id/part_" + id + "_" + pid, segs: flatSegments(narrSlots(m, pid, "id")), cue: true });
  m.steps.forEach((s, i) => want.push({ out: "id/step_" + id + "_" + i, segs: splitSentences(stepText(s, "id"), "id"), cue: false }));
  const idx = jobs.map((j, i) => [j, i]).filter(([j]) => j.out.startsWith("id/mech_" + id) || j.out.startsWith("id/part_" + id + "_") || j.out.startsWith("id/step_" + id + "_"));
  const at = idx.length ? idx[idx.length - 1][1] + 1 : jobs.length; let lastV = idx.length ? idx[idx.length - 1][0].voice : 0;
  const old = Object.fromEntries(idx.map(([j]) => [j.out, j])); const add = [];
  for (const w of want) { const o = old[w.out]; if (o) { if (JSON.stringify(o.segs) !== JSON.stringify(w.segs)) { o.segs = w.segs; only.push(w.out); } } else { lastV = (lastV + 1) % 4; add.push({ ...w, voice: lastV }); only.push(w.out); } }
  jobs.splice(at, 0, ...add); }
writeFileSync(path, JSON.stringify(jobs));
console.log(only.join(","));
