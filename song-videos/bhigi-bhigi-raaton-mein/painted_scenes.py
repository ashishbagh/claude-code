"""Writes compositions/<id>.html for the painted-keyframe version. Edit SCENES, then run build.py."""
import json, os
VARS = '[{"id":"T","type":"number","label":"Scene length (s)","default":20},{"id":"S0","type":"number","label":"Song time at scene start (s)","default":0}]'
L = lambda *a: [{"x": x, "y": y, "r": r} for x, y, r in a]
SCENES = {
 "s1-intro": dict(title=True, rain="(t) => 0.25 + 0.75 * SG.prog(t, sc.S0 + 2, 6)", flash="[sc.S0 + 15.2, sc.S0 + 15.5]",
   shots=[dict(img="s1-intro_5", cam=[[1.16, 0, -2], [1.04, 0, 0]]),
          dict(img="s1-intro_17", at=15.3, cam=[[1.04, -2, 0], [1.14, 3, 1]], glow=L((74.5, 2, 160), (62.5, 26, 90), (36, 26, 70)))]),
 "s2-chorus1": dict(shots=[dict(img="s2-chorus1_17", cam=[[1.12, 0, 2], [1.02, 0, 0]], glow=L((86.8, 1.5, 150), (81, 26, 80), (75.7, 31, 60))),
          dict(img="s2-chorus1_5", at="L4", cam=[[1.03, 2, 0], [1.13, -2, -1]], glow=L((40.8, 3, 140), (17, 12, 100), (59, 19, 100)))]),
 "s3-verse1": dict(shots=[dict(img="s3-verse1_5", cam=[[1.03, 0, 0], [1.14, 0, -2]]),
          dict(img="s3-verse1_17", at="L8", cam=[[1.14, 0, -1], [1.03, 0, 0]])]),
 "s4-chorus2": dict(shots=[dict(img="s4-chorus2_5", cam=[[1.03, -2, 0], [1.13, 2, 0]]),
          dict(img="s4-chorus2_17", at="L13", cam=[[1.12, 0, 0], [1.02, 0, 0]])]),
}
def js_at(a):
    return f'(SG.line("{a}") || {{t0: sc.S0}}).t0 - 0.6' if isinstance(a, str) else str(a)
for sid, s in SCENES.items():
    p = sid.split("-")[0]
    shots = ",\n        ".join(
        "{ img: %s, cam: %s, glow: %s, at: %s }" % (json.dumps(f"assets/paint/{sh['img']}.jpg"), json.dumps(sh["cam"]),
                                                    json.dumps(sh.get("glow", [])), js_at(sh.get("at", 0))) for sh in s["shots"])
    title = ""
    tjs = ""
    if s.get("title"):
        title = """    <div class="sg-title" data-hold>
      <h1 id="%s-t-title">Bhigi Bhigi Raaton Mein</h1>
      <p id="%s-t-sub">Kishore Kumar &amp; Lata Mangeshkar</p>
      <small id="%s-t-small">Ajanabee (1974) · Music R. D. Burman · Lyrics Anand Bakshi</small>
    </div>
""" % (p, p, p)
        tjs = f'      SG.titleCard(tl, "{p}", 1.2, Math.min(13.5, sc.T - 1.6));\n'
    extra = ""
    if s.get("rain"): extra += f", rain: {s['rain']}"
    if s.get("flash"): extra += f", flash: {s['flash']}"
    html = f"""<template>
  <style>
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #070a1c; }}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="1920" data-height="1080" data-composition-variables='{VARS}'>
    <div class="pt-paint" id="{p}-paint"></div>
    <div class="sg-vignette"></div>
{title}    <div class="sg-lyrics" id="{p}-lyrics"></div>
  </div>
  <script>
    (function () {{
      const sc = SG.scene(window.__hyperframes.getVariables());
      const tl = gsap.timeline({{ paused: true }});
      const draw = PT.scene("{p}", sc, tl, {{ shots: [
        {shots}
      ]{extra} }});
      SG.drive(tl, sc, (t) => draw(t));
{tjs}      SG.karaoke(tl, sc, "#{p}-lyrics");
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
"""
    open(f"compositions/{sid}.html", "w").write(html)
    print("wrote", sid)
