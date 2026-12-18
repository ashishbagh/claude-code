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



PAGES = ["storm", "destroyer", "throne", "burn", "star", "jane", "pray", "hall"]
IMGS = [(i * 1080, k) for i, k in enumerate(PAGES)]

def tag(i, sc, x, y, col, text, final="on"):
    it(i, sc, f'<div class="wi wt {col} pin" id="P-{i}" style="{at_(x, y)}">{text}</div>', final)

# P0 storm: what he lost
for i, (x, y, t) in enumerate([(90, 560, "🔨 HATHODA"), (560, 560, "👁️ AANKH"), (90, 650, "👩 MAA"), (560, 650, "👑 BAAP"),
                               (90, 740, "🐍 BHAI"), (560, 740, "🏰 GHAR"), (90, 830, "❤️ PYAAR")]):
    it(f"l{i}", "s1-hook", f'<div class="wi wt red" id="P-l{i}" style="{at_(x, y)}">✗ {t}</div>', "off")
it("kh", "s1-hook", '<div class="wi w-stamp" id="P-kh" style="%s;font-size:58px;color:#3ddc84;border-color:#3ddc84;background:rgba(6,40,20,.92)">KAI KHUD CHHODI</div>' % at_(140, 950), "off")

# P1 Thor (2011)
ticket("t1", "s2-thor", 1145, 560, "1", "THOR", "2011")
tag("a1", "s2-thor", 1130, 730, "yellow", "⚡ POWERS CHHINI")
tag("a2", "s2-thor", 1470, 840, "green", "🙏 'MERI JAAN LE LO'")
tag("a3", "s2-thor", 1130, 930, "yellow", "🔨 HATHODA LAUTA")
tag("a4", "s2-thor", 1160, 1030, "red", "✗ JANE TAK KA RAASTA")

# P2 The Dark World (2013)
ticket("t2", "s3-dark", 2225, 560, "2", "THOR: THE DARK WORLD", "2013")
tag("b1", "s3-dark", 2200, 740, "red", "✗ MAA FRIGGA")
tag("b2", "s3-dark", 2560, 860, "red", "✗ TAKHT")
tag("b3", "s3-dark", 2200, 1000, "green", "💬 'ACHHA INSAAN BANUNGA'")

# P3 Ragnarok (2017)
ticket("t3", "s4-ragnarok", 3305, 560, "3", "THOR: RAGNAROK", "2017")
tag("c1", "s4-ragnarok", 3280, 720, "red", "✗ PITA ODIN")
tag("c2", "s4-ragnarok", 3700, 720, "red", "✗ HATHODA")
tag("c3", "s4-ragnarok", 3280, 820, "red", "✗ EK AANKH")
tag("c4", "s4-ragnarok", 3640, 880, "red", "✗ GHAR: ASGARD")
tag("c5", "s4-ragnarok", 3300, 1020, "green", "💬 'ASGARD = LOG'")

# P4 Infinity War (2018)
ticket("t4", "s5-iw", 4385, 560, "4", "AVENGERS: INFINITY WAR", "2018")
tag("d1", "s5-iw", 4400, 730, "red", "✗ BHAI LOKI")
tag("d2", "s5-iw", 4560, 1000, "yellow", "☀️ TAARE KI TAAQAT")

# P5 Endgame + Love and Thunder
ticket("t5", "s6-jane", 5465, 560, "5", "ENDGAME + LOVE AND THUNDER", "2019 · 2022")
tag("e1", "s6-jane", 5460, 730, "red", "✗ RAAJ → VALKYRIE")
tag("e2", "s6-jane", 5900, 850, "red", "✗ JANE")
tag("e3", "s6-jane", 5480, 1010, "green", "💛 LOVE KO APNAYA")

# P6 Doomsday
ticket("t6", "s7-doomsday", 6545, 560, "6", "AVENGERS: DOOMSDAY", "2026 · TEASER")
tag("f1", "s7-doomsday", 6530, 730, "yellow", "🙏 ODIN SE DUA")
tag("f2", "s7-doomsday", 7000, 760, "green", "💛 LOVE KE LIYE")
it("f3", "s7-doomsday", '<div class="wi nm" id="P-f3" style="%s">BACHA SIRF:<br>KHUD</div>' % at_(6545, 870), "off")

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
    c = f"[[0, {x - 1080 if prev and i else x}, 790, 1.04], [0.0, {x}, 790, 1, 1.0], [at(0.3), {x}, 790, 1.04, 2.5], [at(0.7), {x}, 790, 1.06, 2.5]]"
    return f'WD.cam(tl, "#P-world", {c});'


def pops(spec):
    return "\n".join(f'SW.pop(tl, "#P-{k}", {t}, {{ scale: 0.6 }});' for k, t in spec)


def ctr(vals):
    return "\n".join(f'tl.set("#P-cv", {{ textContent: "{v}" }}, {t});' for t, v in vals)


