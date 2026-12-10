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

# ---------------------------------------------------------------- s1: ₹499 in 2 s, refund in 5-7 days, undo? no
SCENES["s1-hook"] = dict(times="[0, at(0.18), at(0.82)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/a_bed.jpg)"></div><div class="sw-shade"></div>
<div class="sw-phone" id="P-ph" style="left:596px;top:600px"><div class="scr"><div class="notch"></div>
  <div class="bar">💳 Payment</div>
  <div class="pane" style="text-align:center;padding-top:60px"><div class="tk" style="width:130px;height:130px;margin:0 auto 22px;border-radius:50%;background:#2FBF8A;color:#fff;font:900 84px/130px Inter">✓</div>
    <div class="dn" style="font-size:44px">−₹499</div><div class="dp">Paid · 2 sec</div></div>
  <div class="done" id="P-b2" style="padding-top:50px"><div style="font-size:84px">📦</div><div class="t1">Order cancelled</div>
    <div class="t2" style="color:#1d2333;font-weight:800;font-size:34px">Refund ₹499</div><div class="t2" style="color:#F26B1D;font-weight:800">📅 5–7 working days</div></div>
</div></div>
""" + chip("P-c1", "amber", "↩️ Undo button?", 65, 560) + '<div class="sw-stamp" id="P-no" style="left:110px;top:700px">NAHI ✗</div>'
  + chip("P-c2", "yellow", "🪙 ₹499 → ??? → 📱", 65, 560, "font-size:44px"), js="""
SW.cam(tl, "#P-art", [1.0, 0, 0], [1.1, 30, -20], 0, T);
SW.pop(tl, "#P-ph", 0.05, { x: 60 });
SW.fadeIn(tl, "#P-b2", at(0.18), 0.3);
SW.pop(tl, "#P-c1", at(0.44));
tl.fromTo("#P-no", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: "back.out(2)" }, at(0.6));
SW.out(tl, "#P-c1", at(0.8)); SW.out(tl, "#P-no", at(0.8));
SW.pop(tl, "#P-c2", at(0.83), { scale: 0.6 });
""")

# ---------------------------------------------------------------- s2: refund = new payment; shop hasn't got it yet
SCENES["s2-newpay"] = dict(times="[0, at(0.4), at(0.75)]", body="""<div class="sw-dark"></div>""" + svg([
    arrow("P-g1", "M450,995 L450,882", "#2FBF8A"), arrow("P-g2", "M450,755 L450,642", "#2FBF8A"),
    arrow("P-o1", "M630,642 L630,755", "#F59A3C"), arrow("P-o2", "M630,882 L630,995", "#F59A3C"),
]) + card("P-shop", "o", "🏬", "Dukaan", "online shop", x=340, y=520)
  + card("P-gw", "v", "🏦", "Payment gateway", "beech wala", x=340, y=760)
  + card("P-bank", "", "📱", "Tumhara bank", "", "−₹499", x=340, y=1000)
  + chip("P-k1", "green", "✅ ₹499 → 2 sec", 65, 1150) + chip("P-k2", "amber", "↩️ Refund = nayi payment", 65, 1150)
  + chip("P-k3", "red", "🏬 Dukaan: ₹0 abhi", 560, 440) + '<div class="sw-pkt" id="P-coin" style="left:820px;top:817px;font-size:34px">🪙 ₹499</div>'
  + chip("P-k4", "yellow", "📅 Settlement: 1–2 din baad", 65, 1150), js="""
SW.pop(tl, "#P-bank", 0.05); SW.pop(tl, "#P-gw", 0.1); SW.pop(tl, "#P-shop", 0.15);
SW.draw(tl, "#P-g1", 0.2, 0.25); SW.draw(tl, "#P-g2", 0.45, 0.25); SW.pop(tl, "#P-k1", 0.3);
SW.out(tl, "#P-k1", at(0.17)); SW.draw(tl, "#P-o1", at(0.18), 0.35); SW.draw(tl, "#P-o2", at(0.18) + 0.35, 0.35); SW.pop(tl, "#P-k2", at(0.19));
SW.out(tl, "#P-k2", at(0.72));
SW.pop(tl, "#P-k3", at(0.42), { scale: 0.6 }); SW.glow(tl, "#P-shop", at(0.42), "#F2594B");
tl.fromTo("#P-coin", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, at(0.5));
SW.pop(tl, "#P-k4", at(0.75));
tl.to("#P-coin", { y: -240, duration: 1.4, ease: "power1.inOut" }, at(0.8));
tl.to("#P-k3", { opacity: 0, duration: 0.3 }, at(0.8) + 1.2);
""")

# ---------------------------------------------------------------- s3: the refund route, batches, working days
ROUTE = [("P-r1", "o", "🛍️", "Shopping app", "refund shuru"), ("P-r2", "v", "🏦", "Payment gateway", ""), ("P-r3", "", "🏛️", "Dukaan ka bank", ""),
         ("P-r4", "y", "🔀", "NPCI / Visa", "network"), ("P-r5", "g", "📱", "Tumhara bank", "+₹499")]
RT = [0.15, 0.24, 0.33, 0.42, 0.49]
days = "".join(f'<div class="d{" off" if i >= 5 else ""}" id="P-d{i}">{d}</div>' for i, d in enumerate(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]))
SCENES["s3-route"] = dict(times="[0, at(0.55), at(0.86)]", body="""<div class="sw-dark"></div>
<svg class="sw-svg" viewBox="0 0 1080 1920"><path id="P-line" d="M110,535 L110,1055" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1" fill="none" stroke="#3a4c80" stroke-width="8" stroke-linecap="round"/></svg>
""" + "".join(card(i, c, ic, nm, "" if nm != "Tumhara bank" else "", sb if nm == "Tumhara bank" else "", x=170, y=480 + k * 130, w=560) if nm == "Tumhara bank" else card(i, c, ic, nm, sb, x=170, y=480 + k * 130, w=560) for k, (i, c, ic, nm, sb) in enumerate(ROUTE))
  + '<div class="sw-pkt" id="P-coin" style="left:110px;top:535px;font-size:40px;padding:4px 8px;background:none">🪙</div>'
  + '<div class="sw-pin" id="P-ck1" style="left:800px;top:665px;font-size:56px">⏰</div><div class="sw-pin" id="P-ck2" style="left:800px;top:795px;font-size:56px">⏰</div>'
  + chip("P-k1", "amber", "⏰ Batch: din mein 1–2 baar", 65, 1150)
  + f'<div class="sw-cal" id="P-cal" style="top:1150px">{days}</div>', js="""
