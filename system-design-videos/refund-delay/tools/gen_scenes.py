#!/usr/bin/env python3
"""Writes compositions/*.html for the Refund reel. Headlines come from video.json "headlines" (*word* = yellow).
Run from the project dir: python3 tools/gen_scenes.py"""
import json
import re

v = json.load(open("video.json"))
HEADS = v["headlines"]
DUR = {}
try:
    for s in json.load(open("timing_hinglish.json"))["scenes"]:
        DUR[s["id"]] = (s["length"], s["speech"])
except FileNotFoundError:
    pass


def hl(text):
    return re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)


def card(i, cls, icon, name, sub="", val="", x=0, y=0, w=None):
    st = f"left:{x}px;top:{y}px;" + (f"width:{w}px;" if w else "")
    return (f'<div class="sw-card {cls}" id="{i}" style="{st}"><div class="ic">{icon}</div><div><div class="nm">{name}</div>'
            + (f'<div class="sb">{sub}</div>' if sub else "") + (f'<div class="vl">{val}</div>' if val else "") + "</div></div>")


def chip(i, cls, text, x, y, extra=""):
    return f'<div class="sw-chip {cls}" id="{i}" style="left:{x}px;top:{y}px;{extra}">{text}</div>'


def arrow(i, d, color="#4DA3FF", dash=False):
    da = 'stroke-dasharray="1 1.2"' if not dash else 'stroke-dasharray="0.03 0.02"'
    return (f'<path id="{i}" d="{d}" pathLength="1" {da} stroke-dashoffset="1.1" fill="none" stroke="{color}" '
            f'stroke-width="6" stroke-linecap="round" marker-end="url(#ah-{color[1:]})" opacity="0"/>')


def svg(paths):
    marks = "".join(f'<marker id="ah-{c}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">'
                    f'<path d="M0,0 L10,5 L0,10 z" fill="#{c}"/></marker>' for c in ["4DA3FF", "2FBF8A", "F59A3C", "FFC83D", "F2594B", "a78bfa"])
    return f'<svg class="sw-svg" viewBox="0 0 1080 1920"><defs>{marks}</defs>{"".join(paths)}</svg>'


SCENES = {}

