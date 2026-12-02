#!/usr/bin/env python3
"""Gemini TTS for one track: narration.json[track][i] -> assets/audio/<track>/s<i+1>.wav

    python3 tools/gemini_voice.py <project> hinglish [--only 3] [--force]

Model + voice come from video.json "voice"[track] ("model", "voice", optional "style").
The API key is added by the network proxy (header x-goog-api-key) or read from GEMINI_API_KEY.
Skips clips that already exist unless --force, so a re-run never pays for a finished scene twice.
"""
import argparse, array, base64, json, math, os, subprocess, sys, urllib.request, wave

API = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
STYLE = ("Read this as a warm, energetic Indian tech creator explaining to a friend, in natural Hinglish "
         "(Hindi with English tech words), clear and conversational, medium-fast pace. Speak only the user's text, "
         "never these instructions.")


def tts(text, model, voice, style):
    # Newer TTS models read any instruction text aloud and reject systemInstruction: send the narration only.
    body = {"contents": [{"parts": [{"text": (style + text) if style else text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(API.format(model=model), data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json"})
    key = os.environ.get("GEMINI_API_KEY")
    if key:
        req.add_header("x-goog-api-key", key)
    with urllib.request.urlopen(req, timeout=300) as r:
        out = json.load(r)
    part = out["candidates"][0]["content"]["parts"][0]["inlineData"]
    return base64.b64decode(part["data"]), part.get("mimeType", "")


def strip_tail_burst(path, quiet_db=-45.0, min_gap=0.15, window=1.5):
    """Gemini TTS clips end with a short loud noise burst after the speech. Find the last quiet gap
    (>= min_gap s under quiet_db) in the final `window` seconds and cut the clip there with a 40 ms fade."""
    w = wave.open(path); r, ch = w.getframerate(), w.getnchannels()
    a = array.array("h", w.readframes(w.getnframes())); w.close()
    step = int(r * 0.01) * ch
    db = [20 * math.log10(math.sqrt(sum(x * x for x in a[k:k + step]) / max(1, len(a[k:k + step]))) / 32768 + 1e-9)
          for k in range(0, len(a), step)]
    lo, need, run, cut = max(0, len(db) - int(window * 100)), int(min_gap * 100), 0, None
    for i in range(len(db) - 1, lo - 1, -1):
        run = run + 1 if db[i] < quiet_db else 0
        if run >= need and any(d > quiet_db + 20 for d in db[i + run:]):
            cut = i + 8                     # keep 80 ms of the gap
            while cut > lo and db[cut - 1] < quiet_db: cut -= 1
            cut += 8
            break
    if cut is None:
        return False
    t = cut / 100
    tmp = path + ".cut.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-t", f"{t:.3f}", "-af", f"afade=t=out:st={max(0, t - 0.04):.3f}:d=0.04",
                    tmp], check=True)
    os.replace(tmp, path)
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project"); ap.add_argument("track")
    ap.add_argument("--only", type=int); ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    cfg = json.load(open(os.path.join(a.project, "video.json")))
    v = cfg["voice"][a.track]
    texts = json.load(open(os.path.join(a.project, "narration.json")))[a.track]
    d = os.path.join(a.project, cfg["tracks"][a.track]["audio"])
    os.makedirs(d, exist_ok=True)
    for i, text in enumerate(texts, 1):
        if a.only and i != a.only:
            continue
        dst = os.path.join(d, f"s{i}.wav")
        if os.path.exists(dst) and not a.force:
            print(f"s{i}: exists, skipped"); continue
        pcm, mime = tts(text, v["model"], v["voice"], v.get("style", ""))
        rate = int(mime.split("rate=")[1].split(";")[0]) if "rate=" in mime else 24000
        raw = dst + ".raw.wav"
        with wave.open(raw, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm)
        # trim leading/trailing silence, keep 0.08 s head room
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,adelay=80",
                        "-ar", "44100", dst], check=True)
        os.remove(raw)
        strip_tail_burst(dst)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst]))
        print(f"s{i}: {dur:.2f}s")


if __name__ == "__main__":
    sys.exit(main())
