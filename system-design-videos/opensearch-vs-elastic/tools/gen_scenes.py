#!/usr/bin/env python3
"""Writes compositions/*.html for the OpenSearch vs Elasticsearch reel.

One continuous world (assets/world.css): six 1080-px pages side by side, a GSAP camera (WD.cam) moving over it.
Every scene carries the whole world; items revealed in an earlier scene start in their final state, so a pan
back over them looks right. Run from the project dir: python3 tools/gen_scenes.py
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

# ------------------------------------------------------------------ world items: (id, reveal scene, final, html)
# final: "on" = visible once its scene is over, "off" = gone, or "on cls" = visible with extra classes.
ITEMS = []


def it(i, sc, html, final="on"):
    ITEMS.append((i, sc, final, html))


def at_(x, y, extra=""):
    return f'left:{x}px;top:{y}px;{extra}'


# P0: the twins (x 0-1080)
it("t0a", "s1-paradox", '<div class="wi wt teal" id="P-t0a" style="%s">OPENSEARCH // 2021</div>' % at_(95, 700))
it("t0b", "s1-paradox", '<div class="wi wt orange" id="P-t0b" style="%s">ELASTICSEARCH // 2010</div>' % at_(520, 700))

# P1: the fork (x 1080-2160)
for k, (x, lab) in enumerate([(1180, "1.0"), (1330, "5.x"), (1480, "6.x")]):
    it(f"d{k}", "s2-fork", f'<div class="wi w-dot" id="P-d{k}" style="{at_(x - 17, 743)}"></div>')
    it(f"l{k}", "s2-fork", f'<div class="wi w-vl" id="P-l{k}" style="{at_(x - 80, 800)}">{lab}</div>')
it("d3", "s2-fork", '<div class="wi w-dot big" id="P-d3" style="%s"></div>' % at_(1593, 733))
it("l3", "s2-fork", '<div class="wi w-vl" id="P-l3" style="%s;color:#FFC83D">7.10.2</div>' % at_(1540, 800))
it("fa", "s2-fork", '<div class="wi wt green" id="P-fa" style="%s">APACHE 2.0 // COPY + BECHO ✓</div>' % at_(1120, 610))
it("fl", "s2-fork", '<div class="wi wt red" id="P-fl" style="%s">2021 // LICENSE BADLA</div>' % at_(1560, 480))
it("fe", "s2-fork", '<div class="wi wt orange" id="P-fe" style="%s">ELASTICSEARCH 8 · 9</div>' % at_(1800, 570))
it("fo", "s2-fork", '<div class="wi wt teal" id="P-fo" style="%s">OPENSEARCH 1 · 2 · 3</div>' % at_(1800, 930))
it("fw", "s2-fork", '<div class="wi wt yellow" id="P-fw" style="%s">AWS FORK // 7.10.2</div>' % at_(1340, 930))
it("fk", "s2-fork", '<div class="wi w-stamp" id="P-fk" style="%s;color:#2FBF8A;border-color:#2FBF8A;background:rgba(8,44,34,.92)">FORK ✓</div>' % at_(1150, 985))

# P2: the products table (x 2160-3240)
ROWS = [("#1", "Samsung cover"), ("#2", "Boat earbuds"), ("#3", "iPhone 15 case"), ("#4", "Laptop bag"), ("#5", "iPhone 15"), ("#6", "USB cable")]
rows = "".join(f'<div class="r {{c:r{k}}}" id="P-r{k}"><span class="id">{a}</span><span>{b}</span></div>' for k, (a, b) in enumerate(ROWS))
it("q2", "s3-naive", '<div class="wi w-q" id="P-q2" style="%s">🔍 iphone</div>' % at_(2225, 470), "off")
it("sq", "s3-naive", '<div class="wi w-sql" id="P-sq" style="%s">WHERE name LIKE \'%%iphone%%\'</div>' % at_(2225, 476))
it("tb", "s3-naive", f'<div class="wi w-tab" id="P-tb" style="{at_(2225, 580)}"><h4>PRODUCTS // 10,00,00,000</h4>{rows}</div>')
it("sc", "s3-naive", '<div class="wi w-scan" id="P-sc" style="%s"></div>' % at_(2228, 646), "off")
it("lg", "s4-fails", '<div class="wi wt green" id="P-lg" style="%s">LOGIC ✓ // 1000 ROWS</div>' % at_(2620, 476))
it("dt", "s4-fails", '<div class="wi w-dots" id="P-dt" style="%s"></div>' % at_(2160, 500))
it("dl", "s4-fails", '<div class="wi wt yellow" id="P-dl" style="%s">10 CRORE ROWS × 2000 SEARCHES/SEC</div>' % at_(2210, 520))
it("st", "s4-fails", '<div class="wi w-stamp" id="P-st" style="%s">SCALE NAHI KARTA ✗</div>' % at_(2290, 780))

# P3: the inverted index (x 3240-4320)
BOOK = [("case", ["#3", "#91", "#402"]), ("charger", ["#7", "#300"]), ("iphone", ["#3", "#5", "#913"]), ("laptop", ["#4", "#88"]), ("usb", ["#6", "#120"])]
brows = "".join(f'<div class="b {{c:b{k}}}" id="P-b{k}"><span class="wd">{w}</span><span class="ar">→</span>'
                + "".join(f'<span class="pc">{p}</span>' for p in ps) + "</div>" for k, (w, ps) in enumerate(BOOK))
it("lu", "s5-index", '<div class="wi wt violet" id="P-lu" style="%s">LUCENE // INVERTED INDEX</div>' % at_(3305, 470))
it("bk", "s5-index", f'<div class="wi w-book" id="P-bk" style="{at_(3305, 560)}"><h4>📖 WORD → PRODUCTS</h4>{brows}</div>')
it("q3", "s5-index", '<div class="wi w-q" id="P-q3" style="%s">🔍 iphone</div>' % at_(3305, 1000), "off")
it("rd", "s5-index", '<div class="wi wt green" id="P-rd" style="%s">SIRF 3 PRODUCTS PADHE ✓</div>' % at_(3305, 1010))

# P4: shards (x 4320-5400)
SH = [(4385, 560), (4705, 560), (5025, 560), (4545, 770), (4865, 770)]
for k, (x, y) in enumerate(SH):
    it(f"sh{k}", "s5-index", f'<div class="wi w-sh" id="P-sh{k}" style="{at_(x, y)}"><div class="n">🖥️ Shard {k + 1}</div><div class="v">2 CR</div></div>')
it("hq", "s5-index", '<div class="wi w-q" id="P-hq" style="%s">🔍 iphone</div>' % at_(4760, 1000))
it("ht", "s5-index", '<div class="wi wt yellow" id="P-ht" style="%s">10 CRORE → 5 SHARDS</div>' % at_(4385, 470))

# P5: compare (x 5400-6480)
L = [("LICENSE", "Apache 2.0"), ("MALIK", "Linux Foundation"), ("CLOUD", "AWS managed"), ("FEATURES", "Sab open source"), ("QUERY", "PPL")]
R = [("LICENSE", "AGPL · SSPL · ELv2"), ("MALIK", "Elastic (company)"), ("CLOUD", "Elastic Cloud"), ("FEATURES", "Kai features paid"), ("QUERY", "ES|QL")]
it("co", "s6-diff", '<div class="wi w-col os" id="P-co" style="%s">OpenSearch</div>' % at_(5465, 470))
it("ce", "s6-diff", '<div class="wi w-col es" id="P-ce" style="%s">Elasticsearch</div>' % at_(5955, 470))
for k in range(5):
    y = 570 + k * 102
    it(f"cl{k}", "s6-diff", f'<div class="wi w-cell" id="P-cl{k}" style="{at_(5465, y)}"><div class="k">{L[k][0]}</div><div class="v">{L[k][1]}</div></div>')
    it(f"cr{k}", "s6-diff", f'<div class="wi w-cell" id="P-cr{k}" style="{at_(5955, y)}"><div class="k">{R[k][0]}</div><div class="v">{R[k][1]}</div></div>')

# P6: the story (x 6480-7560)
EV = [("e0", "SHURUAAT", "🍳 Wife ki recipes ke liye search", "violet"), ("e1", "2010", "🔍 Elasticsearch open source", "orange"),
      ("e2", "2019", "⚖️ Elastic vs Amazon: naam ka case", "red"), ("e3", "2022", "✂️ AWS ne naam hataya: OpenSearch", "green")]
for k, (i, y_, t_, c_) in enumerate(EV):
    it(i, "s7-story", f'<div class="wi w-ev {c_}" id="P-{i}" style="{at_(6545, 560 + k * 135)}"><span class="y">{y_}</span><span class="t">{t_}</span></div>')

# P7: the interview answer (x 7560-8640)
it("a0", "s8-answer", '<div class="wi wt yellow" id="P-a0" style="%s">🎤 INTERVIEW ANSWER</div>' % at_(7625, 530))
it("a1", "s8-answer", '<div class="wi w-dec os" id="P-a1" style="%s"><div class="if">☁️ AWS pe ho + pure Apache license</div></div>' % at_(7625, 620))
it("a1t", "s8-answer", '<div class="wi w-then os" id="P-a1t" style="%s">→ OpenSearch</div>' % at_(7660, 690))
it("a2", "s8-answer", '<div class="wi w-dec es" id="P-a2" style="%s"><div class="if">✨ Naye features + Elastic Cloud</div></div>' % at_(7625, 815))
it("a2t", "s8-answer", '<div class="wi w-then es" id="P-a2t" style="%s">→ Elasticsearch</div>' % at_(7660, 885))
it("a3", "s8-answer", '<div class="wi wt violet" id="P-a3" style="%s">📖 ANDAR ENGINE DONO KA: LUCENE</div>' % at_(7625, 1020))

# extra classes on rows inside cards (final state once their scene is over)
EXTRA = {"r2": ("s3-naive", "m"), "r4": ("s3-naive", "m"), "b2": ("s5-index", "hit")}

# SVG paths (id, scene, d, colour, width)
PATHS = [("tl", "s7-story", "M6580,600 L6580,1000", "#3a4a7a", 6), ("p0", "s2-fork", "M1150,760 L1620,760", "#cdd6ee", 10),
         ("p1", "s2-fork", "M1620,760 C1720,760 1760,640 1860,640 L2130,640", "#F59A3C", 10),
         ("p2", "s2-fork", "M1620,760 C1720,760 1760,900 1860,900 L2130,900", "#2dd4bf", 10)]
HUB = (4880, 1000)
for k, (x, y) in enumerate(SH):
    PATHS.append((f"y{k}", "s5-index", f"M{HUB[0]},{HUB[1]} L{x + 145},{y + 118}", "#FFC83D", 5))


def world(cur):
    ci = ORDER.index(cur)
    done = lambda sc: ORDER.index(sc) < ci
    parts = ['<div class="w-img" style="left:0;top:0;width:1080px;height:1920px;background-image:url(assets/img/twins.jpg)"></div>',
             '<div class="w-road"></div>']
    svg = []
    for i, sc, col, d_, w in [(a, b, d, c, e) for a, b, c, d, e in PATHS]:
        off = 0 if done(sc) else 1.1
        svg.append(f'<path id="P-{i}" d="{d_}" pathLength="1" stroke-dasharray="1 1.2" style="stroke-dashoffset:{off}" fill="none" '
                   f'stroke="{col}" stroke-width="{w}" stroke-linecap="round"/>')
    parts.append(f'<svg class="w-svg" viewBox="0 0 8640 1920">{"".join(svg)}</svg>')
    for i, sc, final, html in ITEMS:
        if done(sc):
            cls = "" if final == "off" else final
            html = html.replace('class="wi ', f'class="wi {cls} ', 1)
        parts.append(html)
    w = "\n".join(parts)
    for k, (sc, cls) in EXTRA.items():
        w = w.replace("{c:%s}" % k, cls if done(sc) else "")
    return re.sub(r"\{c:\w+\}", "", w)


def hl(text):
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


SEARCHES = 'SW.count(tl, "#P-cv", 2004, 2061, 0, T, WD.inr);'
SCENES = {}

SCENES["s1-paradox"] = dict(times="[0, at(0.42), at(0.83), at(0.96)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 540, 960, 1.2], [0.05, 540, 950, 1.26, at(0.4)], [at(0.42), 660, 940, 1.32, 0.9], [at(0.70), 420, 940, 1.32, 0.8], [at(0.85), 540, 960, 1.14, 0.7], [at(0.95), 540, 950, 1.17, 0.5]]);
tl.fromTo("#P-iq", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, 0.05);
SW.out(tl, "#P-iq", at(0.40));
SW.pop(tl, "#P-t0b", at(0.50), { scale: 0.6 });
SW.pop(tl, "#P-t0a", at(0.72), { scale: 0.6 });
SW.pop(tl, "#P-c1", at(0.43), { x: -30 });
SW.out(tl, "#P-c1", at(0.81));
tl.fromTo("#P-no", { opacity: 0, scale: 1.8, rotation: -8 }, { opacity: 1, scale: 1, rotation: -8, duration: 0.25, ease: "back.out(2)" }, at(0.85));
SW.pop(tl, "#P-c2", at(0.89), { x: -30 });
""" + SEARCHES, body="""
""" + '<div class="sw-iq" id="P-iq"><label>🎤 INTERVIEWER NE PUCHA:</label><div>"OpenSearch ya Elasticsearch?"</div></div>'
    + '<div class="sw-chip yellow" id="P-c1" style="left:65px;top:1010px">📋 2021 · AWS ne copy kiya</div>'
    + '<div class="sw-stamp" id="P-no" style="left:110px;top:930px;font-size:96px">CHORI? NAHI ✗</div>'
    + '<div class="sw-chip green" id="P-c2" style="left:65px;top:1085px">⚖️ Bilkul legal ✓</div>')

