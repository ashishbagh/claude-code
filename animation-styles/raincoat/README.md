# Kridha – Raincoat Edition (animation styles)

One 36 s Hinglish story rendered in two styles, 1080×1920 Reels:

- `out/kridha_raincoat_pixel_quest.mp4`: pixel art (135×240 scene canvas, camera crop scaled ×12, nearest-neighbour)
- `out/kridha_raincoat_cel_anime.mp4`: cel anime (flat colour, ink outlines, 2-tone shading, character on twos)
- `out/kridha_raincoat_classic_cel.mp4`: classic feature-film cel (blurred painted backgrounds with paper texture, sepia-inked cels on ones, squash & stretch, multiplane foreground, film grain + gate weave, iris in/out)

Voice: Kokoro-82M (free, local), Hindi voice `hf_beta`, Devanagari script in `lines.json`.
Sound: everything synthesised in `sound.py` (rain bed, steps, splashes, meow, chiptune or music-box bed).
Font: Pixelify Sans (OFL, `fonts/`).

```
python3 voice.py                          # audio/voice.wav + timing.json (needs kokoro-onnx + model files)
python3 sound.py pixel && python3 sound.py cel && python3 sound.py classic
node render.js pixel.html out/_pixel_video.mp4      # or --stills 1,8,15 <dir>
node render.js cel.html out/_cel_video.mp4
node render.js classic.html out/_classic_video.mp4
# then mux with ffmpeg + loudnorm -14 LUFS (see the commit that added this folder)
```
