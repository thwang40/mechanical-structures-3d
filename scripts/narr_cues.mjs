// v10: builds src/narr_cues.json — segment start times for every mechanism & part narration MP3,
// by detecting the real pauses in each file (ffmpeg silencedetect) and matching them to sentence boundaries (same algorithm as 人體結構 v8).
import { MECHS, CATEGORIES } from "../src/i18n.js";
import "../src/i18n2.js"; import "../src/i18n3.js"; import "../src/i18n4.js"; import "../src/i18n5.js"; import "../src/i18n6.js"; import "../src/i18n7.js"; import "../src/i18n8.js"; import "../src/i18n9.js"; import "../src/i18n10.js"; import "../src/i18n11.js"; import "../src/i18n12.js"; import "../src/i18n13.js"; import "../src/i18n14.js"; import "../src/i18n15.js"; import "../src/i18n16.js"; import "../src/i18n17.js"; import "../src/i18n18.js"; import "../src/i18n19.js"; import "../src/i18n20.js"; import "../src/i18n21.js"; import "../src/i18n22.js"; import "../src/i18n23.js"; import "../src/i18n24.js"; import "../src/i18n25.js"; import "../src/i18n26.js"; import "../src/i18n27.js"; import "../src/i18n28.js"; import "../src/i18n29.js"; import "../src/i18n30.js"; import "../src/i18n31.js"; import "../src/i18n32.js"; import "../src/i18n33.js"; import "../src/i18n34.js"; import "../src/i18n35.js"; import "../src/i18n36.js"; import "../src/i18n37.js"; import "../src/i18n38.js"; import "../src/i18n39.js"; import "../src/i18n40.js";
import { narrSlots, flatSegments, segWeight } from "../src/narrseg.js";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const ROOT = new URL("../", import.meta.url).pathname;
const det = (file) => new Promise((res) => { const p = spawn("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", "silencedetect=noise=-38dB:d=0.12", "-f", "null", "-"]); let e = ""; p.stderr.on("data", (d) => (e += d)); p.on("close", () => res(e)); });
function parse(r) {
  const sil = []; let st = null, dur = 0;
  for (const line of r.split("\n")) {
    let m = line.match(/silence_start: ([\d.]+)/); if (m) st = +m[1];
    m = line.match(/silence_end: ([\d.]+)/); if (m && st !== null) { sil.push([st, +m[1]]); st = null; }
    m = line.match(/Duration: (\d+):(\d+):([\d.]+)/); if (m) dur = +m[1] * 3600 + +m[2] * 60 + +m[3];
  }
  if (st !== null) sil.push([st, dur]);
  return { sil, dur };
}
function cuesFor(segs, l, sil, dur, stats) {
  const n = segs.length;
  const s0 = sil.length && sil[0][0] < 0.05 ? sil[0][1] : 0;
  const last = sil.length && sil[sil.length - 1][1] >= dur - 0.05 ? sil[sil.length - 1][0] : dur;
  const inner = sil.filter(([a, b]) => a > s0 + 0.05 && b < last - 0.05);
  const w = segs.map((s) => segWeight(s, l)), W = w.reduce((a, b) => a + b, 0);
  const est = []; let acc = 0; for (let i = 0; i < n - 1; i++) { acc += w[i]; est.push(s0 + (last - s0) * (acc / W)); }
  const m = inner.length, k = n - 1, span = last - s0, INF = 1e18;
  const cost = (i, j) => { const [a, b] = inner[j], mid = (a + b) / 2, d = (mid - est[i]) / span; return d * d * 40 - Math.min(b - a, 0.8) * 0.9; };
  let starts;
  if (k === 0) starts = [s0];
  else if (m >= k) {
    const D = Array.from({ length: k + 1 }, () => new Float64Array(m + 1).fill(INF)), P = Array.from({ length: k + 1 }, () => new Int32Array(m + 1).fill(-1));
    for (let j = 0; j <= m; j++) D[0][j] = 0;
    for (let i = 1; i <= k; i++) for (let j = i; j <= m; j++) {
      const skip = D[i][j - 1], take = D[i - 1][j - 1] + cost(i - 1, j - 1);
      if (take <= skip) { D[i][j] = take; P[i][j] = j - 1; } else { D[i][j] = skip; P[i][j] = P[i][j - 1]; }
    }
    const pick = []; let j = m; for (let i = k; i >= 1; i--) { const pj = P[i][j]; pick.unshift(pj); j = pj; }
    starts = [s0, ...pick.map((pj) => Math.max(inner[pj][0], inner[pj][1] - 0.08))];
    stats.matched += k;
  } else { starts = [s0, ...est]; stats.err++; }
  return [+dur.toFixed(2), ...starts.map((x) => +x.toFixed(2))];
}
const jobs = [];
for (const l of ["en", "zh-TW", "id", "ja", "fr"]) for (const id of CATEGORIES.flatMap((c) => c.mechanisms)) {
  const m = MECHS[id]; jobs.push([l, "mech_" + id, m, null]);
  for (const pid of Object.keys(m.parts)) jobs.push([l, "part_" + id + "_" + pid, m, pid]);
}
// v17: NC_KEYS="en/mech_x,fr/mech_y" refreshes only those clips and keeps every other cue as it is
const ONLY = process.env.NC_KEYS ? new Set(process.env.NC_KEYS.split(",")) : null;
if (ONLY) jobs.splice(0, jobs.length, ...jobs.filter(([l, key]) => ONLY.has(l + "/" + key)));
const cues = ONLY ? JSON.parse((await import("node:fs")).readFileSync(ROOT + "src/narr_cues.json", "utf8")) : {}, stats = { files: 0, segs: 0, matched: 0, err: 0 }; let next = 0;
async function worker() { while (next < jobs.length) { const [l, key, m, pid] = jobs[next++]; const segs = flatSegments(narrSlots(m, pid, l)); const { sil, dur } = parse(await det(ROOT + "public/audio/" + l + "/" + key + ".mp3")); if (!dur) { stats.missing = (stats.missing || 0) + 1; continue; } cues[l + "/" + key] = cuesFor(segs, l, sil, dur, stats); stats.files++; stats.segs += segs.length; } }
await Promise.all(Array.from({ length: 8 }, worker));
const sorted = Object.fromEntries(Object.keys(cues).sort().map((k) => [k, cues[k]]));
writeFileSync(ROOT + "src/narr_cues.json", JSON.stringify(sorted));
console.log(JSON.stringify(stats), "jobs", jobs.length);