SCENES["s2-fork"] = dict(times="[0, at(0.42), at(0.8)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 540, 950, 1.17], [0.0, 1380, 780, 1.05, 1.0], [at(0.42), 1640, 760, 1.05, 0.9], [at(0.78), 1660, 820, 1.05, 0.8], [at(0.92), 1620, 780, 0.95, 0.7]]);
SW.draw(tl, "#P-p0", 0.5, at(0.25));
["#P-d0", "#P-d1", "#P-d2"].forEach((s, k) => SW.pop(tl, s, 0.6 + k * 0.45, { scale: 0.3 }));
["#P-l0", "#P-l1", "#P-l2"].forEach((s, k) => SW.pop(tl, s, 0.7 + k * 0.45));
SW.pop(tl, "#P-d3", at(0.18), { scale: 0.3 }); SW.pop(tl, "#P-l3", at(0.18));
SW.pop(tl, "#P-fa", at(0.27), { y: 20 });
SW.pop(tl, "#P-fl", at(0.42), { scale: 0.6 });
SW.draw(tl, "#P-p1", at(0.5), 0.8); SW.pop(tl, "#P-fe", at(0.58));
SW.pop(tl, "#P-fw", at(0.8), { scale: 0.6 });
SW.draw(tl, "#P-p2", at(0.82), 0.8); SW.pop(tl, "#P-fo", at(0.88));
tl.fromTo("#P-fk", { opacity: 0, scale: 1.8, rotation: -6 }, { opacity: 1, scale: 1, rotation: -6, duration: 0.25, ease: "back.out(2)" }, at(0.93));
""" + SEARCHES, body="")

SCENES["s3-naive"] = dict(times="[0, at(0.27), at(0.6)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 1620, 780, 0.95], [0.0, 2700, 780, 1.0, 1.0], [at(0.27), 2600, 700, 1.1, 0.8], [at(0.6), 2700, 790, 1.0, 0.8]]);
SW.pop(tl, "#P-tb", 0.6, { y: 40 });
SW.pop(tl, "#P-q2", at(0.27), { scale: 0.6 });
SW.out(tl, "#P-q2", at(0.62)); SW.pop(tl, "#P-sq", at(0.65), { scale: 0.7 });
SW.fadeIn(tl, "#P-sc", at(0.78), 0.15);
tl.to("#P-sc", { y: 70 * 5, duration: T - at(0.78) - 0.25, ease: "none" }, at(0.78));
tl.set("#P-r2", { className: "r m" }, at(0.78) + (T - at(0.78) - 0.25) * 2 / 5);
tl.set("#P-r4", { className: "r m" }, at(0.78) + (T - at(0.78) - 0.25) * 4 / 5);
SW.out(tl, "#P-sc", T - 0.25, 0.2);
""" + SEARCHES, body="")

