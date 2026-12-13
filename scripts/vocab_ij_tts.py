import asyncio, json, os
import edge_tts
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
items = json.load(open(os.path.join(ROOT, "scripts", "vocab-ij-audio.json")))
sem = asyncio.Semaphore(6); failed = []
async def one(it):
    out = os.path.join(ROOT, "public", "audio", it["dir"], it["file"]); os.makedirs(os.path.dirname(out), exist_ok=True)
    tmp = out + ".raw.mp3"
    async with sem:
        for a in range(5):
            try:
                await edge_tts.Communicate(it["text"], it["voice"], rate="-5%").save(tmp)
                if os.path.getsize(tmp) > 1000: break
            except Exception: await asyncio.sleep(2 + 3 * a)
        else: failed.append(it["file"]); return
    p = await asyncio.create_subprocess_exec("ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-ar", "22050", "-b:a", "32k", out); await p.wait(); os.remove(tmp)
    if os.path.getsize(out) < 1000: failed.append(it["file"])
async def main():
    await asyncio.gather(*(one(i) for i in items)); print("items", len(items), "failed", failed)
asyncio.run(main())
