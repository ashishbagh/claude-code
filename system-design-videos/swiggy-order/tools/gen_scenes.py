#!/usr/bin/env python3
"""Writes compositions/*.html for the Swiggy reel. Headlines come from video.json "headlines" (*word* = yellow).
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

# ---------------------------------------------------------------- s1: the moment, the myth, the question
SCENES["s1-hook"] = dict(times="[0, at(0.33), at(0.69)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/a_priya.jpg)"></div>
<div class="sw-art" id="P-art2" style="background-image:url(assets/img/e_handover.jpg);opacity:0"></div>
<div class="sw-shade"></div>
<div class="sw-phone" id="P-ph" style="left:596px;top:600px"><div class="scr"><div class="notch"></div>
  <div class="bar">🛒 Cart</div>
  <div class="pane"><div class="dish"><div class="pic">🍛</div><div><div class="dn">Chicken Biryani</div><div class="dp">₹249</div></div></div>
    <div class="row"><span>Bill total</span><b>₹249</b></div>
    <div class="btn" id="P-btn">Place Order</div></div>
  <div class="done" id="P-done"><div class="tk">✓</div><div class="t1">Order placed</div><div class="t2">#4521 · 11:00 PM</div></div>
</div></div>
""" + chip("P-c1", "amber", "🛵 Rider turant?", 65, 560) + '<div class="sw-stamp" id="P-no" style="left:250px;top:760px">NAHI ✗</div>'
  + chip("P-c2", "green", "🍛 Biryani pack", 65, 560) + chip("P-c3", "green", "🛵 Raju aaya", 65, 660)
  + chip("P-c4", "yellow", "⏱ Same minute!", 65, 760), js="""
SW.cam(tl, "#P-art", [1.0, 0, 0], [1.12, 40, -30], 0, at(0.66));
SW.pop(tl, "#P-ph", 0.25, { x: 60 });
tl.to("#P-btn", { scale: 0.92, background: "#25a072", duration: 0.12, yoyo: true, repeat: 1 }, at(0.2));
SW.fadeIn(tl, "#P-done", at(0.23), 0.25);
SW.pop(tl, "#P-c1", at(0.36));
SW.out(tl, "#P-ph", at(0.54));
tl.fromTo("#P-no", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, at(0.595));
SW.out(tl, "#P-c1", at(0.66)); SW.out(tl, "#P-no", at(0.68));
SW.fadeIn(tl, "#P-art2", at(0.69), 0.45);
SW.cam(tl, "#P-art2", [1.15, 0, 0], [1.02, 0, 0], at(0.69), T);
SW.pop(tl, "#P-c2", at(0.86), { x: -40 }); SW.pop(tl, "#P-c3", at(0.88), { x: -40 }); SW.pop(tl, "#P-c4", at(0.93), { scale: 1.3 });
""")

# ---------------------------------------------------------------- s2: place order → server → payment, DB → tablet
SCENES["s2-order"] = dict(times="[0, at(0.19), at(0.64)]", body="""<div class="sw-dark"></div>""" + svg([
    arrow("P-a1", "M540,1120 L540,1068"),
    arrow("P-a2", "M470,950 L300,880", "#F59A3C"),
    arrow("P-a3", "M610,950 L780,900", "#2FBF8A"),
    arrow("P-a4", "M540,940 L540,712", "#FFC83D"),
]) + card("P-phone", "", "📱", "Priya ka phone", "Place Order", x=340, y=1120)
  + card("P-srv", "o", "🖥️", "Swiggy server", "order service", x=340, y=950)
  + card("P-pay", "y", "💳", "Payment", "", "₹249 ✓", x=65, y=730, w=390)
  + card("P-db", "g", "🗄️", "Orders DB", "", "#4521 PLACED", x=625, y=730, w=390)
  + """<div class="sw-ring" id="P-ring" style="left:310px;top:472px;width:460px;height:236px"></div>
<div class="sw-tab" id="P-tab" style="left:320px;top:482px"><div class="in"><div class="k">🔔 NEW ORDER #4521</div>
 <div class="o">1× Chicken Biryani</div><div class="a">ACCEPT</div></div></div>
<div class="sw-pkt" id="P-pk">ORDER #4521</div>""", js="""
SW.pop(tl, "#P-phone", 0.05);
SW.draw(tl, "#P-a1", at(0.17), 0.3); SW.packet(tl, "#P-pk", 760, 1150, 760, 1000, at(0.17), 0.7);
SW.pop(tl, "#P-srv", at(0.2)); SW.glow(tl, "#P-srv", at(0.28), "#F26B1D");
SW.draw(tl, "#P-a2", at(0.45), 0.35); SW.pop(tl, "#P-pay", at(0.47));
SW.draw(tl, "#P-a3", at(0.6), 0.35); SW.pop(tl, "#P-db", at(0.62));
SW.draw(tl, "#P-a4", at(0.66), 0.45); SW.pop(tl, "#P-tab", at(0.71), { y: -20 });
SW.ring(tl, "#P-ring", at(0.73), 4, 0.45);
tl.to("#P-tab", { rotation: 1.5, duration: 0.06, yoyo: true, repeat: 9 }, at(0.74));
""")

