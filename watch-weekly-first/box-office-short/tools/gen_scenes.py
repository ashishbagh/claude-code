#!/usr/bin/env python3
"""Writes compositions/*.html for the 3-day box office reel (Watch Weekly First).
Worldwide gross, first 3 days, in Rs crore ($1 = Rs 92). Solid bar = reported actual; 45-degree stripes = trade estimate.
Run from the project dir: python3 tools/gen_scenes.py"""
import json, re

v = json.load(open("video.json"))
HEADS, CH, ORDER = v["headlines"], v["chapters"], v["scenes"]
DUR = {}
try:
    for s in json.load(open("timing_hinglish.json"))["scenes"]:
        DUR[s["id"]] = (s["length"], s["speech"])
except FileNotFoundError:
    pass

W, MAX = 920, 3800.0
px = lambda cr: round(W * cr / MAX)
ROWS = {"ram": 640, "dune": 790, "doom": 940}

def hl(t): return re.sub(r"\*(.+?)\*", r"<i>\1</i>", t)

def row(k, name, sub, val):
    return (f'<div class="bo-row" id="P-r{k}" style="top:{ROWS[k]}px"><div class="nm">{name}<small>{sub}</small></div>'
            f'<div class="val" id="P-v{k}">{val}</div><div class="track"></div>'
            f'<div class="bar" id="P-b{k}" style="background-color:var(--{k})"></div>'
            f'<div class="bar est" id="P-e{k}" style="background-color:var(--{k})"></div>'
            f'<div class="chip" id="P-c{k}"></div></div>')

def world_chart():
    return ('<div class="bo-panel" id="P-panel"></div><div class="bo-ttl" id="P-ttl">WORLDWIDE GROSS · PEHLE 3 DIN · ₹ CRORE</div>'
            + row("ram", "Ramayana", "Diwali", "?") + row("dune", "Dune: Part Three", "18 Dec", "?")
            + row("doom", "Avengers: Doomsday", "17 Dec", "?")
            + '<div class="bo-foot" id="P-foot">Solid = reported · <span style="text-decoration:underline">Stripes = ESTIMATE</span> · $1 = ₹92</div>')

fmt = 'v => "₹" + v.toLocaleString("en-IN")'
# final state helpers for bars revealed in earlier scenes
def set_ram(): return f'tl.set("#P-bram", {{width: {px(388)}}}, 0); tl.set("#P-vram", {{textContent: "₹388"}}, 0); chip(tl, "ram", "ACTUAL", {px(388)+14}, false, 0);\n'
def set_dune(): return f'tl.set("#P-edune", {{width: {px(1750)}}}, 0); tl.set("#P-vdune", {{textContent: "₹1,750"}}, 0); chip(tl, "dune", "ESTIMATE", {px(1750)+14}, true, 0);\n'

HELP = """
function chip(tl, k, txt, x, est, t) {
  const c = document.querySelector("#P-c" + k); c.textContent = txt; c.classList.toggle("est", est); c.style.left = x + "px";
  if (t > 0) SW.pop(tl, "#P-c" + k, t, { x: -20 }); else tl.set("#P-c" + k, { opacity: 1 }, 0);
}
function grow(tl, sel, w, t, d) { tl.fromTo(sel, { width: 0 }, { width: w, duration: d, ease: "power2.out" }, t); }
gsap.set("[id^=P-c]", { opacity: 0 });
SW.count = function (tl, sel, a, b, at, d, fmt) {
  const o = { v: a };
  tl.fromTo(o, { v: a }, { v: b, duration: d, ease: "none", immediateRender: false,
    onUpdate: () => { const e = document.querySelector(sel); if (e) e.textContent = fmt(Math.round(o.v)); } }, at);
};
"""

SCENES = {}
BG = {}

