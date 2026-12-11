/* Camera over the world: a point (cx, cy) in world px lands at (540, 790), the middle of the content band at zoom s. */
window.WD = (function () {
  const to = (cx, cy, s) => ({ x: 540 - cx * s, y: 790 - cy * s, scale: s });
  function cam(tl, sel, pts) {
    tl.set(sel, Object.assign({ transformOrigin: "0px 0px" }, to(pts[0][1], pts[0][2], pts[0][3])), 0);
    for (let i = 1; i < pts.length; i++) {
      const [t, cx, cy, s, d] = pts[i];
      tl.to(sel, Object.assign({ duration: d || 1.0, ease: "power2.inOut" }, to(cx, cy, s)), t);
    }
  }
  function inr(n) {
    n = Math.round(n); const s = String(n); if (s.length <= 3) return s;
    return s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + s.slice(-3);
  }
  const big = (n) => (n >= 1e7 ? inr(n / 1e7) + " CR" : inr(n));
  return { cam, inr, big };
})();
