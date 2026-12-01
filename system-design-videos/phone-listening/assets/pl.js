/* Shared props for the "Kya phone sun raha hai?" reel: night city, low-poly people, a realistic phone. */
(function () {
  const PL = (window.PL = {});
  PL.rand = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const shade = (hex, f) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f))));
    return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  };

  /** Low-poly night skyline with lit windows (static SVG). */
  PL.city = function (seed = 7) {
    const r = PL.rand(seed);
    let s = '<svg class="city" viewBox="0 0 1080 900" preserveAspectRatio="none">';
    s += '<defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a55"/><stop offset="1" stop-color="#0c142c"/></linearGradient></defs>';
    const layer = (y0, hMin, hMax, col, win, alpha) => {
      let x = -20;
      while (x < 1100) {
        const w = 70 + r() * 90, h = hMin + r() * (hMax - hMin), top = 900 - h;
        const roof = r() > 0.6 ? `${x + w / 2},${top - 30 - r() * 30} ` : "";
        s += `<polygon points="${x},900 ${x},${top} ${roof}${x + w},${top} ${x + w},900" fill="${col}" opacity="${alpha}"/>`;
        s += `<polygon points="${x + w * 0.55},${top} ${x + w},${top} ${x + w},900 ${x + w * 0.55},900" fill="#000" opacity="0.18"/>`;
        if (win) for (let wy = top + 24; wy < 880; wy += 34) for (let wx = x + 12; wx < x + w - 16; wx += 26)
          if (r() > 0.62) s += `<rect x="${wx}" y="${wy}" width="12" height="16" fill="${r() > 0.25 ? "#ffd27a" : "#7fc3ff"}" opacity="${0.35 + r() * 0.5}"/>`;
        x += w + 4;
      }
    };
    layer(0, 260, 520, "#16244a", false, 0.9);
    layer(0, 140, 380, "url(#cg)", true, 1);
    s += "</svg>";
    return s;
  };
  PL.bg = function (el, seed) {
    el.innerHTML = `<div class="grid"></div><div class="moon"></div>${PL.city(seed)}`;
  };

  /** Low-poly person, full body, front view (viewBox 400x780). pose: "talk" (arms down) | "phone" (phone at chest).
      id: prefix for animatable parts – <id>-armL/-armR (pivot at shoulder), <id>-foreL/-foreR (pivot at elbow),
      <id>-legL/-legR (pivot at hip), <id>-up (everything above the hips, for a walking bob).
      Pivots for gsap svgOrigin: PL.PIV. */
  PL.PIV = { armL: "126 306", armR: "274 306", foreL: "114 414", foreR: "286 414", legL: "184 478", legR: "216 478" };
  PL.person = function ({ hoodie = "#4DA3FF", skin = "#c98b63", hair = "#1c1730", pose = "talk", glow = false, hairStyle = 0, pants = "#262b3d", id = "" } = {}) {
    const h1 = hoodie, h2 = shade(hoodie, 0.78), h3 = shade(hoodie, 0.6), s1 = skin, s2 = shade(skin, 0.82);
    const P = (pts, f, extra = "") => `<polygon points="${pts}" fill="${f}" ${extra}/>`;
    const gid = (n) => (id ? ` id="${id}-${n}"` : "");
    const p1 = pants, p2 = shade(pants, 0.72);
    const leg = (side) => {
      const L = side === "L";
      const x = L ? [166, 200, 198, 170] : [200, 234, 230, 202];
      let g = P(`${x[0]},470 ${x[1]},470 ${x[2]},720 ${x[3]},720`, L ? p1 : p2);
      g += P(`${x[0]},470 ${x[1]},470 ${x[1] - 2},520 ${x[0] + 2},520`, shade(pants, 0.6));
      const sx = L ? 160 : 196;
      g += P(`${sx + 6},716 ${sx + 40},716 ${sx + 46},742 ${sx},742`, "#e9edf5");
      g += P(`${sx},742 ${sx + 46},742 ${sx + 46},752 ${sx},752`, "#9aa3b8");
      return `<g${gid("leg" + side)}>${g}</g>`;
    };
    const arm = (side) => {
      const m = (pts) => (side === "L" ? pts : pts.split(" ").map((q) => { const [x, y] = q.split(","); return `${400 - x},${y}`; }).join(" "));
      const up = P(m("112,300 146,330 132,420 98,412"), side === "L" ? h2 : h3);
      const fore = P(m("98,412 132,420 128,500 96,496"), side === "L" ? h1 : h2) + P(m("96,496 128,500 124,532 98,530"), side === "L" ? s1 : s2);
      return `<g${gid("arm" + side)}>${up}<g${gid("fore" + side)}>${fore}</g></g>`;
    };
    let body = "";
    body += P("108,490 112,300 160,255 200,268 200,490", h1);
    body += P("200,268 240,255 288,300 292,490 200,490", h2);
    body += P("108,476 292,476 292,494 108,494", h3);
    body += P("160,255 200,292 240,255 226,244 200,268 174,244", h3);
    body += P("192,300 208,300 206,370 194,370", "#e8eefc", 'opacity="0.55"');
    body += P("180,214 220,214 226,252 174,252", s2);
    body += P("138,140 150,104 200,95 200,222 150,195", s1);
    body += P("200,95 250,104 262,140 250,195 200,222", s2);
    body += P("150,195 200,222 250,195 200,206", shade(skin, 0.72));
    body += P("136,140 124,150 130,176 142,172", s2);
    body += P("264,140 276,150 270,176 258,172", shade(skin, 0.7));
    if (hairStyle === 1) body += P("128,150 132,96 170,66 230,64 268,96 274,160 262,118 236,100 170,102 140,122", hair);
    else body += P("132,138 146,86 200,60 254,86 268,138 254,108 200,98 146,108", hair);
    body += P("146,86 200,60 254,86 200,78", shade(hair, 1.6));
    const ph = pose === "phone";
    const ey = ph ? 162 : 152;
    body += `<ellipse cx="178" cy="${ey}" rx="7" ry="${ph ? 4 : 8}" fill="#151225"/><ellipse cx="222" cy="${ey}" rx="7" ry="${ph ? 4 : 8}" fill="#151225"/>`;
    body += ph ? `<path d="M186 192 Q200 196 214 192" stroke="#5a2e22" stroke-width="5" fill="none" stroke-linecap="round"/>`
               : `<path d="M184 188 Q200 202 216 188" stroke="#5a2e22" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (ph) {
      body += P("112,300 84,430 116,446 146,334", h2) + P("288,300 316,430 284,446 254,334", h3);
      body += P("84,430 116,446 172,400 160,374", h1) + P("316,430 284,446 228,400 240,374", h2);
      body += P("150,330 250,330 256,430 144,430", "#0b0f1d") + P("156,336 244,336 249,424 151,424", "#1e2847");
      body += `<circle cx="172" cy="352" r="8" fill="#3a4468"/>`;
      body += P("150,372 172,368 178,404 154,410", s1) + P("250,372 228,368 222,404 246,410", s2);
      if (glow) body += `<ellipse cx="200" cy="170" rx="80" ry="70" fill="#7fc3ff" opacity="0.2"/>`;
    } else {
      body += arm("L") + arm("R");
    }
    return `<svg viewBox="0 0 400 780">${leg("L")}${leg("R")}<g${gid("up")}>${body}</g></svg>`;
  };

  /** Phone markup. screen: inner HTML of the screen. dot: "" | "orange" | "green" (mic indicator). */
  PL.phone = function (id, screen, { dot = "", time = "9:41" } = {}) {
    const d = dot ? `<i id="${id}-dot" style="width:14px;height:14px;border-radius:50%;background:${dot === "orange" ? "#F59A3C" : "#2FBF8A"};box-shadow:0 0 14px ${dot === "orange" ? "#F59A3C" : "#2FBF8A"}"></i>` : "";
    return `<div class="ph" id="${id}" data-layout-ignore data-layout-allow-overlap><div class="island"></div>
      <div class="bar"><span>${time}</span><span class="ic">${d}▂▄▆ <span class="bat"></span></span></div>
      <div class="scr" id="${id}-scr">${screen}</div><div class="home"></div></div>`;
  };

  PL.post = (name, grad) => `<div class="post"><div class="who"><i style="${grad ? "background:" + grad : ""}"></i>${name}</div><div class="img"></div></div>`;
  PL.ad = (id) => `<div class="ad" id="${id}"><div class="sp">Sponsored · ShoeHub</div><div class="off">40% OFF</div>
      <div class="shoe">👟</div><h4>Running Shoes</h4><div class="cta">Shop now</div></div>`;
  PL.feed = (adId) => `<div class="app-h">Feedly <span>♡ ✉</span></div>${PL.post("aman.k")}${adId ? PL.ad(adId) : PL.post("travel.daily", "linear-gradient(135deg,#22c55e,#38bdf8)")}${PL.post("food.mumbai", "linear-gradient(135deg,#f59e0b,#ef4444)")}`;
})();