SCENES["s1-hook"] = dict(times="[0, at(0.62)]", chart=False, body="""
<div class="bo-film" id="P-f1" style="top:560px"><div class="th" style="background-image:url(assets/img/doom.jpg);border-color:var(--doom)"></div><div><div class="t">Avengers: Doomsday</div><div class="d">17 DEC · MARVEL</div></div><div class="q">₹?</div></div>
<div class="bo-film" id="P-f2" style="top:710px"><div class="th" style="background-image:url(assets/img/dune.jpg);border-color:var(--dune)"></div><div><div class="t">Dune: Part Three</div><div class="d">18 DEC · HOLLYWOOD</div></div><div class="q">₹?</div></div>
<div class="bo-film" id="P-f3" style="top:860px"><div class="th" style="background-image:url(assets/img/ram.jpg);border-color:var(--ram)"></div><div><div class="t">Ramayana</div><div class="d">DIWALI · INDIA</div></div><div class="q">₹?</div></div>
""", js="""
SW.pop(tl, "#P-f1", at(0.05), {x: -40}); SW.pop(tl, "#P-f2", at(0.15), {x: -40}); SW.pop(tl, "#P-f3", at(0.25), {x: -40});
tl.to("#P-f1 .q, #P-f2 .q, #P-f3 .q", {scale: 1.25, duration: 0.18, yoyo: true, repeat: 1, stagger: 0.12}, at(0.70));
""")

LAYERS = "".join(f'<div class="bo-bg lay" id="P-L{k}" style="background-image:url(assets/img/{k}.jpg);opacity:0"></div>' for k in ["ram", "dune", "doom"])
SCENES["s2-race"] = dict(times="[0, at(0.30), at(0.56), at(0.90)]", pre=LAYERS, js=f"""
tl.set("#P-Lram", {{opacity: 1}}, 0);
tl.to("#P-Ldune", {{opacity: 1, duration: 0.5}}, at(0.29)); tl.to("#P-Ldoom", {{opacity: 1, duration: 0.5}}, at(0.55));
SW.pop(tl, "#P-panel", 0.05, {{scale: 0.97}}); SW.pop(tl, "#P-ttl", 0.1); SW.pop(tl, "#P-rram", 0.15); SW.pop(tl, "#P-rdune", 0.2); SW.pop(tl, "#P-rdoom", 0.25); SW.pop(tl, "#P-foot", 0.3);
grow(tl, "#P-bram", {px(388)}, at(0.15), 0.9); SW.count(tl, "#P-vram", 0, 388, at(0.15), 0.9, {fmt});
chip(tl, "ram", "ACTUAL", {px(388)+14}, false, at(0.24));
grow(tl, "#P-edune", {px(1750)}, at(0.37), 1.0); SW.count(tl, "#P-vdune", 0, 1750, at(0.37), 1.0, {fmt});
chip(tl, "dune", "ESTIMATE", {px(1750)+14}, true, at(0.47));
tl.set("#P-edoom", {{left: {px(2930)}}}, 0);
grow(tl, "#P-bdoom", {px(2930)}, at(0.56), 0.9); SW.count(tl, "#P-vdoom", 0, 2930, at(0.56), 0.9, {fmt});
grow(tl, "#P-edoom", {px(3680)-px(2930)}, at(0.70), 0.8); SW.count(tl, "#P-vdoom", 2930, 3680, at(0.70), 0.8, v => "₹" + v.toLocaleString("en-IN") + "+");
tl.to("#P-bdoom", {{borderRadius: 0, duration: 0.01}}, at(0.70));
SW.pop(tl, "#P-x", at(0.90), {{scale: 0.5}});
tl.to("#P-rdoom", {{scale: 1.03, duration: 0.25, yoyo: true, repeat: 1}}, at(0.90));
""", body='<div class="bo-x" id="P-x" style="left:610px;top:425px">9.5× 💥</div>')

IND = [("doom", "Avengers: Doomsday"), ("ram", "Ramayana"), ("dune", "Dune: Part Three")]
irow = lambda i, k, n: (f'<div class="bo-row" id="P-i{k}" style="top:{640+150*i}px"><div class="nm">{n}</div><div class="val" id="P-iv{k}">₹0</div>'
                       f'<div class="track"></div><div class="bar" id="P-ib{k}" style="background-color:var(--{k})"></div></div>')
