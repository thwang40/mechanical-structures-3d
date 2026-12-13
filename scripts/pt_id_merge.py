#!/usr/bin/env python3
"""v15: verify the Pocket TTS stage, copy Indonesian MP3s into public/audio and write exact Follow-text cues (src/narr_cues.json)."""
import os, sys, json, re, shutil, subprocess, collections
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
STAGE = sys.argv[1] if len(sys.argv) > 1 else "/workspace/pt-id-stage"
APPLY = "--apply" in sys.argv
jobs = json.load(open(os.path.join(HERE, "pt-id-jobs.json")))
VN = ["pt-id-voice1 (CV 19961910)", "pt-id-voice2 (CV 20954552)", "pt-id-voice3 (CV 20954811)", "pt-id-voice4 (CV 22918082)"]
def probe(j):
    f = os.path.join(STAGE, j["out"] + ".mp3"); m = os.path.join(STAGE, j["out"] + ".json")
    if not (os.path.exists(f) and os.path.exists(m) and os.path.getsize(f) > 1000): return j, None, "missing"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", r); mv = re.search(r"mean_volume: ([-\d.]+)", r); mx = re.search(r"max_volume: ([-\d.]+)", r)
    if not (d and mv): return j, None, "invalid"
    dur = int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]); meta = json.load(open(m))
    L = sum(len(s) for s in j["segs"])
    bad = []
    if float(mv[1]) < -45: bad.append("silent")
    if float(mx[1]) > -0.5: bad.append("hot")
    if dur < 0.6 or dur > L / 6 + 2 + 0.6 * len(j["segs"]) or dur < L / 30: bad.append("dur")
    if any(r_ == 99 for r_ in meta["retries"]): bad.append("seg-out-of-range")
    return j, dict(dur=dur, mean=float(mv[1]), max=float(mx[1]), meta=meta, chars=L), ",".join(bad)
with ThreadPoolExecutor(8) as ex: res = list(ex.map(probe, jobs))
probs = [(j["out"], info and round(info["dur"], 2), b) for j, info, b in res if b]
print("jobs", len(jobs), "problems", len(probs)); [print("  ", *p) for p in probs[:40]]
ok = [x for x in res if not x[2]]
kind = collections.Counter(j["out"].split("/")[0] + ":" + j["out"].split("/")[1].split("_")[0] if j["out"].startswith("id/") else "vocab-id" for j, _, _ in ok)
print("ok", len(ok), dict(kind)); print("voices", dict(collections.Counter(j["voice"] + 1 for j, _, _ in ok)))
means = collections.defaultdict(list)
for j, i, _ in ok: means[j["voice"] + 1].append(i["mean"])
print("mean_volume by voice", {k: round(sum(v) / len(v), 1) for k, v in sorted(means.items())}, "max_volume worst", max(i["max"] for _, i, _ in ok))
print("total audio min", round(sum(i["dur"] for _, i, _ in ok) / 60, 1), "MB", round(sum(os.path.getsize(os.path.join(STAGE, j["out"] + ".mp3")) for j, _, _ in ok) / 1e6, 1))
if APPLY:
    if probs: sys.exit("refusing to apply with problems")
    cues = json.load(open(os.path.join(ROOT, "src", "narr_cues.json")))
    for j, info, _ in res:
        shutil.copyfile(os.path.join(STAGE, j["out"] + ".mp3"), os.path.join(ROOT, "public", "audio", j["out"] + ".mp3"))
        if j["cue"]:
            st = info["meta"]["starts"]
            cues[j["out"]] = [round(info["dur"], 2)] + [round(st[0], 2)] + [round(max(0, s - 0.08), 2) for s in st[1:]]
    json.dump(dict(sorted(cues.items())), open(os.path.join(ROOT, "src", "narr_cues.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    va = json.load(open(os.path.join(HERE, "vocab-ij-audio.json"), encoding="utf-8")); byout = {j["out"]: j for j in jobs}
    for x in va:
        if x["dir"] == "vocab-id": x["voice"] = VN[byout["vocab-id/" + x["file"][:-4]]["voice"]]
    json.dump(va, open(os.path.join(HERE, "vocab-ij-audio.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    print("applied", len(res), "cues", sum(1 for j in jobs if j["cue"]))