# ---------------------------------------------------------------- s3: prep-time estimate in the kitchen
SCENES["s3-prep"] = dict(times="[0, at(0.6), at(0.9)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/b_kitchen.jpg)"></div><div class="sw-shade"></div>
""" + card("P-ml", "v", "🧠", "Swiggy ka andaaza", "kitna time lagega?", x=65, y=500, w=560)
  + chip("P-c1", "", "🍛 Dish: Biryani", 380, 760) + chip("P-c2", "", "🥡 1 item", 65, 900)
  + chip("P-c3", "amber", "🧾 3 orders pehle se", 420, 1060)
  + '<div class="sw-chip yellow" id="P-big" style="left:250px;top:820px;font-size:96px;padding:22px 46px;border-width:5px">⏱ <span id="P-n">0</span> MIN</div>', js="""
SW.cam(tl, "#P-art", [1.0, 0, -120], [1.1, -20, -200], 0, T);
SW.pop(tl, "#P-ml", at(0.16), { x: -40 });
SW.pop(tl, "#P-c1", at(0.42)); SW.pop(tl, "#P-c2", at(0.53)); SW.pop(tl, "#P-c3", at(0.63));
SW.out(tl, "#P-c1", at(0.8)); SW.out(tl, "#P-c2", at(0.8)); SW.out(tl, "#P-c3", at(0.8)); SW.out(tl, "#P-ml", at(0.8));
SW.pop(tl, "#P-big", at(0.8), { scale: 0.6 });
SW.count(tl, "#P-n", 0, 15, at(0.8), at(0.95) - at(0.8), (n) => String(n));
""")

# ---------------------------------------------------------------- s4: send the rider now? 11 minutes standing
U = 634 / 15  # px per minute on the timeline track
SCENES["s4-wait"] = dict(times="[0, at(0.44)]", body=f"""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/c_wait.jpg)"></div><div class="sw-shade"></div>
<div class="sw-tl" id="P-tl" style="top:930px"><h5>MINUTE BY MINUTE</h5>
 <div class="lane"><div class="lb">🍛 Khana</div><div class="track"><div class="bar" id="P-b1" style="left:0;width:{15*U:.0f}px;background:#F59A3C">banega · 15 min</div></div></div>
 <div class="lane"><div class="lb">🛵 Rider</div><div class="track"><div class="bar" id="P-b2" style="left:0;width:{4*U:.0f}px;background:#4DA3FF">4 min</div>
   <div class="bar hatch" id="P-b3" style="left:{4*U:.0f}px;width:{11*U:.0f}px">khada · 11 min ✗</div></div></div>
 <div class="ax"><span style="left:0">0</span><span style="left:{4*U:.0f}px">4</span><span style="left:{9*U:.0f}px">9</span><span style="left:{15*U - 20:.0f}px">15</span></div>
