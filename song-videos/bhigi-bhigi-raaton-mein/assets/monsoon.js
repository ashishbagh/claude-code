/* Scenery for "Bhigi Bhigi Raaton Mein": a monsoon night in a hill town. Flat-cartoon SVG builders
   (return markup) + update functions driven from song time inside SG.drive. Original artwork. */
(function () {
  const MS = {};
  const r = SG.rng(42);

  /** Back layers: hills + houses with warm windows + wet ground. viewBox 1920x1080, slices in portrait. */
  MS.town = function (id, o = {}) {
    const rr = SG.rng(o.seed || 7);
    let houses = "", wins = [];
    let x = -40;
    while (x < 1960) {
      const w = 120 + rr() * 110, h = 150 + rr() * 170, y = 820 - h, roof = ["#3b2a55", "#46305e", "#2f2650"][Math.floor(rr() * 3)];
      houses += `<rect x="${x}" y="${y}" width="${w}" height="${h + 40}" fill="${o.wall || "#2a2346"}"/>
        <path d="M${x - 14} ${y} L${x + w / 2} ${y - 46 - rr() * 30} L${x + w + 14} ${y} Z" fill="${roof}"/>`;
      for (let wy = y + 30; wy < 780; wy += 70) for (let wx = x + 22; wx < x + w - 40; wx += 56) {
        const lit = rr() < 0.55, k = wins.length;
        houses += `<rect id="${id}-w${k}" x="${wx}" y="${wy}" width="28" height="36" rx="3" fill="${lit ? "#ffc967" : "#1b1733"}" ${lit ? `filter="url(#${id}-glow)"` : ""}/>`;
        if (lit) wins.push([k, rr()]);
      }
      x += w + 10 + rr() * 30;
    }
    MS._wins = MS._wins || {};
    MS._wins[id] = wins;
    return `<svg class="sg-fill" id="${id}" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
      <defs><filter id="${id}-glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <linearGradient id="${id}-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c2140"/><stop offset="1" stop-color="#0c0f22"/></linearGradient></defs>
      <path d="M0 620 Q260 470 560 560 T1120 520 T1640 560 T1920 500 V1080 H0 Z" fill="#1d1a3c"/>
      <path d="M0 700 Q300 600 640 680 T1280 650 T1920 690 V1080 H0 Z" fill="#231e44"/>
      ${houses}
      <rect x="0" y="820" width="1920" height="260" fill="url(#${id}-gr)"/>
      <g opacity="0.35">${[260, 700, 1180, 1600].map((px) => `<ellipse cx="${px}" cy="${930 + (px % 3) * 30}" rx="${140 + (px % 5) * 20}" ry="16" fill="#ffc967" opacity="0.35"/>`).join("")}</g>
    </svg>`;
  };
  /** Windows flicker on/off slowly (someone moving inside). */
  MS.townUpdate = function (id, t) {
    (MS._wins[id] || []).forEach(([k, ph]) => {
      const on = Math.sin(t * 0.13 + ph * 40) > -0.85;
      SG.attr(`#${id}-w${k}`, "fill", on ? "#ffc967" : "#3a2f40");
    });
  };

  /** Drifting cloud bank (top of frame); update moves it. */
  MS.clouds = function (id, o = {}) {
    const rr = SG.rng(o.seed || 3);
    let s = "";
    for (let i = 0; i < 9; i++) {
      const cx = i * 260 - 100 + rr() * 80, cy = 60 + rr() * 140, sc = 0.8 + rr() * 0.9;
      s += `<g transform="translate(${cx} ${cy}) scale(${sc})" opacity="${0.75 + rr() * 0.25}">
        <ellipse cx="0" cy="0" rx="150" ry="58" fill="${o.color || "#2f2c58"}"/><ellipse cx="-70" cy="-30" rx="80" ry="60" fill="${o.color || "#2f2c58"}"/>
        <ellipse cx="60" cy="-44" rx="96" ry="74" fill="${o.color || "#34305f"}"/><ellipse cx="0" cy="22" rx="170" ry="34" fill="${o.shade || "#24214a"}"/></g>`;
    }
    return `<svg class="sg-fill" id="${id}" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMin slice"><g id="${id}-g">${s}${s.replace(/translate\((-?[\d.]+)/g, (m, v) => `translate(${+v + 2340}`)}</g></svg>`;
  };
  MS.cloudsUpdate = (id, t, speed = 14) => SG.attr(`#${id}-g`, "transform", `translate(${-((t * speed) % 2340)} 0)`);

  /** Street lamp with a warm cone of light (rain shows inside the cone via the FX canvas above it). */
  MS.lamp = function (id) {
    return `<svg class="sg-svg" id="${id}" viewBox="-300 -760 600 780">
      <defs><radialGradient id="${id}-cone" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="rgba(255,214,120,0.55)"/><stop offset="1" stop-color="rgba(255,214,120,0)"/></radialGradient>
      <radialGradient id="${id}-bulb"><stop offset="0" stop-color="#fffbe8"/><stop offset="0.4" stop-color="rgba(255,220,140,0.9)"/><stop offset="1" stop-color="rgba(255,200,100,0)"/></radialGradient></defs>
      <path id="${id}-light" d="M-40 -640 L-290 0 L290 0 L40 -640 Z" fill="url(#${id}-cone)"/>
      <ellipse cx="0" cy="0" rx="260" ry="26" fill="rgba(255,214,120,0.25)"/>
      <rect x="-12" y="-700" width="24" height="700" fill="#1a1726"/><rect x="-34" y="-20" width="68" height="20" rx="6" fill="#1a1726"/>
      <path d="M-56 -690 L56 -690 L36 -640 L-36 -640 Z" fill="#221d33"/><rect x="-62" y="-706" width="124" height="18" rx="6" fill="#1a1726"/>
      <circle id="${id}-glow" cx="0" cy="-650" r="90" fill="url(#${id}-bulb)"/></svg>`;
  };
  MS.lampUpdate = (id, t) => SG.attr(`#${id}-glow`, "r", (86 + 10 * SG.beat(t, 4)).toFixed(1));

  /** House facade with a lit window and a little balcony; place a character inside #<id>-in. */
  MS.balcony = function (id) {
    return `<svg class="sg-svg" id="${id}" viewBox="0 0 520 760">
      <rect x="0" y="0" width="520" height="760" fill="#3a2f5c"/><rect x="0" y="0" width="520" height="760" fill="url(#${id}-sh)"/>
      <defs><linearGradient id="${id}-sh" x1="0" x2="1"><stop offset="0" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,0.35)"/></linearGradient>
        <radialGradient id="${id}-room" cx="0.5" cy="0.4"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#e89a4c"/></radialGradient></defs>
      <rect x="90" y="140" width="340" height="420" rx="14" fill="url(#${id}-room)"/>
      <path d="M70 130 Q260 40 450 130 Z" fill="#5a2f4f"/>
      <rect x="80" y="130" width="360" height="16" fill="#2a2140"/>
    </svg>`;
  };
  MS.balconyRail = function (id) {
    let bars = "";
    for (let x = 70; x <= 450; x += 38) bars += `<rect x="${x}" y="470" width="10" height="120" fill="#1d1830"/>`;
    return `<svg class="sg-svg" id="${id}" viewBox="0 0 520 760"><rect x="50" y="460" width="420" height="16" rx="6" fill="#1d1830"/>${bars}
      <rect x="40" y="586" width="440" height="26" rx="6" fill="#2a2140"/>
      <path d="M90 140 L150 140 L130 560 L90 560 Z M430 140 L370 140 L390 560 L430 560 Z" fill="#c2465f" opacity="0.92"/></svg>`;
  };

  /** Heart path centred at 0,0 (size ~ 200). */
  MS.heartPath = "M0 70 C-120 -10 -110 -120 -40 -120 C-10 -120 0 -95 0 -80 C0 -95 10 -120 40 -120 C110 -120 120 -10 0 70 Z";

  /** "Dil ki taar se dil ki taar": two hearts joined by a vibrating string. */
  MS.strings = function (id) {
    return `<svg class="sg-fill" id="${id}" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid meet">
      <defs><filter id="${id}-g" x="-0.5" y="-0.5" width="2" height="2"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <path id="${id}-str" d="" stroke="#ffe39a" stroke-width="5" fill="none" filter="url(#${id}-g)"/>
      <g id="${id}-hl" transform="translate(430 470) scale(0.9)"><path d="${MS.heartPath}" fill="#ff5d8f" filter="url(#${id}-g)"/></g>
      <g id="${id}-hr" transform="translate(1490 470) scale(0.9)"><path d="${MS.heartPath}" fill="#7ad7ff" filter="url(#${id}-g)"/></g>
      <g id="${id}-big" transform="translate(960 440)"><path d="${MS.heartPath}" transform="scale(1.9)" fill="#ff3d6e" filter="url(#${id}-g)"/>
        <path d="M-150 -20 L-90 -20 L-60 -80 L-20 60 L20 -40 L45 -20 L150 -20" stroke="#fff4e0" stroke-width="10" fill="none" stroke-linejoin="round" stroke-linecap="round"/></g>
    </svg>`;
  };
  /** k: 0..1 how much of the string is drawn; amp: vibration. */
  MS.stringsUpdate = function (id, t, k, amp) {
    const x0 = 430, x1 = 1490, y = 440, n = 60;
    let d = "";
    for (let i = 0; i <= n * k; i++) {
      const u = i / n, x = x0 + (x1 - x0) * u;
      const yy = y + Math.sin(u * Math.PI) * amp * Math.sin(t * 38 + u * 9) + 20 * Math.sin(u * Math.PI);
      d += (i ? " L" : "M") + x.toFixed(1) + " " + yy.toFixed(1);
    }
    SG.attr(`#${id}-str`, "d", d || "M0 0");
  };

  /** Perspective road with lamp posts receding (for "yeh nigaahein raasta tera"). */
  MS.road = function (id) {
    let posts = "";
    for (let i = 0; i < 7; i++) {
      const k = Math.pow(0.68, i), y = 600 + 400 * k, h = 420 * k, xl = 960 - 760 * k - 40 * k, xr = 960 + 760 * k + 40 * k;
      [xl, xr].forEach((x) => {
        posts += `<rect x="${x - 5 * k}" y="${y - h}" width="${10 * k + 1}" height="${h}" fill="#141126"/>
          <circle cx="${x}" cy="${y - h}" r="${46 * k + 4}" fill="url(#${id}-halo)"/><circle cx="${x}" cy="${y - h}" r="${9 * k + 1}" fill="#fff3c8"/>`;
      });
    }
    return `<svg class="sg-fill" id="${id}" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMax slice">
      <path d="M0 600 Q500 520 960 580 T1920 560 V1080 H0 Z" fill="#1b1838"/>
      <path d="M900 600 L1020 600 L1700 1080 L220 1080 Z" fill="#2b2846"/>
      <path d="M956 610 L964 610 L990 1080 L930 1080 Z" fill="#ffd36e" opacity="0.5" stroke-dasharray="40 40"/>
      <path d="M900 600 L1020 600 L1700 1080 L220 1080 Z" fill="url(#${id}-wet)"/>
      <defs><radialGradient id="${id}-halo"><stop offset="0" stop-color="rgba(255,220,140,0.75)"/><stop offset="1" stop-color="rgba(255,220,140,0)"/></radialGradient><linearGradient id="${id}-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="rgba(255,214,120,0.0)"/><stop offset="1" stop-color="rgba(255,214,120,0.18)"/></linearGradient></defs>
      ${posts}</svg>`;
  };

  /** Memory bubble with an emoji / glyph inside. */
  MS.bubble = (id, glyph, x, y, size) =>
    `<div class="ms-bubble" id="${id}" style="left:${x}px;top:${y}px;width:${size}px;height:${size}px;font-size:${size * 0.46}px">${glyph}</div>`;

  /** Put an SG.character into a positioned wrapper div. */
  MS.place = function (wrapId, charId, opts) { document.getElementById(wrapId).innerHTML = SG.character(charId, opts); };

  /** The couple's look, shared by every scene. */
  MS.HIM = { skin: "#e8b48a", hair: "puff", hairColor: "#1e1412", top: "#f2efe6", bottom: "#2d3a63", dress: "pants" };
  MS.HER = { skin: "#f0c09a", hair: "long", hairColor: "#21130f", top: "#ff6f91", bottom: "#ff6f91", accent: "#ffd36e", dress: "saree", bindi: true };

  window.MS = MS;
})();
