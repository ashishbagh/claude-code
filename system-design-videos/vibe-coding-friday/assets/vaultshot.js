/* Direction for the 2 AM vault scene: camera, acting and cues as a pure function of scene time t. */
window.VaultShot = (function () {
  const cam = CamPath([
    [0, [1.3, 0.75, 10.6], [0, 2.0, 0], 46],
    [2.4, [1.15, 1.05, 8.3], [0.0, 1.75, 0.5], 46],
    [4.2, [0.7, 1.35, 6.9], [-0.1, 1.45, 1.6], 44],
    [5.3, [0.05, 1.25, 5.75], [-0.3, 1.12, 3.0], 42],
    [6.9, [0.55, 1.05, 6.7], [-0.12, 1.45, 1.8], 46],
    [7.45, [0.9, 0.95, 7.7], [0, 1.7, 0.6], 50],
    [8.0, [1.4, 0.7, 8.6], [-0.2, 1.75, 0.2], 54],
    [9.8, [-1.5, 0.85, 8.2], [0, 1.65, 0.2], 52],
    [11.3, [-0.7, 3.3, 9.4], [0, 1.35, 0], 50],
    [13.0, [0, 4.6, 10.4], [0, 1.1, 0], 50],
  ]);
  const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  return (t) => {
    const BOOM = 7.45, d = t - BOOM, panic = t > 4.3, c = cam(t), cnt = t < 8.2 ? 100000 : Math.round(100000 * (1 - sm((t - 8.2) / 2.05)));
    const roll = d > 0 ? 0.07 * Math.exp(-d * 0.9) * Math.sin(d * 2.2 + 0.4) : 0, blown = d > 0 ? 1 - Math.exp(-d * 2.4) : 0;
    const q = t > 2.5 && t < 4.5;
    return { boom: BOOM, warn: sm((t - 2.5) / 0.5), alarm: sm((d - 0.12) / 0.4), lift: 90 + 90 * sm((t - 4.2) / 1.1) * (1 - sm((t - 5.3) / 1.4)) + 190 * sm((t - 9.2) / 1.4), bg: sm((t - 11.3) / 0.35), cam: { pos: c.pos, look: c.look, fov: c.fov, roll },
      focusAt: t > 4.2 && t < 6.2 ? [-0.3, 1, 3] : [0, 1.6, 1.4], sweat: panic && d < 0.05, count: cnt,
      bot: { x: -0.42 - 0.16 * blown, z: 3.0 + 0.75 * blown, y: 0.16 * Math.sin(Math.min(1, Math.max(0, d) / 0.7) * Math.PI), ry: t < 2.4 ? 0.25 : (panic ? 0.12 + 0.09 * Math.sin(t * 24) : 0.45 * Math.sin((t - 2.4) * 1.4)) , face: panic ? "alert" : t > 2.5 ? "think" : "idle",
        armUp: panic && d < 0 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 14)) : d > 0 ? 0.95 : 0, tilt: d > 0 ? 0.3 * Math.exp(-d) * Math.sin(d * 7) : panic ? 0.05 * Math.sin(t * 30) : 0.06 * Math.sin(t * 1.5), bob: panic && d < 0 ? 0.03 * Math.abs(Math.sin(t * 20)) : 0.012 * Math.sin(t * 2.4) },
      holo: 0, _h: q ? sm((t - 2.5) / 0.25) * (1 - sm((t - 4.2) / 0.25)) : sm((t - 8.15) / 0.3), holoAt: q ? [0.5, 1.62, 3.0, 0.34] : [0, 2.2 - 0.35 * sm((t - 10) / 2), 0.6, 0.86],
      holoText: q ? ["0 rows", "SELECT * FROM users", "#ffb24a"] : [cnt.toLocaleString("en-IN"), cnt ? "USERS DELETING…" : "USERS LEFT", cnt ? "#ff9a7a" : "#ff4a36"] };
  };
})();

/* Direction for the opening hook: blast in the first two seconds, robot close-up on the line, then the title over the healthy database. */
window.HookShot = (function () {
  const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const cam = CamPath([[0, [0.7, 1.1, 8.4], [0, 1.9, 0], 48], [1.3, [0.8, 1.0, 8.0], [0, 1.9, 0], 48], [2.4, [1.2, 0.8, 8.7], [-0.1, 1.9, 0.2], 54], [5.6, [-1.0, 0.95, 8.3], [-0.1, 1.8, 0.3], 52],
    [6.7, [-0.15, 1.3, 6.9], [-0.55, 1.42, 3.7], 42], [11.6, [-0.35, 1.25, 6.6], [-0.55, 1.42, 3.7], 42]]);
  const cam2 = CamPath([[11.7, [0.9, 1.0, 9.4], [0, 2.05, 0], 48], [13.6, [0.4, 1.15, 8.6], [0, 2.05, 0], 48]]);
  return (t) => {
    const title = t >= 11.7, B = title ? 99 : 1.55, d = t - B, c = title ? cam2(t) : cam(t), blown = d > 0 ? 1 - Math.exp(-d * 2.4) : 0;
    return { boom: B, warn: 0, alarm: sm((d - 0.12) / 0.4), bg: title || d < 0 ? 0 : sm((t - 6.4) / 0.4), lift: title ? 90 : 90 + 230 * sm((t - 5.6) / 1.1), cam: { pos: c.pos, look: c.look, fov: c.fov, roll: d > 0 ? 0.05 * Math.exp(-d) * Math.sin(d * 2.2) : 0 },
      focusAt: t > 6.3 && !title ? [-0.55, 1, 3.7] : [0, 1.6, 1.4], sweat: t > 6.3 && !title,
      bot: { x: -0.42 - 0.14 * blown, z: 3.0 + 0.7 * blown, y: d > 0 ? 0.16 * Math.sin(Math.min(1, d / 0.7) * Math.PI) : 0, ry: title ? 0.2 : 0.1 + (d < 0 || t > 6.3 ? 0.07 * Math.sin(t * 22) : 0), face: title ? "idle" : "alert",
        armUp: title ? 0 : 0.8 + 0.12 * Math.sin(t * 14), tilt: d > 0 ? 0.25 * Math.exp(-d) * Math.sin(d * 7) : 0, bob: t > 6.3 && !title ? 0.02 * Math.abs(Math.sin(t * 16)) : 0.012 * Math.sin(t * 2.4) } };
  };
})();
