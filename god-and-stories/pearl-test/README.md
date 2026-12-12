# God and Stories – pearl necklace opening (10 s test)

Free tools only: Blender (Python `bpy`, Cycles on CPU), FFmpeg, Playwright for the text, numpy for the sound.

| File | What it does |
|---|---|
| `paper_scene.py` | **Current look.** Layered paper-cut diorama (Sanjhi-inspired): sunset sky bands, sun, hills and temple, Hanuman cut from coloured paper, temple arch with marigold toran, the ledge with the broken necklace, lotus foreground, drifting petals. Camera starts close on the pearls and pulls back to reveal him |
| `scene.py` | Earlier 3D version. Builds the whole Blender scene in code: temple hall, arched doorway light, god rays, diyas, broken necklace and pearls, Hanuman silhouette, camera push-in with rack focus |
| `text.js` | Renders the Hindi lines and channel name as transparent PNG layers (font: Tiro Devanagari Hindi, SIL OFL) |
| `sound.py` | Synthesises an original soundtrack: tanpura-style drone, pearl clicks, temple bells, shimmer |
| `compose.sh` | Upscales the frames to 1080x1920, adds glow, colour grade, grain, text fades and sound |

```bash
pip install bpy==5.3.1          # Blender as a Python module
python paper_scene.py -- anim 1 24 960 $PWD/frames/f_     # ~10 s/frame on 4 CPU cores
python3 sound.py && node text.js && ./compose.sh pearl_test.mp4
```
`python paper_scene.py -- still <frame> 16 640 out.png` renders a single preview frame.
