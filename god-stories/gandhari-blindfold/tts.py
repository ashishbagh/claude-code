#!/usr/bin/env python3
"""Narration with Gemini TTS, one call per line (same voice + direction), then timing.json + mouth curve.
   python3 tts.py [--voice Sulafat] [--model gemini-3.8-flash-tts]"""
import argparse, base64, json, os, urllib.request
import numpy as np, soundfile as sf
ap = argparse.ArgumentParser(); ap.add_argument('--voice', default='Sulafat'); ap.add_argument('--model', default='gemini-3.8-flash-tts')
a = ap.parse_args()
DIRECTION = "[dramatic, emotional, slow Indian mythology storyteller] "
HOOK = "[hushed, intense, slow, dramatic] "
lines = json.load(open('lines.json')); os.makedirs('audio/lines', exist_ok=True)
SR = 24000; clips = []
for i, txt in enumerate(lines, 1):
    path = f'audio/lines/l{i}.wav'
    if not os.path.exists(path):
        body = {"contents": [{"parts": [{"text": (HOOK if i == 1 else DIRECTION) + txt}]}],
                "generationConfig": {"responseModalities": ["AUDIO"],
                                     "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": a.voice}}}}}
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{a.model}:generateContent",
                                     data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "dummy"})
        d = json.load(urllib.request.urlopen(req, timeout=300))
        pcm = base64.b64decode(d["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        sf.write(path, np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, SR)
    s, _ = sf.read(path, dtype='float32')
    # Gemini TTS ends every clip with a loud ~0.2 s glitch: walk back over it and cut before it
    hop = int(SR * 0.01); e = np.array([np.sqrt(np.mean(s[j:j + hop] ** 2)) for j in range(0, len(s) - hop, hop)])
    # the glitch = loud frames (>0.3) right after near-silence in the last 0.6 s; cut at the first one
    k = len(e)
    for j in range(max(1, len(e) - 60), len(e)):
        if e[j] > 0.3 and e[j - 1] < 0.015: k = j; break
    s = s[:k * hop]
    nz = np.where(np.abs(s) > 0.01)[0]; s = s[max(nz[0] - 240, 0):nz[-1] + 1200].copy()
    fi, fo = int(0.01 * SR), int(0.06 * SR); s[:fi] *= np.linspace(0, 1, fi); s[-fo:] *= np.linspace(1, 0, fo) ** 2
    clips.append(s); print(i, round(len(s) / SR, 2))
GAP = [0.25, 0.9, 0.6, 0.6, 0.8, 0.7, 0.8, 0.9, 0.7]   # silence before each line
out, beats, t = [], [], 0.0
for i, (s, g) in enumerate(zip(clips, GAP)):
    out.append(np.zeros(int(g * SR), np.float32)); t += g
    beats.append({"line": i + 1, "start": round(t, 3), "end": round(t + len(s) / SR, 3)}); out.append(s); t += len(s) / SR
out.append(np.zeros(int(1.8 * SR), np.float32)); t += 1.8
v = np.concatenate(out); sf.write('audio/voice.wav', v, SR)
fps = 24; hop = SR // fps; env = []; m = 0
for f in range(int(np.ceil(len(v) / hop))):
    r = float(np.sqrt(np.mean(v[f * hop:(f + 1) * hop] ** 2) + 1e-9)); x = min(r / 0.08, 1); m = x if x > m else m * 0.6 + x * 0.4; env.append(round(m, 3))
json.dump({"duration": round(t, 3), "fps": fps, "beats": beats, "mouth": env, "voice": a.voice, "model": a.model}, open('timing.json', 'w'))
print('total', round(t, 2)); [print(b) for b in beats]
