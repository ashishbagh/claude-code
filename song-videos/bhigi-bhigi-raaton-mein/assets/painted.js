/* Painted-keyframe scenes: painted stills brought to life with slow camera moves, cross-faded shots,
   layered code-drawn rain, flickering lamp glows, drifting mist, lightning and karaoke lyrics.

   const draw = PT.scene("s2", sc, tl, {
     shots: [ { img, cam: [[scale, x%, y%], [scale, x%, y%]], glow: [{x%, y%, r}] , at: songSec }, ... ],
     rain: 1 | (t) => 0..1, flash: [songSec...], fireflies: n, splashY: px });
   SG.drive(tl, sc, (t) => draw(t));
   A shot starts at `at` (song seconds; the first shot ignores it) with a 1.2 s cross-fade. */
(function () {
  const $ = (id) => document.getElementById(id);
  const PT = {};

  PT.scene = function (p, sc, tl, o) {
    const root = $(p + "-paint");
    const shots = o.shots;
    root.innerHTML =
      shots.map((s, i) =>
        `<div class="pt-cam" id="${p}-cam${i}"><img class="pt-img" src="${s.img}" alt="">` +
        `<div class="pt-glows" id="${p}-glows${i}"></div></div>`).join("") +
      `<canvas class="sg-fill" id="${p}-rainB"></canvas>` +
      `<div class="pt-mist" id="${p}-mist"></div>` +
      `<canvas class="sg-fill" id="${p}-rainF"></canvas>`;

    const glows = [];
    shots.forEach((s, i) => (s.glow || []).forEach((g, k) => {
      const d = document.createElement("div");
      d.className = "pt-glow";
      d.style.cssText = `left:${g.x}%;top:${g.y}%;width:${g.r}px;height:${g.r}px;`;
      $(p + "-glows" + i).appendChild(d);
      glows.push({ d, ph: k * 1.7 + i });
    }));

    // shot windows in local time
    const starts = shots.map((s, i) => (i === 0 ? 0 : Math.max(0.5, Math.min(sc.T - 1, sc.at(s.at)))));
    shots.forEach((s, i) => {
      const a = starts[i], b = i + 1 < shots.length ? starts[i + 1] + 1.2 : sc.T;
      const c = s.cam || [[1.04, 0, 0], [1.14, 0, 0]];
      tl.fromTo("#" + p + "-cam" + i, { scale: c[0][0], xPercent: c[0][1], yPercent: c[0][2] },
        { scale: c[1][0], xPercent: c[1][1], yPercent: c[1][2], duration: Math.max(1, b - a), ease: "sine.inOut" }, a);
      if (i > 0) tl.fromTo("#" + p + "-cam" + i, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "sine.inOut" }, a);
    });

    const rainAmt = o.rain == null ? () => 1 : (typeof o.rain === "function" ? o.rain : () => o.rain);
    const back = SG.fx($(p + "-rainB"), { rain: { n: 650, amount: rainAmt, angle: 0.12 } });
    const fl = { rain: { n: 150, amount: rainAmt, angle: 0.16 },
      splash: { y: o.splashY == null ? 1010 : o.splashY, n: 60, depth: 70, amount: rainAmt } };
    if (o.flash) fl.flash = o.flash;
    if (o.fireflies) fl.fireflies = { n: o.fireflies };
    const front = SG.fx($(p + "-rainF"), fl);
    tl.fromTo("#" + p + "-mist", { xPercent: -8 }, { xPercent: 8, duration: sc.T, ease: "none" }, 0);

    return (t) => {
      back(t); front(t);
      const e = SG.energy(t), b = SG.beat(t);
      glows.forEach(({ d, ph }) => {
        const flick = 0.8 + 0.1 * Math.sin(t * 7.3 + ph) * Math.sin(t * 2.9 + ph) + 0.14 * b * e;
        d.style.opacity = flick.toFixed(3);
      });
    };
  };

  window.PT = PT;
})();
