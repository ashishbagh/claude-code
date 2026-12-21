#!/usr/bin/env python3
"""Generate one painted shot with Gemini image models.
   python3 gen.py <out.png> "<prompt>" [--ref a.png --ref b.png] [--ar 9:16] [--model gemini-3-pro-image]
The session proxy adds the API key for generativelanguage.googleapis.com."""
import argparse, base64, json, sys, urllib.request

STYLE = ("Painterly 2D storybook animation film still, hand-painted look with soft cel shading, "
         "expressive stylised characters with large eyes, warm cinematic golden lighting, rich ancient Indian "
         "palace setting, film-quality composition, no text, no watermark, no letters.")

ap = argparse.ArgumentParser()
ap.add_argument('out'); ap.add_argument('prompt')
ap.add_argument('--ref', action='append', default=[])
ap.add_argument('--ar', default='9:16')
ap.add_argument('--model', default='gemini-3-pro-image')
a = ap.parse_args()
parts = []
for r in a.ref:
    parts.append({"inline_data": {"mime_type": ("image/jpeg" if open(r,"rb").read(2)==b"\xff\xd8" else "image/png"), "data": base64.b64encode(open(r, 'rb').read()).decode()}})
parts.append({"text": (("Use the attached reference image(s) for the characters' exact faces, hair, costume and colours. " if a.ref else "")
                       + a.prompt + " " + STYLE)})
body = {"contents": [{"parts": parts}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": a.ar}}}
req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{a.model}:generateContent",
                             data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": "dummy"})
try:
    d = json.load(urllib.request.urlopen(req, timeout=300))
except urllib.error.HTTPError as e:
    sys.exit(f"HTTP {e.code}: {e.read()[:600]}")
for c in d.get("candidates", []):
    for p in c.get("content", {}).get("parts", []):
        if "inlineData" in p or "inline_data" in p:
            blob = p.get("inlineData") or p.get("inline_data")
            open(a.out, 'wb').write(base64.b64decode(blob["data"])); print("wrote", a.out); sys.exit(0)
sys.exit("no image: " + json.dumps(d)[:600])