SCENES["s4-fails"] = dict(times="[0, at(0.37), at(0.58)]", ctr=("ROWS READ/SEC", "1,000"), js="""
WD.cam(tl, "#P-world", [[0, 2700, 790, 1.0], [at(0.16), 2700, 800, 0.88, 1.0], [at(0.56), 2700, 800, 1.0, 0.8], [at(0.88), 2720, 830, 1.05, 0.5]]);
SW.pop(tl, "#P-lg", 0.1, { scale: 0.6 });
SW.out(tl, "#P-lg", at(0.17));
SW.fadeIn(tl, "#P-dt", at(0.18), 0.6); SW.out(tl, "#P-sq", at(0.18)); SW.pop(tl, "#P-dl", at(0.37));
SW.count(tl, "#P-cv", 1000, 100000000, at(0.18), at(0.37) - at(0.18), WD.big);
SW.count(tl, "#P-cv", 100000000, 200000000000, at(0.4), at(0.62) - at(0.4), WD.big);
tl.to("#P-cv", { color: "#F2594B", duration: 0.2 }, at(0.6));
tl.fromTo("#P-st", { opacity: 0, scale: 1.8, rotation: -6 }, { opacity: 1, scale: 1, rotation: -6, duration: 0.25, ease: "back.out(2)" }, at(0.89));
""", body="")

