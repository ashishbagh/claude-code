#!/usr/bin/env python3
"""Narration with Gemini text-to-speech (e.g. the "Orus" voice), one mp3 per scene.

    python3 gemini_tts.py <proj> hinglish --voice Orus [--model gemini-3.8-flash-tts] [--scenes 1,3]

Reads narration.json[<track>], writes assets/audio/<track>/s<i>.mp3. The API key is NOT read here:
the cloud environment's network secret for generativelanguage.googleapis.com is injected by the
proxy (a dummy x-goog-api-key header is sent so the request is well-formed). Locally, set GEMINI_API_KEY.
"""
import argparse, base64, json, os, re, subprocess, sys, time, urllib.request

# NOTE: never prepend style instructions to the text – the TTS model reads them aloud.
CHECK_MODEL = "gemini-3.8-flash"
CHECK_PROMPT = ("You are checking a text-to-speech clip against its script. Script:\n{script}\n\n"
                "Listen and answer ONLY with JSON: {{\"matches_script\": bool (false if any extra sentence/instruction is "
                "spoken that is not in the script, or words are missing), \"speech_start_sec\": number, "
                "\"speech_end_sec\": number (when the last scripted word ends), \"noise_after_speech\": bool "
                "(chime, ding, click, breath or other sound after the last word)}}")


def tts(text, voice, model, retries=2):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    body = {"contents": [{"parts": [{"text": text}]}],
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


def check(mp3, script):
    """Ask a Gemini text model to verify the clip; returns dict (matches_script, speech_start_sec, speech_end_sec, …)."""
    b = base64.b64encode(open(mp3, "rb").read()).decode()
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/mp3", "data": b}},
                                    {"text": CHECK_PROMPT.format(script=script)}]}],
            "generationConfig": {"responseMimeType": "application/json"}}
    req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{CHECK_MODEL}:generateContent",
                                 data=json.dumps(body).encode(), method="POST", headers={
                                     "Content-Type": "application/json", "x-goog-api-key": os.environ.get("GEMINI_API_KEY", "dummy")})
    with urllib.request.urlopen(req, timeout=180) as r:
        d = json.load(r)
    return json.loads(d["candidates"][0]["content"]["parts"][0]["text"])


def _rms_db(path, ss=None, t=None):
    cmd = ["ffmpeg", "-hide_banner"] + (["-ss", f"{ss:.3f}"] if ss is not None else []) + ["-i", path] + \
          (["-t", f"{t:.3f}"] if t is not None else []) + ["-af", "astats=measure_overall=RMS_level:measure_perchannel=none", "-f", "null", "-"]
    m = re.findall(r"RMS level dB: (-?[\d.]+|-inf)", subprocess.run(cmd, capture_output=True, text=True).stderr)
    return float(m[-1]) if m and m[-1] != "-inf" else -120.0


def _frames_db(path):
    import math, struct, tempfile, wave
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-ac", "1", "-ar", "16000", tmp.name], check=True)
        w = wave.open(tmp.name); n = w.getnframes(); d = struct.unpack("<%dh" % n, w.readframes(n)); w.close()
    return [20 * math.log10(math.sqrt(sum(x * x for x in d[k:k + 320]) / 320) / 32768 + 1e-9) for k in range(0, n - 319, 320)]


def cut_tail(path, script=None):
    """Gemini TTS often ends a clip with a short burst (0.1-0.3 s, loud or static-like) right after the last word.
    The last word decays to a quiet dip (<= -33 dB); a non-quiet blob after that dip in the final 0.4 s is the
    burst. Cut at the dip, then (when `script` is given) re-check the transcription and undo the cut if a word was lost."""
    db = _frames_db(path)
    n = len(db)
    if n < 40:
        return False
    lo = n - 20                                   # last 0.4 s
    dip = None
    for i in range(n - 1, lo - 1, -1):
        if db[i] <= -33 and any(v > -30 for v in db[i + 1:]):
            dip = i
            break
    if dip is None or (n - dip) * 0.02 > 0.32:
        return False
    cut = (dip + 1) * 0.02
    bak, out = path + ".bak.mp3", path + ".tmp.mp3"
    subprocess.run(["cp", path, bak], check=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", path, "-t", f"{cut:.3f}", "-af",
                    f"afade=t=out:st={max(0, cut - 0.04):.3f}:d=0.04", "-b:a", "160k", out], check=True)
    os.replace(out, path)
    if script:
        c = check(path, script)
        if not c.get("matches_script"):
            os.replace(bak, path)                 # the cut ate a word – keep the original
            return False
    os.remove(bak)
    return True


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
        dst = os.path.join(out, f"s{i}.mp3"); raw = dst + ".raw.mp3"
        for attempt in range(4):
            pcm, mime = tts(text, a.voice, a.model)
            rate = int(mime.split("rate=")[1].split(";")[0]) if "rate=" in mime else 24000
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "pipe:0",
                            "-ar", "44100", "-b:a", "192k", raw], input=pcm, check=True)
            c = check(raw, text)
            print(f"  s{i} try {attempt + 1}: {c}")
            if c.get("matches_script"):
                break
        else:
            print(f"  s{i}: still not matching after 4 tries – keeping the last take, CHECK IT", file=sys.stderr)
        s0 = max(0.0, float(c.get("speech_start_sec", 0)) - 0.05)
        s1 = float(c.get("speech_end_sec", 0)) + 0.3
        trim = ["-ss", f"{s0:.2f}"] + (["-to", f"{s1:.2f}"] if s1 > s0 + 1 else [])
        dur = s1 - s0 if s1 > s0 + 1 else None
        fade = f",afade=t=in:d=0.03,afade=t=out:st={dur - 0.12:.2f}:d=0.12" if dur else ",afade=t=in:d=0.03"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", raw] + trim +
                       ["-af", "silenceremove=start_periods=1:start_threshold=-50dB" + fade, "-ar", "44100", "-b:a", "160k", dst], check=True)
        os.remove(raw)
        for _ in range(2):
            if not cut_tail(dst, text):
                break
        dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst],
                             capture_output=True, text=True).stdout.strip()
        print(f"s{i}: {dur}s ({a.voice}, {a.model})")


if __name__ == "__main__":
    main()
