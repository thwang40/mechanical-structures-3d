#!/usr/bin/env python3
"""Generate Edge-TTS neural MP3s from scripts/tts-manifest.json into public/audio/<lang>/<key>.mp3 (resumable)."""
import asyncio, json, os, random, sys
import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = {"zh-TW": "zh-TW-HsiaoChenNeural", "en": "en-US-JennyNeural", "id": "id-ID-GadisNeural",
          "ja": "ja-JP-NanamiNeural", "fr": "fr-FR-DeniseNeural"}
sem = asyncio.Semaphore(int(os.environ.get("TTS_CONC", "10")))
stats = {"done": 0, "skip": 0, "fail": []}

async def one(lang, key, text):
    path = os.path.join(ROOT, "public", "audio", lang, key + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        stats["skip"] += 1; return
    async with sem:
        for attempt in range(6):
            try:
                tmp = path + ".part"
                await edge_tts.Communicate(text, VOICES[lang]).save(tmp)
                if os.path.getsize(tmp) < 1000: raise RuntimeError("tiny file")
                os.replace(tmp, path); stats["done"] += 1; return
            except Exception as e:
                await asyncio.sleep(min(30, 1.5 * 2 ** attempt) + random.random())
                err = e
        stats["fail"].append((lang, key, repr(err)))

async def main():
    man = json.load(open(os.path.join(ROOT, "scripts", "tts-manifest.json"), encoding="utf-8"))
    tasks = []
    for lang, items in man.items():
        os.makedirs(os.path.join(ROOT, "public", "audio", lang), exist_ok=True)
        for key, text in items.items(): tasks.append(one(lang, key, text))
    await asyncio.gather(*tasks)
    print("generated", stats["done"], "skipped", stats["skip"], "failed", len(stats["fail"]))
    for f in stats["fail"][:10]: print("FAIL", *f)
    sys.exit(1 if stats["fail"] else 0)

asyncio.run(main())