SCENES["s5-index"] = dict(times="[0, at(0.28), at(0.62), at(0.77)]", ctr=("ROWS READ/SEARCH", "10 CR"), js="""
WD.cam(tl, "#P-world", [[0, 2720, 830, 1.05], [0.0, 3780, 790, 1.0, 1.0], [at(0.39), 3780, 800, 1.05, 0.8], [at(0.56), 3760, 850, 1.1, 0.7], [at(0.75), 4860, 790, 1.0, 1.0]]);
SW.pop(tl, "#P-lu", 0.5, { scale: 0.6 });
SW.pop(tl, "#P-bk", 0.8, { y: 40 });
SW.pop(tl, "#P-q3", at(0.58), { scale: 0.6 });
tl.to("#P-q3", { y: -(1000 - 822), x: 560, scale: 0.8, duration: 0.45, ease: "power2.inOut" }, at(0.58) + 0.3);
SW.out(tl, "#P-q3", at(0.66) + 0.2, 0.2);
tl.set("#P-b2", { className: "b hit" }, at(0.66));
SW.pop(tl, "#P-rd", at(0.67), { scale: 0.6 });
SW.count(tl, "#P-cv", 100000000, 3, at(0.66), 0.35, WD.big);
SW.pop(tl, "#P-ht", at(0.77) + 0.3, { scale: 0.6 });
[0, 1, 2, 3, 4].forEach((k) => SW.pop(tl, "#P-sh" + k, at(0.79) + k * 0.1, { scale: 0.5 }));
SW.pop(tl, "#P-hq", at(0.86), { scale: 0.6 });
[0, 1, 2, 3, 4].forEach((k) => SW.draw(tl, "#P-y" + k, at(0.9), 0.4));
[0, 1, 2, 3, 4].forEach((k) => SW.glow(tl, "#P-sh" + k, at(0.9) + 0.4, "#2FBF8A"));
""", body="")

