/* Story-theme helpers. Everything is driven from the paused GSAP timeline (seekable, deterministic). */
window.SW = (function () {
  const E = "power3.out";
  function pop(tl, sel, at, from) {
    tl.fromTo(sel, Object.assign({ opacity: 0, scale: 0.9, y: 16 }, from || {}),
      { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.35, ease: "back.out(1.6)" }, at);
  }
  function out(tl, sel, at, d) { tl.to(sel, { opacity: 0, duration: d || 0.3, ease: "power1.in" }, at); }
  // headlines: one at a time, slide up in, out just before the next (ids <p>-h0, -h1 …)
  function heads(tl, p, times, T) {
    times.forEach((t0, i) => {
      const sel = `#${p}-h${i}`;
      tl.fromTo(sel, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.3, ease: E }, Math.max(0.02, t0));
      if (i < times.length - 1) tl.to(sel, { opacity: 0, y: -18, duration: 0.2, ease: "power1.in" }, times[i + 1] - 0.2);
    });
  }
  // slow camera on an illustration: [scale, x, y] → [scale, x, y]
  function cam(tl, sel, a, b, t0, t1) {
    tl.fromTo(sel, { scale: a[0], x: a[1], y: a[2] }, { scale: b[0], x: b[1], y: b[2], duration: t1 - t0, ease: "sine.inOut" }, t0);
  }
  function fadeIn(tl, sel, at, d) { tl.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: d || 0.45, ease: "power1.out" }, at); }
  // arrow: an SVG <path> drawn from start to end (needs pathLength=1 and stroke-dasharray 1)
  function draw(tl, sel, at, d) {
    tl.fromTo(sel, { strokeDashoffset: 1.1, opacity: 1 }, { strokeDashoffset: 0, duration: d || 0.5, ease: "power2.inOut" }, at);
  }
  // a labelled packet travelling along a straight line
  function packet(tl, sel, x0, y0, x1, y1, at, d) {
    tl.fromTo(sel, { left: x0, top: y0, opacity: 0 }, { opacity: 1, duration: 0.12 }, at);
    tl.to(sel, { left: x1, top: y1, duration: d, ease: "power1.inOut" }, at);
    tl.to(sel, { opacity: 0, duration: 0.2 }, at + d);
  }
  function glow(tl, sel, at, color) {
    tl.fromTo(sel, { boxShadow: `0 0 0px 0px ${color}` }, { boxShadow: `0 0 40px 8px ${color}`, duration: 0.25, yoyo: true, repeat: 1 }, at);
  }
  function count(tl, sel, a, b, at, d, fmt) {
    const o = { v: a }, el = () => document.querySelector(sel);
    tl.fromTo(o, { v: a }, { v: b, duration: d, ease: "none",
      onUpdate: () => { const e = el(); if (e) e.textContent = fmt(Math.round(o.v)); } }, at);
  }
  function ring(tl, sel, at, n, gap) {
    for (let i = 0; i < n; i++) tl.fromTo(sel, { opacity: 0.9, scale: 1 }, { opacity: 0, scale: 1.35, duration: gap * 0.9, ease: "power1.out" }, at + i * gap);
  }
  return { pop, out, heads, cam, fadeIn, draw, packet, glow, count, ring };
})();
