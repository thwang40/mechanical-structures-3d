#!/usr/bin/env python3
"""v15: Indonesian audio via Pocket TTS Indonesian (anak10thn/pocket-tts-indonesian, indonesian_6l.yaml, eos_threshold=-6.0).
Each clip = its sentence segments generated one by one in ONE voice (4 CC0 Common Voice reference voices rotate across clips),
trimmed, joined with fixed pauses (so Follow-text cue times are exact), loudness-normalised and encoded to 48 kbps mono MP3.
usage: pt_id_tts.py <worker k> <workers N> [stage_dir]   (jobs from scripts/pt-id-jobs.json; resumable)"""
import os, sys, json, time, subprocess
import numpy as np, torch
torch.set_num_threads(int(os.environ.get("TORCH_NUM_THREADS", "2")))
from pocket_tts import TTSModel
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from id_norm import norm
VDIR = os.environ.get("PT_VOICES", "/workspace/id-tts-samples/work/voices")
VOICES = ["common_voice_id_19961910", "common_voice_id_20954552", "common_voice_id_20954811", "common_voice_id_22918082"]
K, N = int(sys.argv[1]), int(sys.argv[2])
STAGE = sys.argv[3] if len(sys.argv) > 3 else "/workspace/pt-id-stage"
ONLY = set(os.environ["PT_ONLY"].split(",")) if os.environ.get("PT_ONLY") else None
FORCE = os.environ.get("PT_FORCE") == "1"
LEAD, GAP, TAIL = 0.20, 0.32, 0.30
jobs = json.load(open(os.path.join(HERE, "pt-id-jobs.json")))
mine = [j for i, j in enumerate(jobs) if i % N == K and (ONLY is None or j["out"] in ONLY)]
if os.environ.get("PT_REVERSE") == "1": mine = mine[::-1]  # helper workers: start from the end, claim jobs with .lock files
model = TTSModel.load_model(config="hf://anak10thn/pocket-tts-indonesian/indonesian_6l.yaml@17257664e384561c957b02ac92edd1a24807f0e5", eos_threshold=-6.0)
SR = model.sample_rate
states = [model.get_state_for_audio_prompt(os.path.join(VDIR, v + ".wav")) for v in VOICES]

def trim(a):
    f = int(SR * 0.01); n = len(a) // f
    if n == 0: return a
    rms = np.sqrt((a[: n * f].reshape(n, f) ** 2).mean(1) + 1e-12)
    on = np.where(rms > rms.max() * 0.04)[0]
    if len(on) == 0: return a[:0]
    s = max(0, (on[0] - 3) * f); e = min(len(a), (on[-1] + 5) * f)
    return a[s:e]

def gen(state, text):
    L = max(len(text), 2); lo = max(0.22, L / 32); hi = L / 6.5 + 1.2; exp = L / 14
    best = None
    for att in range(int(os.environ.get("PT_ATTEMPTS", "5"))):
        a = model.generate_audio(state, text)
        a = (a.numpy() if hasattr(a, "numpy") else np.asarray(a)).astype(np.float32).reshape(-1)
        a = trim(a); d = len(a) / SR
        score = abs(np.log(max(d, 0.01) / exp))
        if best is None or score < best[0]: best = (score, a, att)
        if lo <= d <= hi: return a, att
    w = text.split()
    if len(w) >= 5 and os.environ.get("PT_SPLIT") == "1":  # stubborn early-stop: speak the sentence as two halves (same voice), 0.1 s apart
        c = text.find(": "); c = c + 1 if 0 < c < len(text) - 4 else len(" ".join(w[: len(w) // 2]))
        a1, r1 = gen(state, text[:c].strip().rstrip(",:") + ","); a2, r2 = gen(state, text[c:].strip())
        if r1 != 99 and r2 != 99: return np.concatenate([a1, np.zeros(int(SR * 0.1), np.float32), a2]), 50
    return best[1], 99

def active_rms(x):
    f = int(SR * 0.02); n = len(x) // f
    r = np.sqrt((x[: n * f].reshape(n, f) ** 2).mean(1) + 1e-12)
    act = r[r > r.max() * 0.1]
    return float(np.sqrt((act ** 2).mean())) if len(act) else 1e-6

os.makedirs(STAGE, exist_ok=True)
t0 = time.time(); done = 0
for j in mine:
    mp3 = os.path.join(STAGE, j["out"] + ".mp3"); meta = os.path.join(STAGE, j["out"] + ".json")
    if not FORCE and os.path.exists(mp3) and os.path.exists(meta): continue
    os.makedirs(os.path.dirname(mp3), exist_ok=True)
    if os.environ.get("PT_REVERSE") == "1":
        try: os.close(os.open(mp3 + ".lock", os.O_CREAT | os.O_EXCL))
        except FileExistsError: continue
    st = states[j["voice"]]; pieces = []; starts = []; t = LEAD; retries = []
    for s in j["segs"]:
        a, att = gen(st, norm(s)); retries.append(att)
        starts.append(round(t, 3)); pieces.append(a); t += len(a) / SR + GAP
    sil = lambda sec: np.zeros(int(SR * sec), np.float32)
    out = [sil(LEAD)]
    for i, a in enumerate(pieces):
        out.append(a); out.append(sil(GAP if i < len(pieces) - 1 else TAIL))
    x = np.concatenate(out)
    x = x * (10 ** (-19 / 20) / active_rms(x))
    pk = np.abs(x).max(); lim = 10 ** (-2.2 / 20)
    if pk > lim:  # soft limiter: compress only the samples above the knee
        knee = lim * 0.8; y = np.abs(x); over = y > knee
        y[over] = knee + (lim - knee) * np.tanh((y[over] - knee) / (lim - knee)); x = np.sign(x) * y
    wav = mp3 + ".wav"
    import scipy.io.wavfile as wf
    wf.write(wav, SR, x.astype(np.float32))
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-ar", "24000", "-c:a", "libmp3lame", "-b:a", "48k", mp3 + ".part.mp3"], check=True)
    os.replace(mp3 + ".part.mp3", mp3); os.remove(wav)
    dur = len(x) / SR
    json.dump({"out": j["out"], "voice": j["voice"] + 1, "dur": round(dur, 3), "starts": starts, "segDur": [round(len(a) / SR, 3) for a in pieces], "retries": retries}, open(meta, "w"))
    done += 1
    if done % 10 == 0 or done == len(mine): print(f"[w{K}] {done}/{len(mine)} {time.time()-t0:.0f}s", flush=True)
print(f"[w{K}] finished {done} in {time.time()-t0:.0f}s", flush=True)