# ---------------------------------------------------------------- s1: ATM ate ₹2000 → 5 days or ₹100 a day
SCENES["s1-atm"] = dict(times="[0, at(0.39), at(0.88)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/d_atm.jpg)"></div><div class="sw-shade"></div>
""" + chip("P-c1", "red", "📩 −₹2000 debited", 65, 520) + chip("P-c2", "red", "🏧 Cash: ₹0", 65, 615)
  + chip("P-c3", "amber", "⏳ 5 din mein wapas", 65, 710)
  + '<div class="sw-chip yellow" id="P-ct" style="left:65px;top:805px;font-size:52px;padding:14px 28px;border-width:5px">₹<span id="P-n">100</span> / din</div>'
  + chip("P-c4", "green", "🏛️ RBI rule", 65, 940), js="""
SW.cam(tl, "#P-art", [1.12, 70, 0], [1.17, 60, -20], 0, T);
SW.pop(tl, "#P-c1", 0.05, { x: -30 });
SW.pop(tl, "#P-c2", at(0.2), { x: -30 });
SW.pop(tl, "#P-c3", at(0.39), { x: -30 });
SW.pop(tl, "#P-ct", at(0.6), { scale: 0.5 });
SW.count(tl, "#P-n", 100, 500, at(0.66), at(0.86) - at(0.66), (n) => String(Math.round(n / 100) * 100));
SW.pop(tl, "#P-c4", at(0.88), { scale: 0.6 });
""")

# ---------------------------------------------------------------- s2: three rules
def rule(i, cls, icon, name, sub, dl, y):
    return (f'<div class="sw-rule {cls}" id="{i}" style="top:{y}px"><div class="ic">{icon}</div><div class="tx"><div class="nm">{name}</div>'
            f'<div class="sb">{sub}</div></div><div class="dl" id="{i}d">{dl}</div></div>')
SCENES["s2-rules"] = dict(times="[0, at(0.4), at(0.74)]", body="""<div class="sw-dark"></div>"""
  + rule("P-r1", "", "🏧", "ATM", "cash nahi nikla", "5 DIN", 500)
  + rule("P-r2", "", "🏪", "Dukaan pe", "card ya UPI", "5 DIN", 650)
  + rule("P-r3", "g", "👫", "Dost ko UPI", "use mila nahi", "1 DIN", 800)
  + '<div class="sw-chip yellow" id="P-ct" style="left:65px;top:985px;font-size:52px;padding:14px 30px;border-width:5px">⏰ Deadline ke baad: ₹<span id="P-n">100</span></div>'
  + chip("P-c2", "green", "✓ Apne aap account mein", 65, 1120), js="""
SW.pop(tl, "#P-r1", at(0.15), { x: 40 }); SW.pop(tl, "#P-r2", at(0.22), { x: 40 });
SW.pop(tl, "#P-r1d", at(0.34), { scale: 0.4 }); SW.pop(tl, "#P-r2d", at(0.35), { scale: 0.4 });
SW.pop(tl, "#P-r3", at(0.4), { x: 40 });
SW.pop(tl, "#P-r3d", at(0.62), { scale: 0.4 }); SW.glow(tl, "#P-r3", at(0.62), "#2FBF8A");
SW.pop(tl, "#P-ct", at(0.74), { scale: 0.6 });
SW.count(tl, "#P-n", 100, 400, at(0.8), at(0.95) - at(0.8), (n) => String(Math.round(n / 100) * 100));
SW.pop(tl, "#P-c2", at(0.93), { x: -30 });
""")

# ---------------------------------------------------------------- s3: debit ✓ credit ✗ → reconciliation
def led(i, title, rows, x):
    r = "".join(f'<div class="rw" id="{i}{k}"><span>{a}</span><span>{b}</span></div>' for k, (a, b) in enumerate(rows))
    return f'<div class="sw-led" id="{i}" style="left:{x}px"><h5>{title}</h5>{r}</div>'
SCENES["s3-why"] = dict(times="[0, at(0.43), at(0.64)]", body="""<div class="sw-dark"></div>""" + svg([
    arrow("P-a", "M470,580 L600,580", "#4DA3FF")])
  + card("P-b1", "", "🏦", "Tumhara", "bank", x=65, y=520, w=400)
  + card("P-b2", "v", "🏦", "Saamne", "wala bank", x=615, y=520, w=400)
  + chip("P-d1", "green", "① Debit −₹2000 ✓", 65, 680, "font-size:30px")
  + chip("P-d2", "red", "② Credit ✗", 615, 680, "font-size:30px")
  + '<div class="sw-pin" id="P-x" style="left:535px;top:580px;font-size:72px">📶</div><div class="sw-pin" id="P-x2" style="left:535px;top:580px;font-size:90px;color:#F2594B;font-weight:900">✗</div>'
  + led("P-L", "TUMHARA BANK", [("#A17", "−500"), ("#A18", "−150"), ("#A19", "−2000")], 65)
  + led("P-R", "SAAMNE WALA", [("#A17", "+500"), ("#A18", "+150"), ("#A19", "——")], 615)
  + chip("P-ok", "green", "↩️ ₹2000 wapas", 65, 1150, "font-size:40px"), js="""
SW.pop(tl, "#P-b1", at(0.11)); SW.pop(tl, "#P-b2", at(0.15));
SW.pop(tl, "#P-d1", at(0.23), { x: -20 });
SW.draw(tl, "#P-a", at(0.32), 0.4);
SW.pop(tl, "#P-x", at(0.43), { scale: 0.3 });
tl.to("#P-a", { stroke: "#F2594B", duration: 0.2 }, at(0.47));
SW.pop(tl, "#P-x2", at(0.5), { scale: 2.2 });
SW.glow(tl, "#P-b1", at(0.55), "#2FBF8A");
SW.pop(tl, "#P-d2", at(0.64), { x: 20 }); SW.glow(tl, "#P-b2", at(0.64), "#F2594B");
SW.pop(tl, "#P-L", at(0.66), { y: 30 }); SW.pop(tl, "#P-R", at(0.68), { y: 30 });
[["0", 0.78, "ok"], ["1", 0.83, "ok"], ["2", 0.88, "bad"]].forEach(([k, f, c]) => {
  ["#P-L", "#P-R"].forEach((s) => tl.set(s + k, { className: "rw " + c }, at(f)));
});
SW.pop(tl, "#P-ok", at(0.95), { scale: 0.6 });
""")

# ---------------------------------------------------------------- s4: complain: bank, then RBI ombudsman
SCENES["s4-complain"] = dict(times="[0, at(0.24), at(0.44)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/a_bed.jpg)"></div><div class="sw-shade"></div>
""" + chip("P-c0", "red", "📅 Day 7: ₹0 aaya", 65, 500)
  + chip("P-c1", "amber", "① 🏦 Bank mein complaint", 65, 582)
  + chip("P-c2", "red", "⏳ 30 din, hal nahi?", 65, 664)
  + chip("P-c3", "amber", "② 🏛️ RBI Ombudsman", 65, 746)
  + '<div class="sw-chip yellow" id="P-url" style="left:65px;top:836px;font:800 46px/1.1 var(--mono);padding:14px 24px;border-width:5px">cms.rbi.org.in</div>', js="""
SW.cam(tl, "#P-art", [1.2, 110, 190], [1.24, 110, 170], 0, T);
SW.pop(tl, "#P-c0", 0.05, { x: -30 });
SW.pop(tl, "#P-c1", at(0.24), { x: -30 });
SW.pop(tl, "#P-c2", at(0.44), { x: -30 });
SW.pop(tl, "#P-c3", at(0.58), { x: -30 });
SW.pop(tl, "#P-url", at(0.75), { scale: 0.5 });
SW.glow(tl, "#P-url", at(0.9), "#FFC83D");
""")

