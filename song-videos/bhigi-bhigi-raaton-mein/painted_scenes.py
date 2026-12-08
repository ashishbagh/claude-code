"""Writes compositions/<id>.html for the painted-keyframe version.

Each scene is a list of shots. A shot is a painted keyframe (assets/paint/<name>.jpg) and, when it exists,
its animated version (assets/clips/<name>.mp4, made by animating the keyframe with AnimateDiff-Lightning,
ping-pong looped). Shots cross-fade at a song time or at a lyric line.

Run after build.py has written timing_landscape.json (scene cuts), then run build.py again.
"""
import json, os

VARS = '[{"id":"T","type":"number","label":"Scene length (s)","default":20},{"id":"S0","type":"number","label":"Song time at scene start (s)","default":0}]'
G = lambda *a: [{"x": x, "y": y, "r": r} for x, y, r in a]

# shot: (keyframe name, starts at: song seconds or line id, camera [[scale, x%, y%] from, to], lamp glows)
SCENES = {
    "s1-intro": dict(title=True, rain="(t) => 0.25 + 0.75 * SG.prog(t, sc.S0 + 2, 6)", flash="[sc.S0 + 15.2, sc.S0 + 15.5]", shots=[
        ("s1-intro_5", 0, [[1.12, 0, -2], [1.03, 0, 0]], []),
        ("s1-intro_17", 15.3, [[1.03, -2, 0], [1.1, 2, 1]], G((74.5, 2, 160), (62.5, 26, 90), (36, 26, 70)))]),
    "s2-chorus1": dict(shots=[
        ("s2-chorus1_17", 0, [[1.1, 0, 2], [1.02, 0, 0]], G((86.8, 1.5, 150), (81, 26, 80))),
        ("s2-chorus1_5", "L2", [[1.03, 2, 0], [1.1, -2, -1]], G((40.8, 3, 140), (17, 12, 100), (59, 19, 100)))]),
    "s4-chorus2": dict(shots=[
        ("s3-verse1_5", 0, [[1.03, 0, 0], [1.1, 0, -2]], []),
        ("s3-verse1_17", "L5", [[1.1, 0, -1], [1.03, 0, 0]], []),
        ("s4-chorus2_5", "L6", [[1.03, -2, 0], [1.1, 2, 0]], []),
        ("s4-chorus2_17", "L7", [[1.1, 0, 0], [1.02, 0, 0]], [])]),
    "s5-verse2": dict(shots=[
        ("s5-verse2_5", 0, [[1.03, 0, 0], [1.1, 1, -1]], []),
        ("s5-verse2_17", "L10", [[1.1, 0, 0], [1.03, 0, 0]], [])]),
    "s6-chorus3": dict(shots=[
        ("s6-chorus3_5", 0, [[1.03, 0, 0], [1.1, 0, -1]], []),
        ("s6-chorus3_17", "L14", [[1.1, 0, 0], [1.03, 0, 0]], [])]),
    "s7-outro1": dict(rain="(t) => 1 - 0.8 * SG.prog(t, sc.S0, sc.T)", shots=[
        ("s7-outro1_5", 0, [[1.03, 0, 0], [1.1, 0, -1]], []),
        ("s8-outro_5", 179.5, [[1.03, 0, 0], [1.08, 0, 0]], [])]),
}

here = os.path.dirname(os.path.abspath(__file__))
timing = json.load(open(os.path.join(here, "timing_landscape.json")))
cuts = {s["id"]: s for s in timing["scenes"]}
lines = {l["id"]: l for l in json.load(open(os.path.join(here, "lyrics.json")))["lines"]}

for sid, s in SCENES.items():
    if sid not in cuts:
        continue
    p = sid.split("-")[0]
    S0, T = cuts[sid]["song_from"], cuts[sid]["length"]
    starts = []
    for i, (name, at, cam, glow) in enumerate(s["shots"]):
        song_t = at if not isinstance(at, str) else lines[at]["t0"] - 0.8
        starts.append(0.0 if i == 0 else round(min(max(0.5, song_t - S0), T - 1.5), 3))
    cams = []
    for i, (name, at, cam, glow) in enumerate(s["shots"]):
        a = starts[i]
        b = starts[i + 1] + 1.2 if i + 1 < len(starts) else T
        clip = f"assets/clips/{name}.mp4"
        vid = ""
        if os.path.exists(os.path.join(here, clip)):
            vid = (f'\n        <video id="{p}-v{i}" class="clip pt-img" src="{clip}" data-start="{a}" '
                   f'data-duration="{round(b - a, 3)}" data-track-index="{2 + i}" muted playsinline></video>')
        cams.append(f'      <div class="pt-cam" id="{p}-cam{i}" data-from="{a}" data-to="{round(b, 3)}" '
                    f"data-cam='{json.dumps(cam)}' data-glow='{json.dumps(glow)}'>\n"
                    f'        <img class="pt-img" src="assets/paint/{name}.jpg" alt="">{vid}\n'
                    f'        <div class="pt-glows"></div>\n      </div>')
    title = ""
    tjs = ""
    if s.get("title"):
        title = f"""    <div class="sg-title" data-hold>
      <h1 id="{p}-t-title">Bhigi Bhigi Raaton Mein</h1>
      <p id="{p}-t-sub">Kishore Kumar &amp; Lata Mangeshkar</p>
      <small id="{p}-t-small">Ajanabee (1974) · Music R. D. Burman · Lyrics Anand Bakshi</small>
    </div>
"""
        tjs = f'      SG.titleCard(tl, "{p}", 1.2, Math.min(13.5, sc.T - 1.6));\n'
    opts = []
    if s.get("rain"): opts.append(f"rain: {s['rain']}")
    if s.get("flash"): opts.append(f"flash: {s['flash']}")
    cam_html = "\n".join(cams)
    html = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #070a1c; }}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="1920" data-height="1080" data-composition-variables='{VARS}'>
    <div class="pt-paint" id="{p}-paint">
{cam_html}
      <canvas class="sg-fill" id="{p}-rainB"></canvas>
      <div class="pt-mist" id="{p}-mist"></div>
      <canvas class="sg-fill" id="{p}-rainF"></canvas>
    </div>
    <div class="sg-vignette"></div>
{title}    <div class="sg-lyrics" id="{p}-lyrics"></div>
  </div>
  <script>
    (function () {{
      const sc = SG.scene(window.__hyperframes.getVariables());
      const tl = gsap.timeline({{ paused: true }});
      const draw = PT.scene("{p}", sc, tl, {{ {", ".join(opts)} }});
      SG.drive(tl, sc, (t) => draw(t));
{tjs}      SG.karaoke(tl, sc, "#{p}-lyrics");
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
"""
    open(os.path.join(here, "compositions", f"{sid}.html"), "w").write(html)
    print("wrote", sid, "shots at", starts, "clips:", sum('<video' in c for c in cams))
