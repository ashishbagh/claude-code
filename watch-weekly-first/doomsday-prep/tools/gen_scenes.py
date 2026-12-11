#!/usr/bin/env python3
"""Writes compositions/*.html for the "Before Avengers: Doomsday" reel (Watch Weekly First).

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


def it(i, sc, html, final="on"):
    ITEMS.append((i, sc, final, html))


def at_(x, y, extra=""):
    return f'left:{x}px;top:{y}px;{extra}'


def ticket(i, sc, x, y, n, title, sub):
    it(i, sc, f'<div class="wi tk" id="P-{i}" style="{at_(x, y)}"><div class="tn">{n}</div>'
              f'<div class="tb"><div class="tt">{title}</div><div class="ts">{sub}</div></div></div>')


HOOD = ('<svg viewBox="0 0 200 240" class="hood"><path d="M100 8 C52 8 30 52 30 96 L30 150 C30 190 14 214 6 236 L194 236 '
        'C186 214 170 190 170 150 L170 96 C170 52 148 8 100 8Z" fill="#0f3b1f" stroke="#3ddc84" stroke-width="5"/>'
        '<ellipse cx="100" cy="112" rx="44" ry="52" fill="#020805"/><circle cx="84" cy="108" r="6" fill="#3ddc84"/>'
        '<circle cx="116" cy="108" r="6" fill="#3ddc84"/></svg>')

# P0: the cinema hall (x 0-1080)
it("mq", "s1-hook", '<div class="wi mq" id="P-mq" style="%s"><div class="m1">AVENGERS: DOOMSDAY</div>'
    '<div class="m2"><span>🇮🇳 17 DEC</span><span>🇺🇸 18 DEC</span></div></div>' % at_(120, 740))
it("h40", "s1-hook", '<div class="wi w-stamp" id="P-h40" style="%s;font-size:74px">40 GHANTE? NAHI ✗</div>' % at_(150, 980), "off")
it("rl", "s1-hook", '<div class="wi wt yellow" id="P-rl" style="%s">🎬 JOE RUSSO KI LIST</div>' % at_(120, 1010))
it("rk1", "s1-hook", '<div class="wi mini" id="P-rk1" style="%s">✓ ENDGAME</div>' % at_(120, 1095))
it("rk2", "s1-hook", '<div class="wi mini" id="P-rk2" style="%s">✓ LOKI</div>' % at_(540, 1095))

# P1: Endgame (x 1080-2160)
ticket("t1", "s2-endgame", 1145, 540, "1", "AVENGERS: ENDGAME", "+ ENCORE RE-RELEASE")
it("e1a", "s2-endgame", '<div class="wi w-ev violet" id="P-e1a" style="%s"><span class="y">PAST</span><span class="t">🛡️ Steve ruk gaya Peggy ke paas</span></div>' % at_(1145, 750))
it("e1b", "s2-endgame", '<div class="wi w-ev green" id="P-e1b" style="%s"><span class="y">ENCORE</span><span class="t">🌀 Wahan Loki pahuncha</span></div>' % at_(1145, 880))
it("s1st", "s2-endgame", '<div class="wi w-stamp" id="P-s1st" style="%s;font-size:64px;color:#3ddc84;border-color:#3ddc84;background:rgba(6,40,20,.92)">DOOMSDAY YAHIN SE</div>' % at_(1250, 1000))

# P2: Loki season 2 (x 2160-3240)
ticket("t2", "s3-loki", 2225, 540, "2", "LOKI · SEASON 2", "DISNEY+ SERIES")
it("lk", "s3-loki", '<div class="wi wt green" id="P-lk" style="%s">🌳 MULTIVERSE // EK PED</div>' % at_(2225, 750))
it("ld", "s3-loki", '<div class="wi wt yellow" id="P-ld" style="%s">HAR DUNIYA KI DOR // LOKI</div>' % at_(2440, 1010))

# P3: Fantastic Four (x 3240-4320)
ticket("t3", "s4-ff", 3305, 540, "3", "FANTASTIC FOUR: FIRST STEPS", "MID-CREDITS SCENE")
it("fr", "s4-ff", '<div class="wi pc" id="P-fr" style="%s"><div class="e">👶</div><div class="n">FRANKLIN</div><div class="d">4 SAAL · POWER ∞</div></div>' % at_(3330, 760))
it("dm", "s4-ff", f'<div class="wi pc doom" id="P-dm" style="{at_(3840, 760)}">{HOOD}<div class="n">???</div></div>')
it("dmn", "s4-ff", '<div class="wi wt green" id="P-dmn" style="%s">DOCTOR DOOM</div>' % at_(3860, 1020))

# P4: Thunderbolts (x 4320-5400)
ticket("t4", "s5-thunder", 4385, 540, "4", "THUNDERBOLTS*", "POST-CREDITS SCENE")
it("orb", "s5-thunder", '<div class="wi orb" id="P-orb" style="%s"><div class="ring"></div><div class="earth">🌍</div></div>' % at_(4600, 720))
it("ship", "s5-thunder", '<div class="wi ship" id="P-ship" style="%s">🛸<b>4</b></div>' % at_(4980, 740))
it("shl", "s5-thunder", '<div class="wi wt violet" id="P-shl" style="%s">DOOSRI DUNIYA SE // SHIP</div>' % at_(4385, 1020))

# P5: Doom collects heroes (x 5400-6480)
it("dc", "s6-collect", f'<div class="wi pc doom sm" id="P-dc" style="{at_(5840, 540)}">{HOOD}<div class="n">DOOM</div></div>')
for k, (x, y, e, n, s_) in enumerate([(5470, 840, "💚", "HULK", "ENDGAME ENCORE"), (5800, 900, "🔮", "SCARLET WITCH", "VISIONQUEST"),
                                      (6130, 840, "🪄", "STRANGE + WONG", "SPIDER-MAN: BND")]):
    it(f"hc{k}", "s6-collect", f'<div class="wi hc" id="P-hc{k}" style="{at_(x, y)}"><div class="n">{e} {n}</div><div class="d">{s_}</div></div>')

# P6: the face (x 6480-7560)
it("fq", "s7-face", '<div class="wi face" id="P-fq" style="%s"><div class="l">DOOM KA CHEHRA</div><div class="q" id="P-fqq">?</div>'
    '<div class="a" id="P-fqa">ROBERT DOWNEY JR.</div></div>' % at_(6560, 560))
it("im", "s7-face", '<div class="wi wt red" id="P-im" style="%s">🤯 WAHI, JO KABHI IRON MAN THA</div>' % at_(6600, 960))

EXTRA = {}
PATHS = [("tr", "s3-loki", "M2700,1000 L2700,860", "#3ddc84", 18)]
for k, d in enumerate(["M2700,880 C2640,840 2560,830 2470,800", "M2700,880 C2760,840 2840,830 2930,800",
                       "M2700,860 C2650,800 2620,760 2560,730", "M2700,860 C2750,800 2780,760 2840,730",
                       "M2700,860 L2700,720"]):
    PATHS.append((f"br{k}", "s3-loki", d, "#3ddc84", 9))
PATHS.append(("orbp", "s5-thunder", "M4580,830 A250,110 0 1 1 5080,830 A250,110 0 1 1 4580,830", "#a78bfa", 4))
for k, (x, y) in enumerate([(5630, 850), (5960, 905), (6290, 850)]):
    PATHS.append((f"st{k}", "s6-collect", f"M5940,760 L{x},{y}", "#F2594B", 5))


def world(cur):
    ci = ORDER.index(cur)
    done = lambda sc: ORDER.index(sc) < ci
    parts = ['<div class="w-img" style="left:0;top:0;width:1080px;height:1920px;background-image:url(assets/img/hall.jpg)"></div>',
             '<div class="w-road"></div>']
    svg = []
    for i, sc, d_, col, w in PATHS:
        off = 0 if done(sc) else 1.1
        svg.append(f'<path id="P-{i}" d="{d_}" pathLength="1" stroke-dasharray="1 1.2" style="stroke-dashoffset:{off}" fill="none" '
                   f'stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
    parts.append(f'<svg class="w-svg" viewBox="0 0 8640 1920">{"".join(svg)}</svg>')
    for i, sc, final, html in ITEMS:
        if done(sc):
            cls = "" if final == "off" else final
            html = html.replace('class="wi ', f'class="wi {cls} ', 1)
        parts.append(html)
    return "\n".join(parts)


def hl(text):
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


SCENES = {}
SCENES["s1-hook"] = dict(times="[0, at(0.33), at(0.59)]", ctr=("MUST-KNOW", "0/5"), js="""
WD.cam(tl, "#P-world", [[0, 540, 960, 1.15], [0.05, 540, 930, 1.2, at(0.3)], [at(0.33), 540, 900, 1.12, 0.8], [at(0.6), 540, 880, 1.08, 0.8]]);
SW.pop(tl, "#P-mq", 0.1, { scale: 0.7 });
tl.fromTo("#P-h40", { opacity: 0, scale: 1.8, rotation: -6 }, { opacity: 1, scale: 1, rotation: -6, duration: 0.25, ease: "back.out(2)" }, at(0.59));
SW.out(tl, "#P-h40", at(0.85));
SW.pop(tl, "#P-rl", at(0.86), { x: -30 });
SW.pop(tl, "#P-rk1", at(0.89) + 0.1, { scale: 0.6 }); SW.pop(tl, "#P-rk2", at(0.89) + 0.45, { scale: 0.6 });
""", body="")

SCENES["s2-endgame"] = dict(times="[0, at(0.44), at(0.72)]", ctr=("MUST-KNOW", "1/5"), js="""
WD.cam(tl, "#P-world", [[0, 540, 880, 1.08], [0.0, 1620, 790, 1.0, 1.0], [at(0.44), 1620, 820, 1.03, 0.8], [at(0.72), 1620, 850, 1.0, 0.8]]);
SW.pop(tl, "#P-t1", 0.5, { y: 40 });
SW.pop(tl, "#P-e1a", at(0.16), { x: -30 });
SW.pop(tl, "#P-e1b", at(0.58), { x: -30 });
tl.fromTo("#P-s1st", { opacity: 0, scale: 1.8, rotation: -5 }, { opacity: 1, scale: 1, rotation: -5, duration: 0.25, ease: "back.out(2)" }, at(0.74));
""", body="")

SCENES["s3-loki"] = dict(times="[0, at(0.3), at(0.69)]", ctr=("MUST-KNOW", "2/5"), js="""
WD.cam(tl, "#P-world", [[0, 1620, 850, 1.0], [0.0, 2700, 790, 1.0, 1.0], [at(0.3), 2700, 840, 1.06, 1.0], [at(0.69), 2700, 850, 1.0, 0.8]]);
SW.pop(tl, "#P-t2", 0.5, { y: 40 });
SW.pop(tl, "#P-lk", at(0.12), { scale: 0.6 });
SW.draw(tl, "#P-tr", at(0.3), 0.6);
["#P-br0", "#P-br1", "#P-br2", "#P-br3", "#P-br4"].forEach((s, k) => SW.draw(tl, s, at(0.36) + k * 0.25, 0.7));
SW.pop(tl, "#P-ld", at(0.7), { scale: 0.6 });
SW.glow(tl, "#P-ld", at(0.92), "#3ddc84");
""", body="")

SCENES["s4-ff"] = dict(times="[0, at(0.36), at(0.81)]", ctr=("MUST-KNOW", "3/5"), js="""
WD.cam(tl, "#P-world", [[0, 2700, 850, 1.0], [0.0, 3780, 790, 1.0, 1.0], [at(0.36), 3700, 840, 1.04, 0.8], [at(0.78), 3790, 850, 1.04, 0.7]]);
SW.pop(tl, "#P-t3", 0.5, { y: 40 });
SW.pop(tl, "#P-fr", at(0.36), { scale: 0.6 });
SW.glow(tl, "#P-fr", at(0.6), "#FFC83D");
SW.pop(tl, "#P-dm", at(0.78), { scale: 0.6 });
SW.pop(tl, "#P-dmn", at(0.86), { scale: 0.6 });
""", body="")

SCENES["s5-thunder"] = dict(times="[0, at(0.22), at(0.77)]", ctr=("MUST-KNOW", "4/5"), js="""
WD.cam(tl, "#P-world", [[0, 3790, 850, 1.04], [0.0, 4860, 790, 1.0, 1.0], [at(0.43), 4860, 830, 1.03, 0.8], [at(0.77), 4860, 850, 1.03, 0.6]]);
SW.pop(tl, "#P-t4", 0.45, { y: 40 });
SW.pop(tl, "#P-orb", at(0.22), { scale: 0.7 });
SW.draw(tl, "#P-orbp", at(0.22), 0.9);
SW.pop(tl, "#P-ship", at(0.43), { x: 160, scale: 0.4 });
SW.pop(tl, "#P-shl", at(0.5), { x: -30 });
tl.to("#P-ship b", { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at(0.78));
SW.glow(tl, "#P-ship", at(0.8), "#a78bfa");
""", body="")

SCENES["s6-collect"] = dict(times="[0, at(0.34), at(0.54), at(0.88)]", ctr=("HEROES COLLECTED", "0"), js="""
WD.cam(tl, "#P-world", [[0, 4860, 850, 1.03], [0.0, 5940, 790, 1.0, 1.0], [at(0.3), 5800, 830, 1.04, 0.7], [at(0.52), 5940, 850, 1.04, 0.7], [at(0.84), 5965, 830, 1.0, 0.7]]);
SW.pop(tl, "#P-dc", 0.5, { scale: 0.6 });
[[0, 0.34], [1, 0.54], [2, 0.88]].forEach(([k, f]) => { SW.draw(tl, "#P-st" + k, at(f) - 0.1, 0.4); SW.pop(tl, "#P-hc" + k, at(f) + 0.15, { scale: 0.6 }); });
tl.set("#P-cv", { textContent: "1" }, at(0.34) + 0.3); tl.set("#P-cv", { textContent: "2" }, at(0.54) + 0.3);
tl.set("#P-cv", { textContent: "4" }, at(0.88) + 0.3);
tl.to("#P-cv", { color: "#F2594B", duration: 0.2 }, at(0.88) + 0.3);
""", body="")

SCENES["s7-face"] = dict(times="[0, at(0.27)]", ctr=("MUST-KNOW", "5/5"), js="""
WD.cam(tl, "#P-world", [[0, 5965, 830, 1.0], [0.0, 7020, 790, 1.0, 0.8], [at(0.27), 7020, 800, 1.08, 0.5], [at(0.75), 7020, 830, 1.02, 0.6]]);
SW.pop(tl, "#P-fq", 0.3, { scale: 0.7 });
tl.to("#P-fqq", { opacity: 0, scale: 2.2, duration: 0.25 }, at(0.27) - 0.1);
tl.fromTo("#P-fqa", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at(0.27));
SW.pop(tl, "#P-im", at(0.75), { scale: 0.6 });
""", body="")

SCENES["s8-share"] = dict(times="[0, at(0.48)]", ctr=("MUST-KNOW", "5/5"), js="""
WD.cam(tl, "#P-world", [[0, 7020, 830, 1.02], [0.0, 540, 960, 1.1, 1.2]]);
SW.out(tl, "#P-rl", 0.2); SW.out(tl, "#P-rk1", 0.2); SW.out(tl, "#P-rk2", 0.2); SW.out(tl, "#P-mq", 0.2);
SW.pop(tl, "#P-c1", 0.5, { x: -30 });
SW.pop(tl, "#P-cta", at(0.48), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.6), { scale: 0.6 });
tl.to("#P-sub", { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 }, at(0.9));
tl.set("#P-s1", { display: "none" }, at(0.92)); tl.set("#P-s2", { display: "inline" }, at(0.92));
tl.set("#P-sub", { background: "#3a4466" }, at(0.92));
""", body="""<div class="sw-chip green" id="P-c1" style="left:65px;top:585px;font-size:34px">📤 Marvel wale dost ko bhejo</div>
<div class="sw-cta" id="P-cta" style="top:870px"><div class="q">🍿 Doomsday ready?</div>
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
