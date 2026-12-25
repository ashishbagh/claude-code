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
    return { boom: BOOM, warn: sm((t - 2.5) / 0.5), alarm: sm((d - 0.12) / 0.4), lift: 110, cam: { pos: c.pos, look: c.look, fov: c.fov, roll },
      focusAt: t > 4.2 && t < 6.2 ? [-0.3, 1, 3] : [0, 1.6, 1.4], sweat: panic && d < 0.05, count: cnt,
      bot: { x: -0.42 - 0.16 * blown, z: 3.0 + 0.75 * blown, y: 0.16 * Math.sin(Math.min(1, Math.max(0, d) / 0.7) * Math.PI), ry: t < 2.4 ? 0.25 : (panic ? 0.12 + 0.09 * Math.sin(t * 24) : 0.45 * Math.sin((t - 2.4) * 1.4)) , face: panic ? "alert" : t > 2.5 ? "think" : "idle",
        armUp: panic && d < 0 ? 0.35 + 0.35 * Math.abs(Math.sin(t * 14)) : d > 0 ? 0.95 : 0, tilt: d > 0 ? 0.3 * Math.exp(-d) * Math.sin(d * 7) : panic ? 0.05 * Math.sin(t * 30) : 0.06 * Math.sin(t * 1.5), bob: panic && d < 0 ? 0.03 * Math.abs(Math.sin(t * 20)) : 0.012 * Math.sin(t * 2.4) },
      holo: q ? sm((t - 2.5) / 0.25) * (1 - sm((t - 4.2) / 0.25)) : sm((t - 8.15) / 0.3), holoAt: q ? [0.5, 1.62, 3.0, 0.34] : [0, 2.2 - 0.35 * sm((t - 10) / 2), 0.6, 0.86],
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

/* Direction for the other scenes. Each returns the state for Vault3D.render (or Beach3D for the Goa half of ConfessShot). */
(function () {
  const cl = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, pr = (t, a, d) => sm((t - a) / d);
  const hop = (t, w = 9) => Math.abs(Math.sin(t * w)), NEVER = 1e4;
  // s2: they build the tower plate by plate, launch, users stream in
  const camL = CamPath([[0, [0.15, 1.2, 8.6], [0, 1.3, 2.2], 44], [2.6, [0.2, 1.2, 8.6], [0, 1.45, 1.4], 46], [8.2, [-0.9, 1.1, 9.4], [0, 1.95, 0.2], 48], [10.2, [-1.5, 0.8, 9.0], [0, 2.3, 0], 52], [13.4, [0.6, 1.7, 10.4], [0, 2.0, 0], 50], [15.3, [1.6, 2.3, 10.6], [0, 1.95, 0], 50]]);
  window.LaunchShot = (t) => { const c = camL(t), cheer = pr(t, 10, 0.3), n = t < 11.2 ? 0 : t < 12.5 ? 100 : t < 13.6 ? 10000 : 100000;
    return { boom: NEVER, cam: { pos: c.pos, look: c.look, fov: c.fov }, lift: 110, focusAt: t < 3 ? [0, 1, 3] : [0, 1.6, 1.2], count: n, grow: 0.02 + 0.98 * cl((t - 2.7) / 5.6), users: 0.02 * pr(t, 11.2, 0.6) + 0.26 * pr(t, 12.4, 0.8) + 0.86 * pr(t, 13.4, 1.3),
      beam: pr(t, 8.7, 0.25) * (1 - pr(t, 9.6, 1.6)), wave: t > 8.8 && t < 11 ? 1 + 5.5 * (t - 8.8) : -1, flash: 0.12 * Math.exp(-Math.abs(t - 8.85) * 9),
      rohan: { x: -0.72, z: 3.0, ry: t > 2.6 && t < 8.3 ? 0.5 : 0.18, reach: t > 2.7 && t < 8.3 ? 0.9 + 0.2 * Math.sin(t * 15) : 0, talk: t < 2 ? 1 : 0, armUp: cheer * (1.6 + 0.25 * Math.sin(t * 11)), y: 0.14 * cheer * hop(t, 7) },
      bot: { x: 0.66, z: 3.0, ry: -0.2, face: cheer ? "happy" : t > 2.7 && t < 8 ? "think" : "idle", wave: t > 1.7 && t < 3.2 ? t : 0, armUp: t > 3.2 && t < 8.3 ? 0.5 + 0.3 * Math.sin(t * 13) : cheer * 0.95, y: 0.12 * cheer * hop(t + 0.2, 7), bob: 0.012 * Math.sin(t * 2.4) } }; };
  // s3: code freeze literally freezes the vault; Rohan leaves; "trust me"
  const camF = CamPath([[0, [0.1, 1.2, 8.5], [0, 1.6, 1.4], 46], [3.6, [0.15, 1.2, 8.3], [0, 1.6, 1.4], 46], [5.0, [0.9, 1.3, 9.2], [0, 1.8, 0.6], 48], [6.6, [0.3, 1.25, 9.4], [-0.2, 1.65, 1.0], 48], [7.9, [0.0, 1.25, 9.6], [-0.6, 1.6, 1.2], 48], [8.7, [0.9, 1.3, 7.2], [0.62, 1.42, 3.0], 42], [11.4, [0.8, 1.25, 6.5], [0.62, 1.42, 3.0], 40]]);
  window.FreezeShot = (t) => { const c = camF(t), I = pr(t, 4.0, 1.3), wk = cl((t - 6.7) / 2.3), rx = -0.72 - 2.6 * wk, rz = 3.0 + 1.1 * wk, joy = 1 - pr(t, 1.2, 0.3);
    return { boom: NEVER, cam: { pos: c.pos, look: c.look, fov: c.fov }, lift: 110, focusAt: t > 7.6 ? [0.66, 1, 3] : [0, 1.5, 1.6], ice: I, ut: t < 4 ? t : 4 + 0.6 * (1 - Math.exp(-(t - 4) * 2)), tone: "#8fdcff", toneK: 0.75 * I, wave: t > 4 && t < 6 ? 1 + 5 * (t - 4) : -1, flash: 0.22 * Math.exp(-Math.abs(t - 4.05) * 8),
      rohan: { x: rx, z: rz, vis: wk < 0.99, ry: wk > 0 ? -1.25 : 0.35, walk: wk > 0 && wk < 1 ? t * 1.7 : 0, talk: t > 3.3 && t < 6.6 ? 1 : 0, armUp: joy * 1.5 + (t > 4 && t < 5.2 ? 0.8 : 0) + (t > 5.4 && t < 6.4 ? 1.2 + 0.2 * Math.sin(t * 16) : 0), y: 0.12 * joy * hop(t, 7) },
      suit: t > 6.3 && wk < 0.99 ? [rx + 0.5 * pr(t, 6.3, 0.3) - 0.02, 0, rz - 0.05, 0.25] : null,
      bot: { x: 0.66, z: 3.0, ry: t > 8 ? 0.05 : -0.55, face: t > 9.1 ? "happy" : "idle", armUp: 0.95 * pr(t, 9.2, 0.25), tilt: 0.2 * pr(t, 10.25, 0.25), bob: 0.012 * Math.sin(t * 2.4) } }; };
  // s5: beach until 12.2 s, then the shattered vault pulls itself back together
  const camB = CamPath([[0, [-1.9, 1.5, 6.9], [0.15, 1.5, -1.0], 48], [2.6, [-0.2, 1.35, 5.8], [0.5, 1.2, 0.2], 44], [10.2, [0.1, 1.3, 5.4], [0.5, 1.15, 0.2], 44], [11.0, [0.2, 1.3, 6.0], [0.55, 1.15, 0.6], 44], [12.4, [0.25, 1.3, 5.9], [0.55, 1.15, 0.6], 44]]);
  window.BeachShot = (t) => { const c = camB(t), up = t > 10.35; return { cam: { pos: c.pos, look: c.look, fov: c.fov }, lift: 110, shades: t < 4.6,
    rohan: { x: 0, y: up ? 0 : 0.14, z: up ? 0.95 : 0.2, ry: -0.25, sit: up ? 0 : 1, armUp: 0.75 * pr(t, 1.2, 0.4), shake: t > 8.7 && t < 10.3 ? 0.35 * Math.sin(t * 10) : 0, talk: t > 10.4 && t < 12.2 ? 1 : 0, tap: t > 11 ? 0.65 + 0.2 * Math.sin(t * 17) : 0 } }; };
  const camR = CamPath([[12.2, [1.7, 0.8, 9.2], [0, 1.8, 0], 52], [14.0, [-0.6, 1.0, 9.0], [0, 1.85, 0], 50], [15.1, [-0.1, 1.2, 8.0], [0.1, 1.6, 1.6], 46], [16.8, [0.1, 1.2, 7.5], [0.1, 1.55, 1.8], 46]]);
  window.RebuildShot = (t) => { const c = camR(t), rb = cl((t - 12.45) / 1.35); return { boom: -20, rebuild: rb, cam: { pos: c.pos, look: c.look, fov: c.fov }, lift: 110, focusAt: [0, 1.6, 1.4], alarm: 1 - pr(t, 12.7, 0.9), tone: "#2be39a", toneK: pr(t, 12.5, 0.9), wave: t > 13.75 && t < 15 ? 1 + 6 * (t - 13.75) : -1, flash: 0.25 * Math.exp(-Math.abs(t - 13.8) * 8),
    bot: { x: 0.0, z: 3.1, ry: t > 14.6 ? 0.1 + 0.06 * Math.sin(t * 20) : -0.35, face: t > 14.6 ? "alert" : "think", tilt: -0.16 * pr(t, 15.2, 0.3), armUp: 0, bob: 0.012 * Math.sin(t * 2.4) }, sweat: t > 14.7 }; };
  // s6: slow documentary orbit; the real deletion happens on "delete"
  const camD = CamPath([[0, [2.4, 1.3, 9.8], [0, 1.75, 0], 50], [15.0, [-1.6, 1.0, 8.9], [0, 1.75, 0], 50], [17.2, [-1.2, 1.3, 9.6], [0, 1.6, 0], 52], [20.8, [0.4, 2.6, 10.6], [0, 1.3, 0], 50]]);
  window.RealShot = (t) => { const B = 15.38, d = t - B, c = camD(t); return { boom: B, alarm: pr(d, 0.12, 0.4), cam: { pos: c.pos, look: c.look, fov: c.fov }, lift: 60, focusAt: [0, 1.6, 1.4], ice: pr(t, 11.6, 0.8) * (d > 0 ? 0 : 1), tone: "#8fdcff", toneK: 0.6 * pr(t, 11.6, 0.8) * (d > 0 ? 0 : 1), sweat: d > 0,
      bot: { x: 0.5, z: 3.0, ry: -0.2 + (d > 0 ? 0.07 * Math.sin(t * 20) : 0), face: d > -0.4 ? "alert" : "idle", armUp: d > 0 ? 0.9 : 0, bob: 0.012 * Math.sin(t * 2.4) } }; };
  // s7: safe green vault under a dome, one lesson at a time, then a pull-out for the outro
  const camS = CamPath([[0, [-0.5, 1.2, 9.3], [0, 1.65, 0.6], 48], [10.8, [0.6, 1.3, 9.8], [0, 1.7, 0.4], 48], [13.0, [0.2, 2.6, 12.5], [0, 1.0, 0], 48], [17.4, [-0.5, 3.0, 13.6], [0, 0.8, 0], 48]]);
  window.LessonShot = (t) => { const c = camS(t); return { boom: NEVER, cam: { pos: c.pos, look: c.look, fov: c.fov }, lift: 110 - 330 * pr(t, 10.8, 1.6), focusAt: [0, 1.4, 1.8], tone: "#2be39a", shield: pr(t, 0.9, 1.0), wave: -1,
      rohan: { x: -0.8, z: 3.3, ry: 0.18, shades: false, talk: t < 10.4 ? 1 : 0, armUp: (t > 9.1 && t < 10.8 ? 1.1 + 0.2 * Math.sin(t * 15) : 0) + 1.5 * pr(t, 11, 0.3), y: 0.08 * pr(t, 11, 0.3) * hop(t, 6) },
      bot: { x: 0.74, z: 3.3, ry: -0.18, face: t > 9.1 ? "happy" : "idle", armUp: t > 11 ? 0.95 : 0, tilt: t > 1 && t < 3.6 ? 0.15 : 0, bob: 0.012 * Math.sin(t * 2.4) } }; };
})();

/* s1 with the spoken hook in front (6.3 s): the hook plays over the first blast, "Friday shaam chhe baje" replays it from the calm vault
   (second blast on "delete" 10.8), then the original scene continues. tau = time on HookShot's own clock. */
window.HookTau = (t) => t < 6.25 ? t : t < 10.8 ? 1.55 * (t - 6.25) / 4.55 : t < 12.95 ? t - 9.25 : t - 6.3;
window.HookLong = (t) => {
  const s = HookShot(HookTau(t));
  if (t >= 6.25 && t < 10.8) { s.bot.face = t < 8.4 ? "idle" : "think"; s.bot.armUp = t < 8.4 ? 0 : 0.5 + 0.3 * Math.sin(t * 13); s.bot.ry = 0.15; s.bot.bob = 0.012 * Math.sin(t * 2.4); }
  if (t >= 6.25 && t < 12.95) s.cam.pos = [-s.cam.pos[0], s.cam.pos[1], s.cam.pos[2]];
  return s;
};