SCENES["s6-diff"] = dict(times="[0, at(0.10), at(0.66), at(0.8)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 4860, 790, 1.0], [0.0, 5940, 790, 1.0, 1.0], [at(0.12), 5720, 780, 1.08, 0.8], [at(0.40), 6160, 780, 1.08, 0.8], [at(0.8), 5940, 800, 1.0, 0.7]]);
SW.pop(tl, "#P-co", 0.5); SW.pop(tl, "#P-ce", 0.7);
SW.pop(tl, "#P-cl0", at(0.1), { x: -30 }); SW.pop(tl, "#P-cl1", at(0.25), { x: -30 }); SW.pop(tl, "#P-cl2", at(0.36), { x: -30 });
SW.pop(tl, "#P-cr0", at(0.40) + 0.6, { x: 30 }); SW.pop(tl, "#P-cr1", at(0.58), { x: 30 }); SW.pop(tl, "#P-cr2", at(0.62), { x: 30 });
SW.pop(tl, "#P-cl3", at(0.68), { x: -30 }); SW.pop(tl, "#P-cr3", at(0.68), { x: 30 });
tl.set("#P-cr3", { className: "wi w-cell bad" }, at(0.68) + 0.3); tl.set("#P-cl3", { className: "wi w-cell good" }, at(0.68) + 0.3);
SW.pop(tl, "#P-cl4", at(0.94), { x: -30 }); SW.pop(tl, "#P-cr4", at(0.94), { x: 30 });
""" + SEARCHES, body="")

SCENES["s7-story"] = dict(times="[0, at(0.51), at(0.76)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 5940, 800, 1.0], [0.0, 7020, 780, 1.0, 1.0], [at(0.27), 7020, 770, 1.03, 0.8], [at(0.51), 7020, 795, 1.02, 0.8], [at(0.76), 7020, 805, 1.0, 0.8]]);
SW.draw(tl, "#P-tl", 0.4, T * 0.9);
SW.pop(tl, "#P-e0", at(0.12), { x: -30 });
SW.pop(tl, "#P-e1", at(0.42), { x: -30 });
SW.pop(tl, "#P-e2", at(0.52), { x: -30 });
SW.pop(tl, "#P-e3", at(0.78), { x: -30 });
""" + SEARCHES, body="")

