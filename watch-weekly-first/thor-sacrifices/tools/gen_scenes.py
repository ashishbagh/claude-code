#!/usr/bin/env python3
"""Writes compositions/*.html for the "Thor ki qurbaaniyan" reel (Watch Weekly First).

One continuous world (assets/world.css + assets/wwf.css): eight 1080-px pages side by side, a GSAP camera (WD.cam)
moving over it. Every scene carries the whole world; items revealed in an earlier scene start in their final state.
No studio artwork: titles are plain text on original ticket cards, characters are named, never drawn.
Run from the project dir: python3 tools/gen_scenes.py
"""
import json
import re

v = json.load(open("video.json"))
HEADS, CH = v["headlines"], v["chapters"]
DUR = {}
try:
    for s in json.load(open("timing_hinglish.json"))["scenes"]:
        DUR[s["id"]] = (s["length"], s["speech"])
except FileNotFoundError:
    pass
ORDER = v["scenes"]
ITEMS = []
IMGS = []


def it(i, sc, html, final="on"):
    ITEMS.append((i, sc, final, html))


def at_(x, y, extra=""):
    return f'left:{x}px;top:{y}px;{extra}'


def ticket(i, sc, x, y, n, title, sub):
    it(i, sc, f'<div class="wi tk" id="P-{i}" style="{at_(x, y)}"><div class="tn">{n}</div>'
              f'<div class="tb"><div class="tt">{title}</div><div class="ts">{sub}</div></div></div>')



PAGES = ["storm", "destroyer", "throne", "burn", "loki", "star", "jane", "pray", "hall"]
IMGS = [(i * 1080, k) for i, k in enumerate(PAGES)]

def tag(i, sc, x, y, col, text, final="on"):
    it(i, sc, f'<div class="wi wt {col} pin" id="P-{i}" style="{at_(x, y)}">{text}</div>', final)

# Sad-story version: no fact tags or counters; only a quiet film label per chapter.
ticket("t1", "s2-thor", 1145, 560, "1", "THOR", "2011")
ticket("t2", "s3-dark", 2225, 560, "2", "THOR: THE DARK WORLD", "2013")
ticket("t3", "s4-ragnarok", 3305, 560, "3", "THOR: RAGNAROK", "2017")
ticket("t4", "s5-loki", 4385, 560, "4", "AVENGERS: INFINITY WAR", "2018")
ticket("t6", "s7-jane", 6545, 560, "5", "THOR: LOVE AND THUNDER", "2022")
ticket("t7", "s8-doomsday", 7625, 560, "6", "AVENGERS: DOOMSDAY", "2026 · TEASER")

EXTRA = {}
PATHS = []


def world(cur):
    ci = ORDER.index(cur)
    done = lambda sc: ORDER.index(sc) < ci
    parts = [f'<div class="w-img pg" style="left:{x}px;top:0;width:1080px;height:1920px;background-image:url(assets/img/{k}.jpg)"></div>' for x, k in IMGS]
    for i, sc, final, html in ITEMS:
        if done(sc):
            cls = "" if final == "off" else final
            html = html.replace('class="wi ', f'class="wi {cls} ', 1)
        parts.append(html)
    return "\n".join(parts)


def hl(text):
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


def cam(i, prev=True):
    x = i * 1080 + 540
    c = f"[[0, {x - 1080 if prev and i else x}, 790, 1.04], [0.0, {x}, 790, 1, 1.5], [1.6, {x}, 790, 1.07, T - 2.0]]"
    return f'WD.cam(tl, "#P-world", {c});'


def pops(spec):
    return "\n".join(f'SW.pop(tl, "#P-{k}", {t}, {{ scale: 0.6 }});' for k, t in spec)


def ctr(vals):
    return "\n".join(f'tl.set("#P-cv", {{ textContent: "{v}" }}, {t});' for t, v in vals)


