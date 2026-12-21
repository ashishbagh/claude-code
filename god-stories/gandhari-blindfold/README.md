# Gandhari ki Patti (Mahabharat ki kahaniyan)

61 s Hinglish 9:16 Reel: `out/gandhari_ki_patti_reel.mp4` (+ cover).

- Pictures: Gemini 3 Pro Image (prompts in `prompts.md`; future pictures are made by hand in the Gemini app)
- Motion: `story.html` (camera pushes/pans, diya flicker, incense smoke, light rays, dust, petals, stars, crossfades, captions)
- Voice: Gemini TTS (`gemini-3.8-flash-tts`, voice Sulafat, bracket direction tags) → `tts.py` → `audio/voice.wav` + `timing.json` (Kokoro version: `voice.py`)
- Hook (0–8 s): her open eyes → hard cut + boom to the blindfold, "Uski aankhein bilkul theek thi… phir bhi usne poori zindagi KUCH NAHI DEKHA."
- Score: `sound.py` (synthesised tanpura drone, temple bell, shimmer, night wind)

```
python3 tts.py && python3 sound.py
node render.js story.html out/_video.mp4      # then mux audio/mix.wav with loudnorm -14 LUFS
```