SCENES["s8-answer"] = dict(times="[0, at(0.14), at(0.47), at(0.79)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 7020, 805, 1.0], [0.0, 8100, 780, 1.0, 1.0], [at(0.36), 8100, 770, 1.03, 0.6], [at(0.66), 8100, 800, 1.03, 0.6], [at(0.88), 8100, 810, 1.0, 0.6]]);
SW.pop(tl, "#P-a0", 0.5, { scale: 0.6 });
SW.pop(tl, "#P-a1", at(0.14), { x: -30 });
SW.pop(tl, "#P-a1t", at(0.40), { scale: 0.6 });
SW.pop(tl, "#P-a2", at(0.47), { x: 30 });
SW.pop(tl, "#P-a2t", at(0.70), { scale: 0.6 });
SW.pop(tl, "#P-a3", at(0.80), { scale: 0.6 });
""" + SEARCHES, body="")

SCENES["s9-share"] = dict(times="[0, at(0.6)]", ctr=("LIVE SEARCHES/SEC", "2,004"), js="""
WD.cam(tl, "#P-world", [[0, 8100, 810, 1.0], [0.0, 540, 960, 1.14, 1.6]]);
SW.out(tl, "#P-t0a", 0.2); SW.out(tl, "#P-t0b", 0.2);
SW.pop(tl, "#P-c1", 0.6, { x: -30 });
SW.pop(tl, "#P-cta", at(0.6), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.68), { scale: 0.6 });
tl.to("#P-sub", { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 }, at(0.9));
tl.set("#P-s1", { display: "none" }, at(0.92)); tl.set("#P-s2", { display: "inline" }, at(0.92));
tl.set("#P-sub", { background: "#3a4466" }, at(0.92));
""" + SEARCHES, body="""<div class="sw-chip green" id="P-c1" style="left:65px;top:480px;font-size:32px">📤 Search engine chun rahi team ko bhejo</div>
<div class="sw-cta" id="P-cta" style="top:850px"><div class="q">👍 Kaam ki baat?</div>
  <div class="sub ig" id="P-sub"><span id="P-s1">+ FOLLOW</span><span id="P-s2">✓ FOLLOWING</span></div>
  <div class="h">@dsalgo_ai</div></div>""")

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