# ---------------------------------------------------------------- s5: send it to the friend, follow
SCENES["s5-share"] = dict(times="[0, at(0.42)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/c_share.jpg)"></div><div class="sw-shade"></div>
""" + chip("P-c1", "green", "📤 Jiska paisa atka hai, use bhejo", 65, 520, "font-size:32px")
  + """<div class="sw-cta" id="P-cta" style="top:620px"><div class="q">👍 Kaam ki baat?</div>
  <div class="sub ig" id="P-sub"><span id="P-s1">+ FOLLOW</span><span id="P-s2">✓ FOLLOWING</span></div>
  <div class="h">@dsalgo_ai</div></div>""", js="""
SW.cam(tl, "#P-art", [1.12, 0, 0], [1.0, 0, 0], 0, T);
SW.pop(tl, "#P-c1", 0.1, { x: -30 });
SW.pop(tl, "#P-cta", at(0.42), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.55), { scale: 0.6 });
tl.to("#P-sub", { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 }, at(0.85));
tl.set("#P-s1", { display: "none" }, at(0.86)); tl.set("#P-s2", { display: "inline" }, at(0.86));
tl.set("#P-sub", { background: "#3a4466" }, at(0.86));
""")


TPL = """<template>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920"
       data-composition-variables='[{{"id":"T","type":"number","label":"Scene length (s)","default":{T}}},{{"id":"S","type":"number","label":"Narration length (s)","default":{S}}}]'>
   <div class="sw-scene">
{body}
    <div class="sw-top"><span><b>SYSTEM DESIGN</b> · REFUND</span><span>@dsalgo_ai</span></div>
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

for sid, sc in SCENES.items():
    p = sid.split("-")[0]
    T, S = DUR.get(sid, (10.0, 9.5))
    heads = "\n".join(f'    <div class="sw-h" id="{p}-h{i}">{hl(h)}</div>' for i, h in enumerate(HEADS[sid]))
    body = sc["body"].replace("P-", p + "-")
    js = sc["js"].replace("#P-", "#" + p + "-").replace('"P-', '"' + p + "-").replace("#P-", "#" + p + "-")
    js = js.replace('"#P-" +', f'"#{p}-" +')
    page = TPL.format(sid=sid, T=T, S=S, body=body, heads=heads, p=p, times=sc["times"], js=js)
    open(f"compositions/{sid}.html", "w").write(page)
    print("wrote", sid)
