#!/usr/bin/env python3
"""Gemini TTS for a project track: python3 gemini_tts.py <proj> <track> [scene numbers…]
Voice + model from video.json "voice"[track] ({"engine": "gemini", "voice": "Orus", "model": "gemini-3.8-flash-tts",
"style": optional}). Writes assets/audio/<track>/s<i>.mp3 (24 kHz PCM -> mp3). Skips existing clips."""
import array, base64, json, math, os, subprocess, sys, urllib.request

proj, track = sys.argv[1], sys.argv[2]
only = {int(x) for x in sys.argv[3:]}
cfg = json.load(open(os.path.join(proj, "video.json")))
vc = cfg["voice"][track]
lines = json.load(open(os.path.join(proj, "narration.json")))[track]
# No default style prompt: Gemini TTS often reads an instruction aloud ("Read this in a warm…").
# Send only the narration. A "style" in video.json is put in systemInstruction, never in the spoken text;
# check the result with a transcription before using it.
style = vc.get("style")
outdir = os.path.join(proj, cfg["tracks"][track]["audio"]); os.makedirs(outdir, exist_ok=True)
url = f"https://generativelanguage.googleapis.com/v1beta/models/{vc['model']}:generateContent"


from tts_clean import strip_end_click   # noqa: E402  (cuts the end-of-clip click/burst; see tts_clean.py)


for i, text in enumerate(lines, 1):
    dst = os.path.join(outdir, f"s{i}.mp3")
    if (only and i not in only) or (not only and os.path.exists(dst)):
        continue
    body = {"contents": [{"parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": vc["voice"]}}}}}
    if style:
        body["systemInstruction"] = {"parts": [{"text": style}]}
    req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
    data = json.load(urllib.request.urlopen(req, timeout=300))
    part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    rate = int(part["mimeType"].split("rate=")[1]) if "rate=" in part["mimeType"] else 24000
    pcm = strip_end_click(base64.b64decode(part["data"]), rate)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                    "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,afade=t=in:d=0.02,areverse,afade=t=in:d=0.01",
                    "-b:a", "128k", dst], input=pcm, check=True)
    print(dst, flush=True)
