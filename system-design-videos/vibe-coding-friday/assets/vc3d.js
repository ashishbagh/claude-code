/* Vibe-coding Friday reel world: noir low-poly city (City3D) with a startup office on a campus plate in the middle.
   Rohan (Kridha-style person) + one white robot AI agent, a desk with laptop, a big dashboard screen, the PRODUCTION DB
   (glowing stacked discs made of wedges, can shatter + rebuild), an app-server rack, a code-freeze sign, and a small
   Goa beach corner (sand, palm, sea) at the front-right of the plate.
     const W = VCWorld(canvas);  W.db.set({ k: 0.5, tint: "#f2594b" });  */
window.VCWorld = function (canvas, o = {}) {
  const res = []; for (let c = 3; c <= 5; c++) for (let r = 3; r <= 5; r++) res.push([c, r]);
  const C = City3D(canvas, Object.assign({ seed: 9, noLamps: 7.2, reserve: res, plaza: [[3, 6], [4, 6], [5, 6]], cars: 12 }, o));
  const L = Lab3D(C);
  const add = (m) => { C.scene.add(m); return m; };
  const S = (c, e, x = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, emissive: e || 0, flatShading: true, roughness: 0.6, metalness: 0.1 }, x));
  const G = (c, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), transparent: true, opacity: op, depthWrite: false, fog: false });
  const mesh = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (p || C.scene).add(m); return m; };
  const tex = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return { c, t, draw: (f) => { const g = c.getContext("2d"); g.clearRect(0, 0, w, h); f(g, w, h); t.needsUpdate = true; } }; };

  // campus plate (office floor)
  const span = 3 * C.BL + 2 * C.RD + 0.3;
  mesh(new THREE.BoxGeometry(span, 0.06, span), new THREE.MeshLambertMaterial({ color: 0x15182a, emissive: 0x04050d }), 0, 0.06, 0);
  const edge = add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(span, 0.06, span)), new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.45 })));
  edge.position.set(0, 0.06, 0);
  // office rug
  mesh(new THREE.BoxGeometry(4.6, 0.02, 3.0), S(0x232a4a, 0x070a18), 0, 0.1, 0.4);

  // ---- desk + laptop (laptop screen faces +z / camera) ----
  const desk = new THREE.Group(); desk.position.set(-0.55, 0.1, 0.25); add(desk);
  mesh(new THREE.BoxGeometry(1.3, 0.06, 0.62), S(0xc9a27a), 0, 0.62, 0, desk);
  [[-0.58, -0.25], [0.58, -0.25], [-0.58, 0.25], [0.58, 0.25]].forEach(([x, z]) => mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), S(0x6b4a30), x, 0.3, z, desk));
  mesh(new THREE.BoxGeometry(0.5, 0.025, 0.34), S(0x9aa6c8), 0.05, 0.66, 0.05, desk);
  const lapT = tex(256, 160);
  const lapS = mesh(new THREE.PlaneGeometry(0.5, 0.31), new THREE.MeshBasicMaterial({ map: lapT.t }), 0.05, 0.83, -0.12, desk); lapS.rotation.x = -0.12;
  mesh(new THREE.BoxGeometry(0.52, 0.33, 0.02), S(0x2a2f45), 0.05, 0.83, -0.135, desk).rotation.x = -0.12;
  const mug = mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 10), S(0xf1e9dc), -0.42, 0.7, 0.08, desk);
  const lap = (mode) => lapT.draw((g, w, h) => {
    const bg = mode === "error" ? "#3a0d12" : mode === "ok" ? "#0b2a1f" : "#0b1230"; g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.font = "bold 22px monospace"; g.fillStyle = mode === "error" ? "#ff6b6b" : "#5ef0ff";
    const L = mode === "error" ? ["DROP TABLE users;", "ERROR: 0 rows", "💀💀💀"] : mode === "ok" ? ["rollback ✓", "users restored", "😮‍💨"] : ["// vibe coding ✨", "ai.build(app)", "deploy --prod 🚀", "tests: skip 😎"];
    L.forEach((s, i) => g.fillText(s, 14, 34 + i * 32)); });
  lap("code");

  // ---- big dashboard screen behind (board from Lab3D) ----
  const dash = L.board(0, 2.35, -1.6, 3.4, 1.9);

  // ---- PRODUCTION DB: 3 discs × 8 wedges ----
  const dbG = new THREE.Group(); dbG.position.set(2.55, 0.1, -0.35); add(dbG);
  const wedges = [];
  for (let d = 0; d < 3; d++) for (let k = 0; k < 8; k++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.36, 6, 1, false, k * Math.PI / 4, Math.PI / 4), S(0x2563eb, 0x0b2a6b));
    m.userData = { d, k, a: k * Math.PI / 4 + Math.PI / 8 }; dbG.add(m); wedges.push(m);
  }
  const dbRings = [0, 1, 2, 3].map((d) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.025, 6, 40), G("#5ef0ff", 0.9)); r.rotation.x = Math.PI / 2; dbG.add(r); return r; });
  const dbHalo = C.halo("#4da3ff", 3.4, 0.35); dbHalo.position.set(0, 0.7, 0); dbG.add(dbHalo);
  const db = { g: dbG, set: ({ op = 1, k = 0, tint = "#4da3ff", t = 0, s = 1 } = {}) => {
    dbG.visible = op > 0.01; dbG.scale.setScalar(s);
    const col = new THREE.Color(tint);
    wedges.forEach((m) => { const { d, k: kk, a } = m.userData, r = k * (1.3 + 0.25 * ((kk * 7 + d * 3) % 5)), up = k * (0.9 + d * 0.5) - 2.2 * k * k;
      m.position.set(Math.sin(a) * r, 0.2 + d * 0.4 + Math.max(-0.05 - d * 0.4, up), Math.cos(a) * r);
      m.rotation.set(k * (kk - 4) * 0.9, 0, k * (d - 1) * 1.4);
      m.material.color.copy(col).multiplyScalar(0.55); m.material.emissive.copy(col).multiplyScalar(0.25); });
    dbRings.forEach((r, i) => { r.position.y = 0.02 + i * 0.4; r.material.opacity = (1 - Math.min(1, k * 3)) * 0.9 * op; r.material.color.set(tint); });
    dbHalo.material.opacity = (0.35 + 0.15 * Math.sin(t * 6)) * op * (1 - 0.7 * k); dbHalo.material.color.set(tint); } };

  // ---- app-server rack (Lab3D rack) ----
  const rack = L.rack(-2.75, -0.55);

  // ---- code-freeze sign on a stand ----
  const signT = tex(512, 200);
  signT.draw((g, w, h) => { g.fillStyle = "#0a1a3a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5ef0ff"; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = "#bfefff"; g.font = "900 78px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🔒 CODE FREEZE", w / 2, h / 2 + 4); });
  const sign = new THREE.Group(); sign.position.set(1.35, 0.1, 1.2); add(sign);
  mesh(new THREE.CylinderGeometry(0.025, 0.03, 1.1, 6), S(0x8a94c8), 0, 0.55, 0, sign);
  mesh(new THREE.PlaneGeometry(1.1, 0.43), new THREE.MeshBasicMaterial({ map: signT.t, transparent: true, side: THREE.DoubleSide }), 0, 1.25, 0, sign);
  const signH = C.halo("#5ef0ff", 2.2, 0.25); signH.position.set(0, 1.25, -0.05); sign.add(signH);
  const signSet = ({ op = 1, s = 1 } = {}) => { sign.visible = op > 0.01; sign.scale.setScalar(Math.max(0.01, s)); };

  // ---- suitcase ----
  const suit = new THREE.Group(); add(suit);
  mesh(new THREE.BoxGeometry(0.3, 0.38, 0.14), S(0xf59a3c, 0x2a1400), 0, 0.22, 0, suit);
  mesh(new THREE.BoxGeometry(0.12, 0.04, 0.03), S(0x333333), 0, 0.43, 0, suit);
  [-0.09, 0.09].forEach((x) => mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 8), S(0x111111), x, 0.03, 0, suit).rotation.z = Math.PI / 2);

  // ---- Goa beach corner (front-right) ----
  const beach = new THREE.Group(); beach.position.set(3.9, 0.1, 4.2); add(beach);
  const sand = mesh(new THREE.CylinderGeometry(2.0, 2.1, 0.06, 24), S(0xf1d39a, 0x3a2a10), 0, 0.02, 0, beach);
  void sand;
  const sea = mesh(new THREE.BoxGeometry(4.6, 0.04, 1.4), S(0x14a3b8, 0x05404a, { transparent: true, opacity: 0.9 }), 0, 0.03, -2.2, beach);
  const foam = mesh(new THREE.BoxGeometry(4.4, 0.05, 0.12), G("#e9fbff", 0.8), 0, 0.06, -1.5, beach);
  const palm = new THREE.Group(); palm.position.set(-1.1, 0, -0.6); beach.add(palm);
  for (let i = 0; i < 6; i++) { const s = mesh(new THREE.CylinderGeometry(0.07 - i * 0.006, 0.08 - i * 0.006, 0.36, 6), S(0x8b5a2b), 0.05 * i * i * 0.08, 0.18 + i * 0.34, 0, palm); s.rotation.z = -0.06 * i; }
  for (let i = 0; i < 6; i++) { const lf = mesh(new THREE.ConeGeometry(0.16, 1.0, 4), S(0x2fbf8a, 0x0a3a24), 0, 2.1, 0, palm);
    lf.rotation.set(0, i * Math.PI / 3, 1.25); lf.position.set(Math.cos(i * Math.PI / 3) * 0.42 + 0.2, 2.0, Math.sin(i * Math.PI / 3) * 0.42); lf.rotation.order = "YXZ"; lf.rotation.y = -i * Math.PI / 3; lf.rotation.z = 0; lf.rotation.x = 1.1; }
  const chair = new THREE.Group(); chair.position.set(0.7, 0, 0.3); beach.add(chair);
  mesh(new THREE.BoxGeometry(0.5, 0.05, 1.0), S(0xff7ab8), 0, 0.22, 0, chair);
  const back = mesh(new THREE.BoxGeometry(0.5, 0.05, 0.6), S(0xff7ab8), 0, 0.42, -0.55, chair); back.rotation.x = -0.9;
  const umb = mesh(new THREE.ConeGeometry(0.9, 0.35, 8), S(0xffc83d, 0x2a2000), 1.5, 1.6, -0.3, beach); void umb;
  mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.5, 6), S(0xdddddd), 1.5, 0.75, -0.3, beach);
  const sun = L.icon("☀️", 1.4);
  const beachSet = ({ op = 1, t = 0 } = {}) => { beach.visible = op > 0.01; foam.position.z = -1.5 + 0.08 * Math.sin(t * 2); foam.material.opacity = 0.5 + 0.3 * Math.sin(t * 2);
    sea.material.emissive.setHex(0x05404a); sun.set({ op: op, x: 5.6, y: 3.4, z: 1.2, s: 1 }); };
  beachSet({ op: 0 });

  // ---- characters ----
  const rohan = C.person({ shirt: 0xffc83d, shirt2: 0xf59a3c, pants: 0x22264a, hair: "short", phone: true });
  // sunglasses for Rohan (toggle)
  const shades = new THREE.Group(); rohan.head.add(shades);
  [-1, 1].forEach((sd) => mesh(new THREE.BoxGeometry(0.085, 0.05, 0.01), S(0x0b0b10, 0, { metalness: 0.6, roughness: 0.2 }), sd * 0.057, 0.008, 0.158, shades));
  mesh(new THREE.BoxGeometry(0.2, 0.012, 0.01), S(0x0b0b10), 0, 0.03, 0.158, shades);
  const bot = L.robot({ color: 0xffffff, shell: 0xffffff, tip: "#5ef0ff" });
  const sweat = [0, 1].map(() => L.icon("💦", 0.28));
  const icons = { rocket: L.icon("🚀", 0.6), party: L.icon("🎉", 0.6), lock: L.icon("🔒", 0.5), skull: L.icon("💀", 0.6), fire: L.icon("🔥", 0.55), plane: L.icon("✈️", 0.5) };
  const fw = [C.firework(-2, 4.2, -2.5, "#ffc83d"), C.firework(2.4, 4.6, -2.8, "#ff7ab8"), C.firework(0, 5.2, -3.2, "#2fbf8a")];

  const api = { C, L, lap, dash, db, rack, signSet, suit, beachSet, rohan, shades, bot, sweat, icons, fw, mug,
    ROHAN: [-0.7, 0.95], BOT: [0.5, 0.95], DB: [2.55, -0.35], BEACH: [3.9, 4.2] };
  /** Shift the whole 3D picture up by px (subjects sit higher in the 9:16 frame). */
  api.lift = (px) => C.camera.setViewOffset(1080, 1920, 0, px, 1080, 1920);
  // cinematic finish: scenes keep calling C.render(); per-frame extras (focus point, flash, chromatic shake) via api.shot
  const fx = window.FX3D ? FX3D(C, o.fx) : null; api.fx = fx; api._t = 0; api.shot = {};
  if (fx) C.render = () => { fx.render(api._t, api.shot); api.shot = {}; };
  /** Idle defaults every frame; scenes override. */
  api.base = (t, { rohanOn = true, botOn = true, shadesOn = false } = {}) => {
    api._t = t;
    rohan.set({ x: -0.7, z: 0.95, ry: 0.15, vis: rohanOn, blink: (t % 3.1) < 0.12 ? 1 : 0 });
    shades.visible = shadesOn;
    bot.set({ x: 0.5, z: 0.95, ry: -0.25, vis: botOn, bob: 0.02 * Math.sin(t * 2.4), face: "idle" });
    sweat.forEach((s) => s.set({ op: 0 }));
    Object.values(icons).forEach((i) => i.set({ op: 0 }));
    fw.forEach((f) => f(0));
    rack.set({ op: 1, load: 0.3, t });
    signSet({ op: 0 });
    suit.visible = false;
    beachSet({ op: 0, t });
  };
  return api;
};