const RT = """ + str(RT) + """;
tl.fromTo("#P-line", { strokeDashoffset: 1.1 }, { strokeDashoffset: 0, duration: at(0.5) - at(0.12), ease: "none" }, at(0.12));
RT.forEach((f, k) => SW.pop(tl, "#P-r" + (k + 1), at(f), { x: 40 }));
SW.fadeIn(tl, "#P-coin", at(0.15), 0.2);
SW.pop(tl, "#P-ck1", at(0.56), { scale: 0.3 }); SW.pop(tl, "#P-ck2", at(0.6), { scale: 0.3 });
SW.ring(tl, "#P-ck1", at(0.6), 3, 0.5);
SW.pop(tl, "#P-k1", at(0.57));
// coin: quick hop to the gateway, waits for the batch, then on down to your bank
tl.to("#P-coin", { y: 130, duration: 0.5 }, at(0.24));
tl.to("#P-coin", { y: 260, duration: 0.5 }, at(0.7));
tl.to("#P-coin", { y: 390, duration: 0.4 }, at(0.8));
tl.to("#P-coin", { y: 520, duration: 0.4 }, at(0.9));
SW.out(tl, "#P-k1", at(0.84));
SW.fadeIn(tl, "#P-cal", at(0.86), 0.3);
for (let i = 0; i < 5; i++) tl.to("#P-d" + i, { background: "#2FBF8A", color: "#0b1226", duration: 0.15 }, at(0.88) + i * 0.18);
""")

# ---------------------------------------------------------------- s4: failed UPI transaction → RBI T+1 or ₹100 a day
SCENES["s4-rbi"] = dict(times="[0, at(0.57), at(0.81)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/b_shop.jpg)"></div><div class="sw-shade"></div>
""" + chip("P-c1", "red", "📱 Paisa kata ✓", 65, 540) + chip("P-c2", "red", "🏪 Dukaandar ko mila nahi ✗", 65, 640)
  + chip("P-c3", "amber", "Refund nahi → FAILED TRANSACTION", 65, 740, "font-size:30px")
  + """<div class="sw-concept" id="P-cc" style="top:500px"><div class="k">RBI RULE · UPI</div>
  <div class="t" style="font-size:56px">Agle din tak paisa wapas</div><div class="s">Debit hua, credit nahi → bank ko T+1 tak lautana hai.</div></div>
<div class="sw-chip yellow" id="P-ct" style="left:65px;top:850px;font-size:52px;padding:18px 34px;border-width:5px">₹<span id="P-n">100</span> × har din deri</div>
""" + chip("P-c4", "green", "Apne aap account mein ✓", 65, 970), js="""
SW.cam(tl, "#P-art", [1.0, 0, 40], [1.1, 20, 0], 0, T);
SW.pop(tl, "#P-c1", at(0.09), { x: -30 }); SW.pop(tl, "#P-c2", at(0.25), { x: -30 }); SW.pop(tl, "#P-c3", at(0.4));
["#P-c1", "#P-c2", "#P-c3"].forEach((s) => SW.out(tl, s, at(0.55)));
SW.pop(tl, "#P-cc", at(0.57), { scale: 0.85 });
SW.pop(tl, "#P-ct", at(0.81), { scale: 0.6 });
SW.count(tl, "#P-n", 100, 300, at(0.84), T - at(0.84) - 0.6, (n) => String(Math.round(n / 100) * 100));
SW.pop(tl, "#P-c4", at(0.9));
""")

# ---------------------------------------------------------------- s5: send it to the friend, follow
SCENES["s5-share"] = dict(times="[0, at(0.48)]", body="""
<div class="sw-art" id="P-art" style="background-image:url(assets/img/c_share.jpg)"></div><div class="sw-shade"></div>
""" + chip("P-c1", "green", "📤 Jiska refund atka hai, use bhejo", 65, 520, "font-size:32px")
  + """<div class="sw-cta" id="P-cta" style="top:620px"><div class="q">👍 Kaam ki baat?</div>
  <div class="sub ig" id="P-sub"><span id="P-s1">+ FOLLOW</span><span id="P-s2">✓ FOLLOWING</span></div>
  <div class="h">@dsalgo_ai</div></div>""", js="""
SW.cam(tl, "#P-art", [1.12, 0, 0], [1.0, 0, 0], 0, T);
SW.pop(tl, "#P-c1", 0.1, { x: -30 });
SW.pop(tl, "#P-cta", at(0.48), { scale: 0.85 });
SW.pop(tl, "#P-sub", at(0.6), { scale: 0.6 });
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
