#!/usr/bin/env python3
"""Narration with Gemini text-to-speech (e.g. the "Orus" voice), one mp3 per scene.

    python3 gemini_tts.py <proj> hinglish --voice Orus [--model gemini-3.8-flash-tts] [--scenes 1,3]

Reads narration.json[<track>], writes assets/audio/<track>/s<i>.mp3. The API key is NOT read here:
the cloud environment's network secret for generativelanguage.googleapis.com is injected by the
proxy (a dummy x-goog-api-key header is sent so the request is well-formed). Locally, set GEMINI_API_KEY.
"""
import argparse, base64, json, os, subprocess, sys, time, urllib.request

STYLE = ("Read this in a warm, clear, energetic Indian tech-explainer voice, natural Hinglish: "
         "Hindi words in Hindi, English technical words in English. Pace: lively but clear.\n\n")


def tts(text, voice, model, retries=2):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    body = {"contents": [{"parts": [{"text": STYLE + text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method="POST", headers={
        "Content-Type": "application/json", "x-goog-api-key": os.environ.get("GEMINI_API_KEY", "dummy")})
    for a in range(retries + 1):
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                d = json.load(r)
            part = d["candidates"][0]["content"]["parts"][0]["inlineData"]
            return base64.b64decode(part["data"]), part.get("mimeType", "")
        except Exception as e:  # noqa: BLE001
            if a == retries:
                raise
            print("  retry:", e, file=sys.stderr); time.sleep(4 * (a + 1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("proj"); ap.add_argument("track")
    ap.add_argument("--voice", default="Orus")
    ap.add_argument("--model", default="gemini-3.8-flash-tts")
    ap.add_argument("--scenes", default="")
    a = ap.parse_args()
    texts = json.load(open(os.path.join(a.proj, "narration.json")))[a.track]
    only = {int(x) for x in a.scenes.split(",") if x}
    out = os.path.join(a.proj, "assets", "audio", a.track); os.makedirs(out, exist_ok=True)
    for i, text in enumerate(texts, 1):
        if only and i not in only:
            continue
        pcm, mime = tts(text, a.voice, a.model)
        rate = 24000
        if "rate=" in mime:
            rate = int(mime.split("rate=")[1].split(";")[0])
        dst = os.path.join(out, f"s{i}.mp3")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "pipe:0",
                        "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                        "-ar", "44100", "-b:a", "160k", dst], input=pcm, check=True)
        dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst],
                             capture_output=True, text=True).stdout.strip()
        print(f"s{i}: {dur}s ({a.voice}, {a.model})")


if __name__ == "__main__":
    main()