</div>""" + chip("P-c1", "red", "⌚ 11 min khada ✗", 65, 520) + chip("P-c2", "amber", "📦 1 aur order ho jaata", 65, 520), js="""
SW.cam(tl, "#P-art", [1.08, 0, -60], [1.16, -30, -90], 0, T);
SW.pop(tl, "#P-tl", 0.1);
tl.fromTo("#P-b1", { scaleX: 0 }, { scaleX: 1, duration: at(0.35), ease: "none" }, 0.2);
tl.fromTo("#P-b2", { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.out" }, at(0.2));
tl.fromTo("#P-b3", { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.out" }, at(0.44));
SW.pop(tl, "#P-c1", at(0.46)); SW.out(tl, "#P-c1", at(0.66));
SW.pop(tl, "#P-c2", at(0.68));
""")

# ---------------------------------------------------------------- s5: wait, riders ping locations, pick Raju at minute 9
RIDERS = [("r1", 190, 600), ("r2", 870, 640), ("r3", 820, 1010), ("r4", 240, 1150), ("raju", 330, 980), ("r5", 640, 1180)]
roads = "".join(f'<path d="{d}" stroke="#24345f" stroke-width="{w}" fill="none" stroke-linecap="round"/>' for d, w in [
    ("M-20,700 L1100,660", 26), ("M-20,1060 L1100,1110", 26), ("M300,460 L360,1300", 22), ("M760,460 L700,1300", 22),
    ("M-20,880 C300,860 600,900 1100,860", 16), ("M120,460 L1000,1300", 12)])
SCENES["s5-assign"] = dict(times="[0, at(0.15), at(0.59)]", body=f"""<div class="sw-dark"></div>
<svg class="sw-map" viewBox="0 0 1080 1920">{roads}
 <path id="P-route" d="M330,980 C335,900 420,860 540,790" pathLength="1" stroke-dasharray="0.04 0.025" stroke-dashoffset="0"
   fill="none" stroke="#2FBF8A" stroke-width="8" stroke-linecap="round" opacity="0"/></svg>
<div class="sw-pin" id="P-rest" style="left:540px;top:770px">🍛</div>
""" + "".join(f'<div class="sw-ping" id="P-p{i}" style="left:{x}px;top:{y}px"></div><div class="sw-rider{" me" if n == "raju" else ""}" id="P-{n}" style="left:{x}px;top:{y}px">🛵</div>'
              for i, (n, x, y) in enumerate(RIDERS))
  + '<div class="sw-clock" id="P-clk">⏱ MIN <span id="P-m">0</span></div>'
  + chip("P-k1", "", "📍 har kuch sec: location", 300, 1200 - 50)
  + chip("P-c1", "green", "Raju · 1.2 km", 120, 870 - 10) + chip("P-c2", "green", "⏱ 6 min ✓", 560, 940)
  + card("P-ok", "g", "✅", "Order → Raju", "#4521 assigned", x=340, y=1110), js="""
SW.pop(tl, "#P-rest", 0.05, { scale: 0.4 }); SW.pop(tl, "#P-clk", 0.1);
SW.count(tl, "#P-m", 0, 9, 0.2, at(0.42) - 0.2, (n) => String(n));
const R = """ + json.dumps(RIDERS) + """;
R.forEach(([n, x, y], i) => {
  SW.pop(tl, "#P-" + n, at(0.15) + i * 0.08, { scale: 0.3 });
  for (let k = 0; k < 5; k++) {
    const t0 = at(0.17) + i * 0.13 + k * 0.95;
    if (t0 > at(0.6)) break;
    tl.fromTo("#P-p" + i, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 2.2, duration: 0.8 }, t0);
    if (n !== "raju") tl.to("#P-" + n, { x: "+=" + ((i * 37 + k * 23) % 30 - 15), y: "+=" + ((i * 19 + k * 41) % 30 - 15), duration: 0.4 }, t0);
  }
});
SW.pop(tl, "#P-k1", at(0.17)); SW.out(tl, "#P-k1", at(0.56));
R.forEach(([n]) => { if (n !== "raju") tl.to("#P-" + n, { opacity: 0.25, duration: 0.3 }, at(0.58)); });
tl.to("#P-raju", { scale: 1.35, duration: 0.3, ease: "back.out(2)" }, at(0.59));
tl.set("#P-route", { opacity: 1 }, at(0.6)); tl.fromTo("#P-route", { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, at(0.6));
SW.pop(tl, "#P-c1", at(0.62)); SW.pop(tl, "#P-c2", at(0.79));
SW.pop(tl, "#P-ok", at(0.9));
tl.to("#P-raju", { x: 120, y: -120, duration: T - at(0.9), ease: "none" }, at(0.9));
""")

# ---------------------------------------------------------------- s6: minute 15, both ready → name the concept
SCENES["s6-jit"] = dict(times="[0, at(0.42), at(0.74)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/e_handover.jpg)"></div><div class="sw-shade"></div>
""" + chip("P-c1", "green", "🍛 Pack ✓", 65, 520) + chip("P-c2", "green", "🛵 Raju ✓", 470, 520)
  + chip("P-c3", "green", "⌚ Rider wait: 0 min", 65, 620) + chip("P-c4", "green", "🔥 Biryani garam", 65, 720)
  + """<div class="sw-concept" id="P-cc" style="top:500px"><div class="k">ISE KEHTE HAIN</div>
  <div class="t">Just In Time Assignment</div><div class="s">Rider ko tab bhejo, jab khana ready hone wala ho.</div></div>
<div class="sw-formula" id="P-f" style="top:860px">delivery = max(<b>prep 15</b>, <b>wait 9 + ride 6</b>)<br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ <em>ghar tak ka raasta</em></div>""", js="""
SW.cam(tl, "#P-art", [1.12, 0, 0], [1.0, 0, 0], 0, T);
SW.pop(tl, "#P-c1", at(0.1), { x: -30 }); SW.pop(tl, "#P-c2", at(0.26), { x: 30 });
SW.pop(tl, "#P-c3", at(0.42)); SW.pop(tl, "#P-c4", at(0.57));
["#P-c1", "#P-c2", "#P-c3", "#P-c4"].forEach((s) => SW.out(tl, s, at(0.72)));
SW.pop(tl, "#P-cc", at(0.74), { scale: 0.85 });
SW.pop(tl, "#P-f", at(0.84));
""")

# ---------------------------------------------------------------- s7: part-2 question (GPS points vs smooth bike)
PTS = [(140, 1170), (260, 1120), (390, 1135), (520, 1085), (650, 1100), (780, 1050)]
SCENES["s7-next"] = dict(times="[0, at(0.26), at(0.85)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/d_ride.jpg)"></div><div class="sw-shade"></div>
<div class="sw-tl" id="P-map" style="top:990px;height:250px;padding:0"></div>
<svg class="sw-svg" style="z-index:8" viewBox="0 0 1080 1920"><path id="P-path" d="M140,1170 C230,1120 300,1150 390,1135 S520,1080 650,1100 S760,1060 800,1045"
 fill="none" stroke="#5b6fa8" stroke-width="10" stroke-linecap="round" opacity="0"/></svg>
""" + "".join(f'<div class="sw-ping" id="P-g{i}" style="left:{x}px;top:{y}px;width:28px;height:28px;margin:-14px 0 0 -14px;background:#4DA3FF;border-color:#fff;z-index:9"></div>'
              for i, (x, y) in enumerate(PTS))
  + '<div class="sw-rider me" id="P-bike" style="left:140px;top:1170px;z-index:10">🛵</div>'
  + chip("P-q", "yellow", "?", 820, 1000, "font-size:56px")
  + '''<div class="sw-cta" id="P-cta"><div class="q">👍 Pasand aaya?</div>
  <div class="sub" id="P-sub"><span id="P-s1">▶ SUBSCRIBE</span><span id="P-s2">✓ SUBSCRIBED</span></div>
  <div class="h">@dsalgo_ai</div></div>'''
  + chip("P-cm", "yellow", "💬 Comment: PART 2", 200, 850, "font-size:44px;padding:16px 34px"), js="""
SW.cam(tl, "#P-art", [1.05, 0, -40], [1.15, 30, -70], 0, T);
SW.fadeIn(tl, "#P-map", 0.1, 0.3); tl.to("#P-path", { opacity: 1, duration: 0.3 }, 0.15);
SW.fadeIn(tl, "#P-bike", 0.2, 0.2);
const G = """ + json.dumps(PTS) + """;
G.forEach(([x, y], i) => {           // discrete GPS fixes: the bike jumps from point to point
  const t0 = 0.3 + i * (at(0.24) - 0.3) / G.length;
  tl.fromTo("#P-g" + i, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.15 }, t0);
  tl.set("#P-bike", { x: x - 140, y: y - 1170 }, t0);
});
tl.set("#P-bike", { x: 0, y: 0 }, at(0.27));
const seg = (at(0.52) - at(0.27)) / (G.length - 1);   // then the app glides smoothly between the same fixes
G.slice(1).forEach(([x, y], i) => tl.to("#P-bike", { x: x - 140, y: y - 1170, duration: seg, ease: "none" }, at(0.27) + i * seg));
SW.pop(tl, "#P-q", at(0.4), { scale: 0.4 });
SW.pop(tl, "#P-cta", at(0.55), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.66), { scale: 0.6 });
tl.to("#P-sub", { scale: 0.92, duration: 0.1, yoyo: true, repeat: 1 }, at(0.78));
tl.set("#P-s1", { display: "none" }, at(0.79)); tl.set("#P-s2", { display: "inline" }, at(0.79));
tl.set("#P-sub", { background: "#3a4466" }, at(0.79));
SW.pop(tl, "#P-cm", at(0.85), { scale: 0.5 });
""")


TPL = """<template>
  <div id="root" data-composition-id="{sid}" data-width="1080" data-height="1920"
       data-composition-variables='[{{"id":"T","type":"number","label":"Scene length (s)","default":{T}}},{{"id":"S","type":"number","label":"Narration length (s)","default":{S}}}]'>
   <div class="sw-scene">
{body}
    <div class="sw-top"><span><b>SYSTEM DESIGN</b> · SWIGGY</span><span>@dsalgo_ai</span></div>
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