SCENES = {}
SCENES["s1-hook"] = dict(times="[0, at(0.66)]", ctr=("", ""), js="""
WD.cam(tl, "#P-world", [[0, 540, 790, 1.14], [0.05, 540, 790, 1.0, T - 0.1]]);
""", body="")
SCENES["s2-thor"] = dict(times="[0, at(0.43)]", ctr=("", ""), js=cam(1) + """\nSW.pop(tl, "#P-t1", 0.8, { y: 30 });\n""", body="")
SCENES["s3-dark"] = dict(times="[0]", ctr=("", ""), js=cam(2) + """\nSW.pop(tl, "#P-t2", 0.8, { y: 30 });\n""", body="")
SCENES["s4-ragnarok"] = dict(times="[0, at(0.39)]", ctr=("", ""), js=cam(3) + """\nSW.pop(tl, "#P-t3", 0.8, { y: 30 });\n""", body="")
SCENES["s5-loki"] = dict(times="[0, at(0.41)]", ctr=("", ""), js=cam(4) + """\nSW.pop(tl, "#P-t4", 0.8, { y: 30 });\n""", body="")
SCENES["s6-star"] = dict(times="[0, at(0.76)]", ctr=("", ""), js=cam(5) + """\n""", body="")
SCENES["s7-jane"] = dict(times="[0, at(0.7)]", ctr=("", ""), js=cam(6) + """\nSW.pop(tl, "#P-t6", 0.8, { y: 30 });\n""", body="")
SCENES["s8-doomsday"] = dict(times="[0, at(0.78)]", ctr=("", ""), js=cam(7) + """\nSW.pop(tl, "#P-t7", 0.8, { y: 30 });\n""", body="")
SCENES["s9-share"] = dict(times="[0, at(0.6)]", ctr=("", ""), js=cam(8) + """
SW.pop(tl, "#P-c1", at(0.15), { x: -30 });
SW.pop(tl, "#P-cta", at(0.6), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.68), { scale: 0.6 });
tl.to("#P-sub", { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 }, at(0.9));
tl.set("#P-s1", { display: "none" }, at(0.91)); tl.set("#P-s2", { display: "inline" }, at(0.91));
tl.set("#P-sub", { background: "#3a4466" }, at(0.91));
""", body="""<div class="sw-chip" id="P-c1" style="left:65px;top:585px;font-size:34px">💬 Comment: Thor</div>
<div class="sw-cta" id="P-cta" style="top:870px"><div class="q">💔 Thor ke liye</div>
  <div class="sub ig" id="P-sub"><span id="P-s1">+ FOLLOW</span><span id="P-s2">✓ FOLLOWING</span></div>
  <div class="h">WATCH WEEKLY FIRST</div></div>""")

TPL = """<template>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920"
       data-composition-variables='[{{"id":"T","type":"number","label":"Scene length (s)","default":{T}}},{{"id":"S","type":"number","label":"Narration length (s)","default":{S}}}]'>
   <div class="sw-scene">
    <div class="w-view"><div class="w-world" id="{p}-world">
{world}
    </div></div>
    <div class="w-shade"></div>
{body}
    <div class="hud-tag">{chapter}</div>
    <div class="hud-ctr"><div class="l">{cl}</div><div class="v" id="{p}-cv">{cv}</div></div>
{heads}
   </div>
  </div>
  <script>
    (function () {{
      const {{ T, S = T }} = window.__hyperframes.getVariables();
      const tl = gsap.timeline({{ paused: true }});
      const at = (f) => f * S;
      SW.heads(tl, "{p}", {times}, T);
{js}
      tl.to({{}}, {{ duration: 0.01 }}, T - 0.01);
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
"""

for sid in ORDER:
    sc = SCENES[sid]
    p = sid.split("-")[0]
    T, S = DUR.get(sid, (10.0, 9.5))
    heads = "\n".join(f'    <div class="sw-h" id="{p}-h{i}">{hl(h)}</div>' for i, h in enumerate(HEADS[sid]))
    page = TPL.format(sid=sid, T=T, S=S, world=world(sid), body=sc["body"], heads=heads, p=p, times=sc["times"],
                      js=sc["js"], chapter=CH[sid], cl=sc["ctr"][0], cv=sc["ctr"][1])
    page = page.replace("P-", p + "-")
    open(f"compositions/{sid}.html", "w").write(page)
    print("wrote", sid)