SCENES["s3-india"] = dict(times="[0, at(0.68)]", chart=False, body=
    '<div class="bo-panel" id="P-panel"></div><div class="bo-ttl" id="P-ttl">INDIA · DAY 1 · NET · ₹ CRORE (SACNILK)</div>'
    + "".join(irow(i, k, n) for i, (k, n) in enumerate(IND))
    + '<div class="bo-foot">Sab reported numbers · no estimate</div>', js="""
SW.pop(tl, "#P-panel", 0.05, {scale: 0.97}); SW.pop(tl, "#P-ttl", 0.1);
SW.pop(tl, "#P-idoom", 0.15); SW.pop(tl, "#P-iram", 0.22); SW.pop(tl, "#P-idune", 0.29);
""" + f"""
grow(tl, "#P-ibdoom", {round(W*126/140)}, at(0.21), 0.8); SW.count(tl, "#P-ivdoom", 0, 126, at(0.21), 0.8, v => "₹" + v);
grow(tl, "#P-ibram", {round(W*65/140)}, at(0.49), 0.7); SW.count(tl, "#P-ivram", 0, 65, at(0.49), 0.7, v => "₹" + v);
grow(tl, "#P-ibdune", {max(8, round(W*5.85/140))}, at(0.84), 0.4); tl.set("#P-ivdune", {{textContent: "₹5.85"}}, at(0.84));
tl.to("#P-idune", {{x: 10, duration: 0.06, yoyo: true, repeat: 5}}, at(0.86));
""")

SCENES["s4-ask"] = dict(times="[0]", chart=False, body="""
<div class="sw-chip" id="P-c1" style="left:65px;top:560px;font-size:36px">💬 Comment: Doomsday / Dune / Ramayana</div>
<div class="sw-cta" id="P-cta" style="top:760px"><div class="q">🍿 Tum kaunsi dekh rahe ho?</div>
  <div class="sub ig" id="P-sub"><span id="P-s1">+ FOLLOW</span><span id="P-s2">✓ FOLLOWING</span></div>
  <div class="h">WATCH WEEKLY FIRST</div></div>""", js="""
SW.pop(tl, "#P-c1", at(0.05), {x: -30});
SW.pop(tl, "#P-cta", at(0.3), {scale: 0.85});
SW.pop(tl, "#P-sub", at(0.4), {scale: 0.6});
tl.to("#P-sub", {scale: 0.92, duration: 0.1, yoyo: true, repeat: 1}, at(0.8));
tl.set("#P-s1", {display: "none"}, at(0.82)); tl.set("#P-s2", {display: "inline"}, at(0.82));
tl.set("#P-sub", {background: "#3a4466"}, at(0.82));
""")

TPL = """<template>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920"
       data-composition-variables='[{{"id":"T","type":"number","label":"Scene length (s)","default":{T}}},{{"id":"S","type":"number","label":"Narration length (s)","default":{S}}}]'>
   <div class="sw-scene">
    <div class="bo-bg" id="{p}-bg" style="background-image:url(assets/img/{bg}.jpg)"></div>{pre}<div class="bo-shade"></div>
{chart}
{body}
    <div class="hud-tag">{chapter}</div>
{heads}
   </div>
  </div>
  <script>
    (function () {{
      const {{ T, S = T }} = window.__hyperframes.getVariables();
      const tl = gsap.timeline({{ paused: true }});
      const at = (f) => f * S;
{help}
      SW.heads(tl, "{p}", {times}, T);
      tl.fromTo("#{p}-bg", {{scale: 1.06}}, {{scale: 1.0, duration: T, ease: "none"}}, 0);
{js}
      tl.to({{}}, {{ duration: 0.01 }}, T - 0.01);
      window.__timelines["{sid}"] = tl;
    }})();
  </script>
</template>
"""
for sid in ORDER:
    sc = SCENES[sid]; p = sid.split("-")[0]
    T, S = DUR.get(sid, (10.0, 9.5))
    heads = "\n".join(f'    <div class="sw-h" id="{p}-h{i}">{hl(h)}</div>' for i, h in enumerate(HEADS[sid]))
    chart = world_chart() if sc.get("chart", True) else ""
    js = sc["js"].replace(".bo-bg", f"#{p}-bg")
    page = TPL.format(sid=sid, T=T, S=S, chart=chart, body=sc.get("body", ""), chapter=CH[sid], heads=heads, p=p,
                      times=sc["times"], bg=BG.get(sid, "hall"), pre=sc.get("pre", ""), help=HELP, js=js).replace("P-", p + "-")
    open(f"compositions/{sid}.html", "w").write(page)
    print("wrote", sid)
