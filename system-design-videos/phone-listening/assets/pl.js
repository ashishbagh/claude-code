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

  /** Low-poly person, front view. pose: "talk" (arms down) | "phone" (holding a phone at chest, face lit). */
  PL.person = function ({ hoodie = "#4DA3FF", skin = "#c98b63", hair = "#1c1730", pose = "talk", glow = false, hairStyle = 0 } = {}) {
    const h1 = hoodie, h2 = shade(hoodie, 0.78), h3 = shade(hoodie, 0.6), s1 = skin, s2 = shade(skin, 0.82);
    const P = (pts, f, extra = "") => `<polygon points="${pts}" fill="${f}" ${extra}/>`;
    let g = "";
    // torso
    g += P("95,600 112,300 160,255 200,268 200,600", h1);
    g += P("200,268 240,255 288,300 305,600 200,600", h2);
    g += P("160,255 200,292 240,255 226,244 200,268 174,244", h3);
    g += P("192,300 208,300 206,370 194,370", "#e8eefc", 'opacity="0.55"');
    // neck + head
    g += P("180,214 220,214 226,252 174,252", s2);
    g += P("138,140 150,104 200,95 200,222 150,195", s1);
    g += P("200,95 250,104 262,140 250,195 200,222", s2);
    g += P("150,195 200,222 250,195 200,206", shade(skin, 0.72));
    // ears
    g += P("136,140 124,150 130,176 142,172", s2);
    g += P("264,140 276,150 270,176 258,172", shade(skin, 0.7));
    // hair
    if (hairStyle === 1) g += P("128,150 132,96 170,66 230,64 268,96 274,160 262,118 236,100 170,102 140,122", hair);
    else g += P("132,138 146,86 200,60 254,86 268,138 254,108 200,98 146,108", hair);
    g += P("146,86 200,60 254,86 200,78", shade(hair, 1.6));
    // eyes + mouth
    const ey = pose === "phone" ? 162 : 152;
    g += `<ellipse cx="178" cy="${ey}" rx="7" ry="${pose === "phone" ? 4 : 8}" fill="#151225"/><ellipse cx="222" cy="${ey}" rx="7" ry="${pose === "phone" ? 4 : 8}" fill="#151225"/>`;
    g += pose === "phone" ? `<path d="M186 192 Q200 196 214 192" stroke="#5a2e22" stroke-width="5" fill="none" stroke-linecap="round"/>`
                          : `<path d="M184 188 Q200 202 216 188" stroke="#5a2e22" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (pose === "phone") {
      // arms bent, hands meeting at chest with the phone (back of phone towards us)
      g += P("112,300 84,430 116,446 146,334", h2);
      g += P("288,300 316,430 284,446 254,334", h3);
      g += P("84,430 116,446 172,400 160,374", h1);
      g += P("316,430 284,446 228,400 240,374", h2);
      g += P("150,330 250,330 256,430 144,430", "#0b0f1d", 'rx="12"');
      g += P("156,336 244,336 249,424 151,424", "#1e2847");
      g += `<circle cx="172" cy="352" r="8" fill="#3a4468"/>`;
      g += P("150,372 172,368 178,404 154,410", s1);
      g += P("250,372 228,368 222,404 246,410", s2);
      if (glow) g += `<ellipse cx="200" cy="170" rx="80" ry="70" fill="#7fc3ff" opacity="0.22"/>`;
    } else {
      g += P("112,300 92,520 124,526 146,334", h2);
      g += P("288,300 308,520 276,526 254,334", h3);
      g += P("92,520 124,526 120,560 94,556", s1);
      g += P("308,520 276,526 280,560 306,556", s2);
    }
    return `<svg viewBox="0 0 400 600">${g}</svg>`;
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
