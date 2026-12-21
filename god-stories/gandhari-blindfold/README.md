# Gandhari ki Patti (Mahabharat ki kahaniyan)

45.8 s Hinglish 9:16 Reel: `out/gandhari_ki_patti_reel.mp4` (+ cover).

- Pictures: Gemini 3 Pro Image (prompts in `prompts.md`; future pictures are made by hand in the Gemini app)
- Motion: `story.html` (camera pushes/pans, diya flicker, incense smoke, light rays, dust, petals, stars, crossfades, captions)
- Voice: Kokoro-82M `hf_beta`, Devanagari script in `lines.json` → `voice.py` → `audio/voice.wav` + `timing.json`
- Score: `sound.py` (synthesised tanpura drone, temple bell, shimmer, night wind)

```
python3 voice.py && python3 sound.py
node render.js story.html out/_video.mp4      # then mux audio/mix.wav with loudnorm -14 LUFS
```