SCENES = {}
SCENES["s1-hook"] = dict(times="[0, at(0.07), at(0.43)]", ctr=("THOR NE KHOYA", "?"), js=f"""
WD.cam(tl, "#P-world", [[0, 540, 790, 1.12], [0.05, 540, 790, 1.0, at(0.4)], [at(0.43), 540, 790, 1.03, 3]]);
""" + pops([("l0", "at(0.15)"), ("l1", "at(0.28)"), ("l2", "at(0.29)"), ("l3", "at(0.31)"), ("l4", "at(0.33)"), ("l5", "at(0.37)"), ("l6", "at(0.40)")]) + """
tl.fromTo("#P-kh", { opacity: 0, scale: 1.8, rotation: -5 }, { opacity: 1, scale: 1, rotation: -5, duration: 0.25, ease: "back.out(2)" }, at(0.6));
SW.glow(tl, "#P-kh", at(0.66), "#3ddc84");
""", body="")
SCENES["s2-thor"] = dict(times="[0, at(0.44), at(0.73)]", ctr=("THOR NE KHOYA", "0"), js=cam(1) + "\nSW.pop(tl, \"#P-t1\", 0.5, { y: 40 });\n"
    + pops([("a1", "at(0.09)"), ("a2", "at(0.44)"), ("a3", "at(0.62)"), ("a4", "at(0.91)")]) + "\n" + ctr([("at(0.91)", "1")]), body="")
SCENES["s3-dark"] = dict(times="[0, at(0.34)]", ctr=("THOR NE KHOYA", "1"), js=cam(2) + "\nSW.pop(tl, \"#P-t2\", 0.5, { y: 40 });\n"
    + pops([("b1", "at(0.16)"), ("b2", "at(0.34)"), ("b3", "at(0.51)")]) + "\n" + ctr([("at(0.16)", "2"), ("at(0.34)", "3")]), body="")
SCENES["s4-ragnarok"] = dict(times="[0, at(0.15), at(0.71)]", ctr=("THOR NE KHOYA", "3"), js=cam(3) + "\nSW.pop(tl, \"#P-t3\", 0.45, { y: 40 });\n"
    + pops([("c1", "at(0.03) + 0.3"), ("c2", "at(0.15)"), ("c3", "at(0.22)"), ("c4", "at(0.71)"), ("c5", "at(0.84)")]) + "\n"
    + ctr([("at(0.03) + 0.3", "4"), ("at(0.15)", "5"), ("at(0.22)", "6"), ("at(0.71)", "7")]), body="")
SCENES["s5-iw"] = dict(times="[0, at(0.15), at(0.62)]", ctr=("THOR NE KHOYA", "7"), js=cam(4) + "\nSW.pop(tl, \"#P-t4\", 0.45, { y: 40 });\n"
    + pops([("d1", "at(0.15)"), ("d2", "at(0.62)")]) + "\nSW.glow(tl, \"#P-d2\", at(0.75), \"#FFC83D\");\n" + ctr([("at(0.15)", "8")]), body="")
SCENES["s6-jane"] = dict(times="[0, at(0.22), at(0.84)]", ctr=("THOR NE KHOYA", "8"), js=cam(5) + "\nSW.pop(tl, \"#P-t5\", 0.45, { y: 40 });\n"
    + pops([("e1", "at(0.1)"), ("e2", "at(0.46)"), ("e3", "at(0.84)")]) + "\n" + ctr([("at(0.1)", "9"), ("at(0.46)", "10")]), body="")
SCENES["s7-doomsday"] = dict(times="[0, at(0.26), at(0.69)]", ctr=("THOR NE KHOYA", "10"), js=cam(6) + "\nSW.pop(tl, \"#P-t6\", 0.45, { y: 40 });\n"
    + pops([("f1", "at(0.26)"), ("f2", "at(0.57)")]) + """
tl.fromTo("#P-f3", { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2)" }, at(0.69) + 0.4);
tl.set("#P-cv", { textContent: "10 + ?" }, at(0.69)); tl.to("#P-cv", { color: "#F2594B", duration: 0.2 }, at(0.69));
""", body="")
SCENES["s8-share"] = dict(times="[0, at(0.72)]", ctr=("THOR NE KHOYA", "10"), js=cam(7) + """
SW.pop(tl, "#P-c1", at(0.27), { x: -30 });
SW.pop(tl, "#P-cta", at(0.72), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.8), { scale: 0.6 });
tl.to("#P-sub", { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 }, at(0.92));
tl.set("#P-s1", { display: "none" }, at(0.93)); tl.set("#P-s2", { display: "inline" }, at(0.93));
tl.set("#P-sub", { background: "#3a4466" }, at(0.93));
""", body="""<div class="sw-chip green" id="P-c1" style="left:65px;top:585px;font-size:34px">💬 Sabse badi qurbaani? Comment karo</div>
<div class="sw-cta" id="P-cta" style="top:870px"><div class="q">⚡ Thor fan?</div>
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
