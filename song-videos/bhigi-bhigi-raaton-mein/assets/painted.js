/* Painted-keyframe scenes: one painted still per scene, brought to life with a slow camera move,
   layered code-drawn rain, lamp glow pulses, mist, lightning and karaoke lyrics.
   PT.scene("s2", sc, tl, { img, cam: [[scale, x%, y%], [scale, x%, y%]], rain, glow: [{x, y, r}], flash, moon }) */
(function () {
  const $ = (id) => document.getElementById(id);
  const PT = {};

  /** Build the layers inside #<p>-root (an element that already exists in the scene). */
  PT.scene = function (p, sc, tl, o) {
    const root = $(p + "-paint");
    root.innerHTML =
      `<div class="pt-cam" id="${p}-cam"><img class="pt-img" src="${o.img}" alt="">` +
      `<div class="pt-glows" id="${p}-glows"></div></div>` +
      `<canvas class="sg-fill" id="${p}-rainB"></canvas>` +
      `<div class="pt-mist" id="${p}-mist"></div>` +
      `<canvas class="sg-fill" id="${p}-rainF"></canvas>`;
    const glows = (o.glow || []).map((g, i) => {
      const d = document.createElement("div");
      d.className = "pt-glow";
      d.style.cssText = `left:${g.x}%;top:${g.y}%;width:${g.r}px;height:${g.r}px;`;
      $(p + "-glows").appendChild(d);
      return { d, g, ph: i * 1.7 };
    });
    const rainAmt = o.rain == null ? () => 1 : (typeof o.rain === "function" ? o.rain : () => o.rain);
    // back layer: fine, dense, slow; front layer: few long bright streaks + splashes + lightning
    const back = SG.fx($(p + "-rainB"), { rain: { n: 700, amount: rainAmt, angle: 0.12 } });
    const front = SG.fx($(p + "-rainF"), {
      rain: { n: 160, amount: rainAmt, angle: 0.16 },
      splash: { y: o.splashY == null ? 1000 : o.splashY, n: 70, depth: 80, amount: rainAmt },
      flash: o.flash || [],
      fireflies: o.fireflies ? { n: o.fireflies } : undefined,
    });
    const c = o.cam || [[1.04, 0, 0], [1.14, 0, 0]];
    tl.fromTo("#" + p + "-cam", { scale: c[0][0], xPercent: c[0][1], yPercent: c[0][2] },
      { scale: c[1][0], xPercent: c[1][1], yPercent: c[1][2], duration: sc.T, ease: "sine.inOut" }, 0);
    tl.fromTo("#" + p + "-mist", { xPercent: -8 }, { xPercent: 8, duration: sc.T, ease: "none" }, 0);
    return (t) => {
      back(t); front(t);
      const e = SG.energy(t), b = SG.beat(t);
      glows.forEach(({ d, ph }) => {
        const flick = 0.82 + 0.1 * Math.sin(t * 7.3 + ph) * Math.sin(t * 2.9 + ph) + 0.12 * b * e;
        d.style.opacity = flick.toFixed(3);
      });
    };
  };

  window.PT = PT;
})();
