/* Shared per-frame helpers for the AI-agents reel scenes. */
window.AGX = {
  /** Place every agent at its spot with a small idle bob; f(i, a) may return overrides for agent i. */
  agents(W, t, f) {
    W.agents.forEach((a, i) => {
      const base = { x: a.x, z: a.z, ry: 0, bob: 0.015 * Math.sin(t * 2.2 + i), face: "idle", vis: true };
      a.set(Object.assign(base, f ? f(i, a) || {} : {}));
    });
  },
  /** DOM tag pinned to a 3D point. */
  tag(ov, html, color, size) { return BK.div("ct-tag3d", html, ov, { "--c": color || "#22d3ee", opacity: 0, fontSize: size || "28px" }); },
  pin(C, el, x, y, z, op, dy = 0) { C.pin(el, x, y, z, dy); el.style.opacity = op; },
  ease: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  lerp: (a, b, k) => a + (b - a) * k,
  pop: (t, a, d = 0.35) => { const k = Math.max(0, Math.min(1, (t - a) / d)); if (k <= 0) return 0; const c = 1.70158 * 1.4; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
};
