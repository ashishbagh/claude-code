#!/usr/bin/env python3
"""Generate speech with Google Gemini TTS and save it as MP3/WAV.

The API key is injected by the cloud environment's network proxy
(header x-goog-api-key), so no key is needed locally. Outside that
environment, set GEMINI_API_KEY.

Examples:
  scripts/gemini-tts.py "Hey doston! Aaj hum Two Sum solve karenge." --voice Puck
  scripts/gemini-tts.py -f script.txt --voice Fenrir -o out/intro.mp3
  scripts/gemini-tts.py "Namaste!" --voice Puck,Charon,Orus -o samples/   # one file per voice
  scripts/gemini-tts.py "..." --style "Speak like an energetic Indian Hinglish tutor"

Male voices:   Puck Charon Fenrir Orus Iapetus Algieba Alnilam Sadachbia
               Enceladus Rasalgethi Achird Umbriel Schedar Algenib Sadaltager Zubenelgenubi
Female voices: Kore Zephyr Aoede Leda Callirrhoe Autonoe Despina Erinome Laomedeia
               Achernar Gacrux Pulcherrima Vindemiatrix Sulafat
"""
import argparse, base64, json, os, subprocess, sys, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
DEFAULT_STYLE = "Speak in a friendly, energetic Indian Hinglish tutor style"


def synth(text, voice, model):
    body = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }
    req = urllib.request.Request(
        URL.format(model=model),
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json",
                 "x-goog-api-key": os.environ.get("GEMINI_API_KEY", "injected-by-proxy")},
    )
    try:
        data = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        sys.exit(f"[{voice}] HTTP {e.code}: {e.read().decode()[:500]}")
    part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    rate = int(part["mimeType"].split("rate=")[-1]) if "rate=" in part["mimeType"] else 24000
    return base64.b64decode(part["data"]), rate


def save(pcm, rate, path):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(rate),
                    "-ac", "1", "-i", "-", path], input=pcm, check=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("text", nargs="?", help="text to speak (or use -f)")
    p.add_argument("-f", "--file", help="read text from file")
    p.add_argument("-v", "--voice", default="Puck", help="voice name, or comma-separated list")
    p.add_argument("-o", "--out", default="gemini-tts", help="output file (.mp3/.wav) or directory")
    p.add_argument("-s", "--style", default=DEFAULT_STYLE, help='style prompt; "" to disable')
    p.add_argument("-m", "--model", default="gemini-2.5-flash-preview-tts")
    a = p.parse_args()

    text = open(a.file).read().strip() if a.file else a.text
    if not text:
        p.error("give text or -f FILE")
    prompt = f"{a.style}: {text}" if a.style else text
    voices = [v.strip() for v in a.voice.split(",") if v.strip()]

    as_dir = len(voices) > 1 or not os.path.splitext(a.out)[1]
    def run(v):
        pcm, rate = synth(prompt, v, a.model)
        path = os.path.join(a.out, f"{v.lower()}.mp3") if as_dir else a.out
        save(pcm, rate, path)
        print(f"{v}: {path} ({len(pcm) / 2 / rate:.1f}s)")

    with ThreadPoolExecutor(4) as ex:
        list(ex.map(run, voices))


if __name__ == "__main__":
    main()
