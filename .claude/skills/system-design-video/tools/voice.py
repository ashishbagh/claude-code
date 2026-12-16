#!/usr/bin/env python3
"""Generate narration clips from narration.json. Default engine: Gemini TTS (all tracks).

    python3 voice.py <project> hinglish                  # engine/voice/style from video.json "voice"
    python3 voice.py <project> en --voice Charon
    python3 voice.py <project> hinglish --only 3         # one scene (never re-generate finished scenes)
    python3 voice.py <project> en --engine kokoro --voice am_michael    # offline fallback only

Gemini: POST https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent with
responseModalities AUDIO + speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName. The answer is raw
PCM (s16le, rate in the mimeType, normally 24 kHz mono) in candidates[0].content.parts[0].inlineData.
Key: header x-goog-api-key = $GEMINI_API_KEY; when the key is stored as an environment network secret
the proxy injects it and any placeholder value works. No word timestamps – use cues.py.
Kokoro: pip install kokoro-onnx soundfile (model downloads from github.com on first run).
"""
import argparse
import base64
import json
import os
import re
import subprocess
import tempfile

from common import hyperframes_cmd, load_project, narration, need

GEMINI_MODELS = ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"]   # first that answers wins
DEFAULTS = {
    "en": {"engine": "gemini", "voice": "Charon",
           "style": "Read as a clear, confident tech explainer for a short video, brisk natural pace:"},
    "hinglish": {"engine": "gemini", "voice": "Charon",
                 "style": "Read in natural Hinglish like an Indian tech YouTuber: warm, energetic, conversational, "
                          "brisk pace; Hindi words in Hindi, English tech terms (server, cache, chunk) in Indian English:"},
}


def finish(raw, mp3, ffmt):
    """Trim leading/trailing silence, write 48 kHz mono mp3."""
    subprocess.run(["ffmpeg", "-y", "-v", "error", *ffmt, "-i", raw, "-af",
                    "silenceremove=start_periods=1:start_threshold=-50dB,areverse,"
                    "silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                    "-ar", "48000", "-ac", "1", "-b:a", "160k", mp3], check=True)


def gemini(text, voice, style, model, tmp):
    body = {"contents": [{"parts": [{"text": f"{style}\n{text}" if style else text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    req = os.path.join(tmp, "req.json")
    with open(req, "w") as f:
        json.dump(body, f, ensure_ascii=False)
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    r = subprocess.run(["curl", "-sS", "-X", "POST", url, "-H", "Content-Type: application/json",
                        "-H", "x-goog-api-key: " + os.environ.get("GEMINI_API_KEY", "proxy-injected"),
                        "--data-binary", "@" + req, "-w", "\n%{http_code}"], capture_output=True, text=True)
    out, code = r.stdout.rsplit("\n", 1) if "\n" in r.stdout else (r.stdout, "0")
    if code != "200":
        raise RuntimeError(f"{model}: HTTP {code} {out[:300]} {r.stderr[:200]}")
    part = json.loads(out)["candidates"][0]["content"]["parts"][0]["inlineData"]
    rate = re.search(r"rate=(\d+)", part.get("mimeType", "")) or None
    pcm = os.path.join(tmp, "s.pcm")
    with open(pcm, "wb") as f:
        f.write(base64.b64decode(part["data"]))
    return pcm, ["-f", "s16le", "-ar", rate.group(1) if rate else "24000", "-ac", "1"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("track")
    ap.add_argument("--engine", choices=["gemini", "kokoro"])
    ap.add_argument("--voice")
    ap.add_argument("--style", help="Gemini: instruction line read before the text (tone, pace, accent)")
    ap.add_argument("--model", help="Gemini model id (default: first of %s that works)" % GEMINI_MODELS)
    ap.add_argument("--lang", help="Kokoro language code")
    ap.add_argument("--speed", type=float, help="Kokoro speed")
    ap.add_argument("--only", type=int)
    a = ap.parse_args()
    need("ffmpeg")

    project, cfg = load_project(a.project)
    texts = narration(project)[a.track]
    vcfg = {**DEFAULTS.get(a.track, DEFAULTS["en"]), **cfg.get("voice", {}).get(a.track, {})}
    engine = a.engine or vcfg.get("engine", "gemini")
    if engine not in ("gemini", "kokoro"):
        engine = "gemini"            # older projects said "elevenlabs": the skill now uses Gemini voices
    voice = a.voice or (vcfg.get("voice") if vcfg.get("engine") == engine else None) or \
        ("Charon" if engine == "gemini" else "am_michael")
    style = vcfg.get("style", "") if a.style is None else a.style
    models = [a.model or vcfg.get("model")] if (a.model or vcfg.get("model")) else list(GEMINI_MODELS)
    out_dir = os.path.join(project, cfg["tracks"][a.track]["audio"])
    os.makedirs(out_dir, exist_ok=True)

    for i, text in enumerate(texts, 1):
        if a.only and i != a.only:
            continue
        if not text.strip():
            print(f"s{i}: empty narration, skipped")
            continue
        mp3 = os.path.join(out_dir, f"s{i}.mp3")
        with tempfile.TemporaryDirectory() as tmp:
            if engine == "gemini":
                err = None
                for m in list(models):
                    try:
                        raw, ffmt = gemini(text, voice, style, m, tmp)
                        models = [m]            # stick with the model that worked
                        break
                    except Exception as e:     # noqa: BLE001 – try the next model, report all failures
                        err = f"{err}\n{e}" if err else str(e)
                else:
                    raise SystemExit(f"s{i}: Gemini TTS failed\n{err}")
            else:
                txt, raw = os.path.join(tmp, "t.txt"), os.path.join(tmp, "s.wav")
                with open(txt, "w") as f:
                    f.write(text)
                cmd = hyperframes_cmd() + ["tts", txt, "-v", voice, "-s", str(a.speed or cfg.get("speed", 1.0)), "-o", raw, "--json"]
                if a.lang:
                    cmd += ["-l", a.lang]
                subprocess.run(cmd, check=True, cwd=project, stdout=subprocess.DEVNULL)
                ffmt = []
            finish(raw, mp3, ffmt)
        print(f"s{i}: {mp3}  ({engine} · {voice}{' · ' + models[0] if engine == 'gemini' else ''})")


if __name__ == "__main__":
    main()
