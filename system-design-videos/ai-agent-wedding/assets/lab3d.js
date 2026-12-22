/* AI-lab props for the "AI agents ki shaadi" reel, on top of City3D (Three.js r159, low-poly night city).
   Kridha-style robot agents (big faceted head, glowing visor face with expressions, antenna, chest light),
   sandbox dome, holographic message board, wedding arch, baby robot, internet tower + machine + pipe,
   GPU compute rack, training ring, alignment-monitor camera, kill switch, guardrail fence.
     const L = Lab3D(C);  const r = L.robot({ color: 0x4da3ff }); r.set({ x, z, face: "love" });  */
window.Lab3D = function (C) {
  const scene = C.scene, add = C.add, halo = C.halo;
  const ctex = (w, h, paint) => { const c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const Sm = (c, e, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, emissive: e || 0x000000, flatShading: true, roughness: 0.55, metalness: 0.15 }, o));
  const glow = (color, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: op,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const mesh = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); (parent || scene).add(m); return m; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  // ---- robot faces (canvas textures, one per expression) ---------------------------------------------
  const heartPath = (g, cx, cy, s) => { g.beginPath(); g.moveTo(cx, cy + s * 0.9);
    g.bezierCurveTo(cx - s * 1.6, cy - s * 0.2, cx - s * 0.7, cy - s * 1.3, cx, cy - s * 0.45);
    g.bezierCurveTo(cx + s * 0.7, cy - s * 1.3, cx + s * 1.6, cy - s * 0.2, cx, cy + s * 0.9); g.closePath(); };
  const faceTex = {};
  const FACE = (kind, eye = "#5ef0ff") => {
    const k = kind + eye; if (faceTex[k]) return faceTex[k];
    faceTex[k] = ctex(512, 384, (g, w0, h0) => { g.scale(2, 2); const w = 256, h = 192;
      g.fillStyle = kind === "off" ? "#05070f" : "#0a1030"; rr(g, 0, 0, w, h, 70); g.fill();
      const gr = g.createRadialGradient(w / 2, h * 0.35, 10, w / 2, h / 2, w * 0.7); gr.addColorStop(0, "rgba(120,180,255,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      if (kind === "off") return;
      const col = kind === "alert" ? "#ff5a4d" : eye;
      g.shadowColor = col; g.shadowBlur = 22; g.fillStyle = col; g.strokeStyle = col; g.lineCap = "round";
      const L = [86, 82], R = [170, 82];
      if (kind === "idle" || kind === "alert" || kind === "think") {
        [L, R].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, kind === "think" ? y - 8 : y, 20, 30, 0, 0, Math.PI * 2); g.fill(); });
        g.shadowBlur = 0; g.fillStyle = "#fff"; [L, R].forEach(([x, y]) => { g.beginPath(); g.arc(x + 7, (kind === "think" ? y - 8 : y) - 11, 7, 0, Math.PI * 2); g.fill(); });
      } else if (kind === "happy") {
        g.lineWidth = 15; [L, R].forEach(([x, y]) => { g.beginPath(); g.arc(x, y + 14, 22, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); });
      } else if (kind === "love") {
        g.fillStyle = "#ff1f4b"; g.shadowColor = "#ff1f4b"; [L, R].forEach(([x, y]) => { heartPath(g, x, y, 30); g.fill(); });
      } else if (kind === "sleep") {
        g.lineWidth = 12; [L, R].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 22, y + 6); g.lineTo(x + 22, y + 6); g.stroke(); });
      }
      g.shadowBlur = 0;
      if (kind !== "alert") { g.fillStyle = "rgba(255,110,150,0.45)"; [[44, 128], [212, 128]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 22, 12, 0, 0, Math.PI * 2); g.fill(); }); }
      g.strokeStyle = col; g.lineWidth = 9; g.shadowColor = col; g.shadowBlur = 12;
      if (kind === "alert") { g.beginPath(); g.ellipse(128, 146, 16, 12, 0, 0, Math.PI * 2); g.stroke(); }
      else if (kind === "sleep") { g.beginPath(); g.moveTo(112, 146); g.lineTo(144, 146); g.stroke(); }
      else { g.beginPath(); g.arc(128, kind === "think" ? 150 : 128, kind === "happy" || kind === "love" ? 30 : 22, Math.PI * 0.18, Math.PI * 0.82); g.stroke(); }
    });
    return faceTex[k];
  };

  /** Robot agent, Kridha proportions (big round faceted head ~45% of height, compact body).
      o: { color (body), shell (head), eye, veil, bow, hat, baby, label }
      set({ x, y, z, ry, s, walk, wave, armUp, face, vis, bob, glow, hop, clap }) */
  const robot = (o = {}) => {
    const g = new THREE.Group(); add(g);
    const body = Sm(0xffffff, 0x4a4c55, { roughness: 0.45, metalness: 0 }), shell = Sm(0xffffff, 0x55575f, { roughness: 0.4, metalness: 0 }),
      dark = Sm(0x14151c), metal = Sm(0xd9dde8, 0x22242b);
    const eye = o.eye || "#5ef0ff";
    // legs + round feet
    const legs = [-1, 1].map((sd) => { const lg = new THREE.Group(); lg.position.set(sd * 0.06, 0.17, 0); g.add(lg);
      mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.13, 6), metal, 0, -0.065, 0, lg);
      const f = mesh(new THREE.SphereGeometry(0.055, 8, 6), body, 0, -0.14, 0.02, lg); f.scale.set(1, 0.55, 1.35); return lg; });
    // torso: rounded barrel + chest light + belt
    const torso = mesh(new THREE.CylinderGeometry(0.12, 0.135, 0.22, 10), body, 0, 0.3, 0, g); torso.scale.z = 0.82;
    mesh(new THREE.CylinderGeometry(0.137, 0.137, 0.035, 10), dark, 0, 0.2, 0, g).scale.z = 0.84;
    const chest = mesh(new THREE.CircleGeometry(0.04, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(eye) }), 0, 0.33, 0.106, g);
    const chestH = halo(eye, 0.22, 0.7); chestH.position.set(0, 0.33, 0.12); g.add(chestH);
    mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.04, 8), metal, 0, 0.43, 0, g);
    // arms with mitten hands
    const arms = [-1, 1].map((sd) => { const a = new THREE.Group(); a.position.set(sd * 0.145, 0.38, 0); g.add(a);
      const m = mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.16, 6), body, 0, -0.08, 0, a); m.rotation.z = sd * 0.1;
      mesh(new THREE.IcosahedronGeometry(0.04, 0), shell, sd * 0.01, -0.175, 0, a); return a; });
    // head: big faceted shell, visor face, ear pods, antenna
    const head = new THREE.Group(); head.position.set(0, 0.6, 0); g.add(head);
    mesh(new THREE.IcosahedronGeometry(0.19, 1), shell, 0, 0, 0, head).scale.set(1.08, 0.95, 0.95);
    const faceMat = new THREE.MeshBasicMaterial({ map: FACE(o.face || "idle", eye) });
    const face = mesh(new THREE.CircleGeometry(0.15, 28), faceMat, 0, -0.005, 0.176, head); face.scale.set(1.08, 0.82, 1);
    [-1, 1].forEach((sd) => { const e = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), body, sd * 0.205, 0, 0, head); e.rotation.z = Math.PI / 2;
      const eh = halo(eye, 0.12, 0.6); eh.position.set(sd * 0.235, 0, 0); head.add(eh); });
    mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 4), metal, 0, 0.22, 0, head);
    const tip = mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.tip || eye) }), 0, 0.29, 0, head);
    const tipH = halo(o.tip || eye, 0.25, 0.85); tipH.position.set(0, 0.29, 0); head.add(tipH);
    // accessories
    let acc = new THREE.Group(); head.add(acc);
    if (o.veil) {
      const v = mesh(new THREE.ConeGeometry(0.24, 0.5, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, flatShading: true }), 0, -0.07, -0.08, acc);
      v.rotation.x = 0.18;
      const crown = new THREE.Group(); crown.position.set(0, 0.15, 0); crown.rotation.x = -0.25; acc.add(crown);
      for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; mesh(new THREE.SphereGeometry(0.026, 6, 4), Sm([0xffa31a, 0xff5fa2, 0xffffff][k % 3], 0x331100), Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15, crown); }
    }
    const acc2 = new THREE.Group(); g.add(acc2);
    if (o.bow) { [-1, 1].forEach((sd) => { const c = mesh(new THREE.ConeGeometry(0.035, 0.06, 4), Sm(0xe11d48, 0x330000), sd * 0.032, 0.445, 0.1, acc2); c.rotation.z = -sd * Math.PI / 2; });
      mesh(new THREE.SphereGeometry(0.015, 6, 4), Sm(0xe11d48), 0, 0.445, 0.11, acc2); }
    if (o.hat) { mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.015, 12), dark, 0, 0.17, 0, acc); mesh(new THREE.CylinderGeometry(0.085, 0.09, 0.13, 12), dark, 0, 0.24, 0, acc);
      mesh(new THREE.CylinderGeometry(0.091, 0.091, 0.025, 12), Sm(0xe11d48), 0, 0.195, 0, acc); }
    if (o.pinkBow) [-1, 1].forEach((sd) => { const c = mesh(new THREE.ConeGeometry(0.05, 0.09, 4), Sm(0xff5fa2, 0x330011), sd * 0.05, 0.2, 0.02, head); c.rotation.z = -sd * Math.PI / 2; });
    let face0 = o.face || "idle";
    const api = { g, head, set: ({ x = 0, y = 0, z = 0, ry = 0, s = 1, walk = 0, wave = 0, armUp = 0, face, vis = true, bob = 0, glow: gl = 1, hop = 0, clap = 0, tilt = 0, eyeC, dress = 0 } = {}) => {
      g.visible = vis; if (!vis) return; acc.visible = acc2.visible = dress > 0.5;
      const hb = Math.abs(Math.sin(hop * Math.PI)) * 0.12;
      g.position.set(x, y + 0.06 + bob + hb, z); g.rotation.y = ry; g.scale.setScalar(s * (o.baby ? 0.6 : 1));
      const sw = Math.sin(walk * Math.PI * 2) * 0.55;
      legs[0].rotation.x = sw; legs[1].rotation.x = -sw;
      arms[0].rotation.set(-sw * 0.7 - (clap ? 1.2 : 0), 0, clap ? -0.5 + Math.sin(clap * 30) * 0.25 : 0);
      arms[1].rotation.set(sw * 0.7 - 2.6 * armUp - (clap ? 1.2 : 0), 0, (clap ? 0.5 - Math.sin(clap * 30) * 0.25 : 0) - 0.4 * wave * (1 + Math.sin(wave * 18)) * 0.5);
      if (wave) arms[1].rotation.x = -2.7;
      head.rotation.set(-0.05, 0, tilt);
      const f = face || face0; if (faceMat.map !== FACE(f, eyeC || eye)) { faceMat.map = FACE(f, eyeC || eye); faceMat.needsUpdate = true; }
      chestH.material.opacity = 0.7 * gl; tipH.material.opacity = 0.85 * gl; chest.material.color.set(f === "off" ? "#111" : f === "alert" ? "#ff5a4d" : eye);
    } };
    api.set({ face: face0 }); return api;
  };

  // ---- sandbox dome: glass hemisphere + glowing wire edges + base ring; tint + crack hole -------------
  const dome = (x, z, R = 3.4) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    g.add(glass);
    const wireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(R, 2));
    const wire = new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({ color: 0x5ef0ff, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
    // keep only the upper half of the wire sphere
    const p = wireGeo.attributes.position, keep = [];
    for (let i = 0; i < p.count; i += 2) if (p.getY(i) > -0.02 && p.getY(i + 1) > -0.02) keep.push(p.getX(i), p.getY(i), p.getZ(i), p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1));
    wire.geometry = new THREE.BufferGeometry(); wire.geometry.setAttribute("position", new THREE.Float32BufferAttribute(keep, 3)); g.add(wire);
    const base = new THREE.Mesh(new THREE.RingGeometry(R - 0.08, R + 0.12, 64), glow("#22d3ee", 0.9)); base.rotation.x = -Math.PI / 2; base.position.y = 0.02; g.add(base);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 48), new THREE.MeshLambertMaterial({ color: 0x18204a, emissive: 0x060a20 })); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.01; g.add(floor);
    // hex grid on the floor
    const hexT = ctex(512, 512, (q, w, h) => { q.clearRect(0, 0, w, h); q.strokeStyle = "rgba(94,240,255,0.55)"; q.lineWidth = 3;
      const s = 40; for (let r = -1; r < 9; r++) for (let c = -1; c < 9; c++) { const cx = c * s * 1.5, cy = r * s * Math.sqrt(3) + (c % 2 ? s * Math.sqrt(3) / 2 : 0);
        q.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; q.lineTo(cx + Math.cos(a) * s * 0.92, cy + Math.sin(a) * s * 0.92); } q.closePath(); q.stroke(); } });
    hexT.wrapS = hexT.wrapT = THREE.RepeatWrapping; hexT.repeat.set(3, 3);
    const hex = new THREE.Mesh(new THREE.CircleGeometry(R - 0.1, 48), new THREE.MeshBasicMaterial({ map: hexT, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x22d3ee }));
    hex.rotation.x = -Math.PI / 2; hex.position.y = 0.02; g.add(hex);
    // crack / hole on the +x wall (shown in s4)
    const hole = new THREE.Group(); hole.position.set(R * 0.97, 0.75, 0); hole.rotation.y = Math.PI / 2; g.add(hole);
    const hcore = new THREE.Mesh(new THREE.CircleGeometry(0.38, 7), glow("#ff8a3d", 0.9)); hole.add(hcore);
    const hh = halo("#ff6a2d", 2.2, 0.9); hole.add(hh);
    const cracks = []; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.3, L2 = 0.5 + (k % 3) * 0.25;
      const c = new THREE.Mesh(new THREE.PlaneGeometry(L2, 0.04), glow("#ffb070", 1)); c.position.set(Math.cos(a) * (0.38 + L2 / 2), Math.sin(a) * (0.38 + L2 / 2), 0.01); c.rotation.z = a; hole.add(c); cracks.push(c); }
    const set = ({ op = 1, tint = "#22d3ee", wireOp = 0.55, crack = 0, grid = 0.35, scale = 1 } = {}) => {
      g.visible = op > 0.01; g.scale.set(1, scale, 1);
      glass.material.opacity = 0.035 * op; glass.material.color.set(tint); wire.material.opacity = wireOp * op; wire.material.color.set(tint);
      base.material.opacity = 0.9 * op; base.material.color.set(tint); hex.material.opacity = grid * op; hex.material.color.set(tint);
      hole.visible = crack > 0.01; hole.scale.setScalar(Math.max(0.01, crack)); hcore.material.opacity = 0.9 * crack; hh.material.opacity = 0.9 * crack;
    };
    set({ op: 0 }); return { g, R, set, floor };
  };

  // ---- holographic message board (canvas redrawn on demand) ---------------------------------------------
  const board = (x, y, z, w = 2.8, h = 1.7) => {
    const cv = document.createElement("canvas"); cv.width = 640; cv.height = 400;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    g.add(pl);
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, h)), new THREE.LineBasicMaterial({ color: 0x5ef0ff, transparent: true }));
    g.add(frame);
    const hb = halo("#22d3ee", w * 1.4, 0.25); hb.position.z = -0.05; g.add(hb);
    let last = "";
    const draw = ({ title = "MESSAGE BOARD", lines = [], count = null, tint = "#5ef0ff", glitch = 0 } = {}) => {
      const key = JSON.stringify([title, lines, count, tint, Math.round(glitch * 6)]); if (key === last) return; last = key;
      const q = cv.getContext("2d"); q.clearRect(0, 0, 640, 400);
      q.fillStyle = "rgba(6,16,44,0.78)"; rr(q, 0, 0, 640, 400, 26); q.fill();
      q.fillStyle = tint; q.font = "800 30px 'JetBrains Mono', monospace"; q.textBaseline = "top"; q.fillText(title, 26, 20);
      if (count != null) { q.textAlign = "right"; q.fillStyle = "#ffc83d"; q.fillText(count, 614, 20); q.textAlign = "left"; }
      q.fillStyle = tint; q.globalAlpha = 0.4; q.fillRect(26, 64, 588, 3); q.globalAlpha = 1;
      lines.slice(-6).forEach((ln, i) => {
        const [who, txt, col] = ln; const y = 84 + i * 52;
        q.fillStyle = col || "#4da3ff"; rr(q, 26, y, 42, 42, 12); q.fill();
        q.fillStyle = "#0a1030"; q.font = "900 24px Inter, sans-serif"; q.textAlign = "center"; q.fillText(who, 47, y + 9); q.textAlign = "left";
        q.fillStyle = "#e8f6ff"; q.font = "700 27px Inter, 'Noto Sans Devanagari', sans-serif"; q.fillText(txt, 82, y + 7);
      });
      if (glitch > 0) { for (let k = 0; k < 6; k++) { const yy = (k * 67 + Math.round(glitch * 6) * 41) % 400; q.fillStyle = `rgba(255,90,140,${0.35 * glitch})`; q.fillRect(0, yy, 640, 10 + (k % 3) * 6); } }
      tex.needsUpdate = true;
    };
    const set = ({ op = 1, tint = "#5ef0ff", y: yy = y, ry = 0, s = 1 } = {}) => { g.visible = op > 0.01; pl.material.opacity = op; frame.material.opacity = op; frame.material.color.set(tint);
      hb.material.opacity = 0.25 * op; hb.material.color.set(tint); g.position.y = yy; g.rotation.y = ry; g.scale.setScalar(s); };
    draw(); set({ op: 0 }); return { g, draw, set };
  };

  // ---- floating icon sprite (emoji / glyph drawn on canvas) -----------------------------------------------
  const iconTex = {};
  const icon = (glyph, size = 0.45, color) => {
    const k = glyph + (color || ""); if (!iconTex[k]) iconTex[k] = ctex(128, 128, (q) => { q.font = "96px 'Noto Color Emoji', 'Apple Color Emoji', sans-serif";
      q.textAlign = "center"; q.textBaseline = "middle"; if (color) { q.fillStyle = color; q.shadowColor = color; q.shadowBlur = 16; q.font = "900 100px Inter, sans-serif"; } q.fillText(glyph, 64, 70); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex[k], transparent: true, depthWrite: false, fog: false })); s.scale.set(size, size, 1); add(s);
    return { s, set: ({ op = 1, x = 0, y = 0, z = 0, s: sc = 1 } = {}) => { s.visible = op > 0.01; s.material.opacity = op; s.position.set(x, y, z); s.scale.set(size * sc, size * sc, 1); } };
  };

  // ---- wedding arch with marigold garlands + game-world grass disc ----------------------------------------
  const arch = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.78, 0.07, 12), Sm(0x5a0f24, 0x1e030a)); plat.position.y = 0.035; g.add(plat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.74, 0.035, 6, 48), glow("#ffc83d", 0.95)); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.075; g.add(rim);
    // red carpet with gold edges and rose petals
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.9), Sm(0xd0102e, 0x3a0008)); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.08, 1.0); g.add(carpet);
    [-1, 1].forEach((sd) => { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 1.9), glow("#ffc83d", 0.95)); e.rotation.x = -Math.PI / 2; e.position.set(sd * 0.31, 0.085, 1.0); g.add(e); });
    const petC = [0xff2d55, 0xff7ab8, 0xffffff, 0xffb000];
    for (let k = 0; k < 40; k++) { const r1 = Math.sin(k * 91.7) * 0.5 + 0.5, r2 = Math.sin(k * 37.3) * 0.5 + 0.5;
      const p = new THREE.Mesh(new THREE.CircleGeometry(0.028, 5), Sm(petC[k % 4], 0x220008)); p.rotation.set(-Math.PI / 2, 0, k); p.position.set((r1 - 0.5) * 1.0, 0.09, 0.15 + r2 * 1.85); g.add(p); }
    // gold pillars wrapped in marigold
    const gold = Sm(0xffc23d, 0x5a3a00, { metalness: 0.5, roughness: 0.35 });
    [-1, 1].forEach((sd) => mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.6, 8), gold, sd * 0.75, 0.8, 0, g));
    mesh(new THREE.TorusGeometry(0.75, 0.045, 6, 24, Math.PI), gold, 0, 1.6, 0, g);
    const mari = [0xff8a00, 0xffb300, 0xff6a00], rose = 0xe0103a, jas = 0xffffff;
    const flower = (px, py, pz, k, s = 0.07) => mesh(new THREE.IcosahedronGeometry(s, 0), Sm(k % 5 === 2 ? rose : k % 5 === 4 ? jas : mari[k % 3], k % 5 === 2 ? 0x400010 : 0x4a2200), px, py, pz, g);
    for (let k = 0; k <= 26; k++) { const a2 = k / 26 * Math.PI; flower(Math.cos(a2) * 0.75, 1.6 + Math.sin(a2) * 0.75, 0.06, k); }
    for (let k = 0; k < 10; k++) [-1, 1].forEach((sd) => flower(sd * 0.75 + Math.sin(k * 1.7) * 0.03, 0.12 + k * 0.155, 0.07, k + 1, 0.062));
    // hanging marigold strings
    for (let k = 0; k < 7; k++) { const px = -0.6 + k * 0.2; for (let j = 0; j < 5; j++) flower(px, 2.18 - j * 0.09 - Math.abs(px) * 0.45, 0.05, k + j, 0.038); }
    // fairy lights along the arch
    for (let k = 0; k <= 16; k++) { const a2 = k / 16 * Math.PI; const h2 = halo(k % 2 ? "#ffe3a0" : "#ff9ec4", 0.16, 0.95); h2.position.set(Math.cos(a2) * 0.86, 1.6 + Math.sin(a2) * 0.86, 0.08); g.add(h2); }
    const lamps = []; [-1.25, 1.25].forEach((px) => { mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), gold, px, 0.45, 0.4, g);
      mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe3a0 }), px, 0.95, 0.4, g);
      const l2 = halo("#ffd27a", 0.9, 0.95); l2.position.set(px, 0.95, 0.4); g.add(l2); lamps.push(l2); });
    const set = ({ op = 1, rise = 1 } = {}) => { g.visible = op > 0.01 && rise > 0.01; g.scale.set(1, Math.max(0.01, rise), 1); };
    set({ op: 0 }); return { g, set };
  };

  // ---- internet tower (antenna + globe) and internet-connected machine ------------------------------------
  const tower = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    const st = Sm(0x8a94c8, 0x111633);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; const l = mesh(new THREE.CylinderGeometry(0.03, 0.05, 3.2, 4), st, Math.cos(a) * 0.3, 1.6, Math.sin(a) * 0.3, g);
      l.rotation.set(Math.sin(a) * 0.09, 0, -Math.cos(a) * 0.09); }
    for (let k = 1; k < 6; k++) mesh(new THREE.TorusGeometry(0.33 - k * 0.04, 0.015, 4, 4), st, 0, k * 0.55, 0, g).rotation.x = Math.PI / 2;
    const globe = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.55, 1)), new THREE.LineBasicMaterial({ color: 0x4da3ff, transparent: true, fog: false }));
    globe.position.y = 3.75; g.add(globe);
    const core = mesh(new THREE.IcosahedronGeometry(0.45, 1), new THREE.MeshBasicMaterial({ color: 0x1d4fd0, transparent: true, opacity: 0.5, fog: false }), 0, 3.75, 0, g);
    const gh = halo("#4da3ff", 2.6, 0.6); gh.position.y = 3.75; g.add(gh);
    const waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), glow("#4da3ff", 0.5)); w.position.y = 3.75; g.add(w); return w; });
    const set = ({ op = 1, t = 0 } = {}) => { g.visible = op > 0.01; globe.rotation.y = t * 0.6; core.rotation.y = -t * 0.3;
      waves.forEach((w, i) => { const k = ((t * 0.5 + i / 3) % 1); w.scale.setScalar(0.6 + k * 1.6); w.material.opacity = 0.6 * (1 - k) * op; w.lookAt(C.camera.position); }); gh.material.opacity = 0.6 * op; };
    set({ op: 0 }); return { g, set, top: [x, 3.83, z] };
  };
  const machine = (x, z, label = "INTERNET MACHINE") => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    mesh(new THREE.BoxGeometry(0.9, 1.1, 0.6), Sm(0x2a3266, 0x0a0e22), 0, 0.55, 0, g);
    for (let k = 0; k < 5; k++) { mesh(new THREE.BoxGeometry(0.8, 0.02, 0.02), Sm(0x111633), 0, 0.2 + k * 0.18, 0.31, g);
      const l = mesh(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: k % 2 ? 0x2fbf8a : 0x4da3ff }), 0.32, 0.25 + k * 0.18, 0.31, g); void l; }
    const scr = mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshBasicMaterial({ map: ctex(240, 160, (q, w, h) => { q.fillStyle = "#0b2a5c"; q.fillRect(0, 0, w, h);
      q.fillStyle = "#5ef0ff"; q.font = "700 22px monospace"; ["$ exec task.sh", "> net: ONLINE", "> 200 OK"].forEach((s, i) => q.fillText(s, 12, 34 + i * 40)); }) }), 0, 1.45, 0.05, g);
    mesh(new THREE.BoxGeometry(0.68, 0.48, 0.05), Sm(0x111633), 0, 1.45, 0.02, g); void scr;
    mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.25, 5), Sm(0x111633), 0, 1.15, 0.02, g);
    const h = halo("#4da3ff", 1.6, 0.4); h.position.set(0, 1.2, 0.4); g.add(h);
    return { g, set: ({ op = 1 } = {}) => { g.visible = op > 0.01; h.material.opacity = 0.4 * op; } };
  };

  /** Tube between points (glowing), with packets travelling along it. */
  const pipe = (pts, color = "#ff8a3d", rad = 0.07) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, "catmullrom", 0.1);
    const tube = add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, rad, 8, false), new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.85, fog: false })));
    const glowT = add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, rad * 3, 8, false), glow(color, 0.18)));
    const pk = [0, 1, 2, 3, 4].map(() => { const m = add(new THREE.Mesh(new THREE.SphereGeometry(rad * 1.8, 8, 6), glow("#fff3c4"))); const h = halo(color, 0.6, 0.9); m.add(h); return m; });
    const L = curve.getLength(); const idx = tube.geometry.index.count;
    const set = ({ f = 1, op = 1, flow = -1, color: cc } = {}) => {
      tube.visible = glowT.visible = op > 0.01 && f > 0.001;
      const n = Math.floor(idx * Math.max(0, Math.min(1, f)) / 6) * 6; tube.geometry.setDrawRange(0, n); glowT.geometry.setDrawRange(0, n);
      tube.material.opacity = 0.85 * op; glowT.material.opacity = 0.18 * op; if (cc) { tube.material.color.set(cc); glowT.material.color.set(cc); }
      pk.forEach((m, i) => { const u = flow < 0 ? -1 : ((flow + i / pk.length) % 1); m.visible = u >= 0 && u <= f && op > 0.01; if (m.visible) m.position.copy(curve.getPointAt(u)); });
    };
    set({ f: 0, op: 0 }); return { set, curve, L };
  };

  // ---- GPU compute rack building + training ring ------------------------------------------------------------
  const rack = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    mesh(new THREE.BoxGeometry(1.9, 1.7, 1.3), Sm(0x23295c, 0x080b20), 0, 0.85, 0, g);
    mesh(new THREE.BoxGeometry(2.0, 0.08, 1.4), Sm(0x4a50c0), 0, 1.74, 0, g);
    const leds = [];
    for (let c = 0; c < 4; c++) { mesh(new THREE.BoxGeometry(0.38, 1.4, 0.04), Sm(0x111633), -0.66 + c * 0.44, 0.82, 0.66, g);
      for (let r = 0; r < 7; r++) { const l = mesh(new THREE.PlaneGeometry(0.26, 0.05), new THREE.MeshBasicMaterial({ color: 0x2fbf8a, transparent: true }), -0.66 + c * 0.44, 0.25 + r * 0.19, 0.69, g); leds.push(l); } }
    const signM = mesh(new THREE.PlaneGeometry(1.4, 0.3), new THREE.MeshBasicMaterial({ map: ctex(448, 96, (q, w, h) => { q.fillStyle = "#2fbf8a"; q.fillRect(0, 0, w, h);
      q.fillStyle = "#06221a"; q.font = "900 56px Inter, sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText("GPU COMPUTE", w / 2, h / 2 + 3); }) }), 0, 2.0, 0.66, g);
    void signM;
    const hh = halo("#2fbf8a", 3, 0.25); hh.position.set(0, 1, 0.9); g.add(hh);
    const set = ({ op = 1, load = 0.2, t = 0, color = "#2fbf8a" } = {}) => { g.visible = op > 0.01;
      leds.forEach((l, i) => { const r = i % 7, on = r / 7 < load; l.material.color.set(on ? (load > 0.85 ? "#ff5a4d" : color) : "#1a2a3a");
        l.material.opacity = on ? 0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i)) : 0.5; });
      hh.material.opacity = (0.15 + 0.5 * load) * op; hh.material.color.set(load > 0.85 ? "#ff5a4d" : color); };
    set({ op: 0 }); return { g, set };
  };
  const trainRing = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0.1, z); add(g);
    const rings = [0, 1, 2].map((k) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.75 - k * 0.12, 0.035, 6, 40), glow(["#ff5fa2", "#a78bfa", "#ffc83d"][k], 0.9)); r.position.y = 0.3 + k * 0.45; r.rotation.x = Math.PI / 2; g.add(r); return r; });
    const core = halo("#ff5fa2", 2.4, 0.7); core.position.y = 0.8; g.add(core);
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), glow("#ff5fa2", 0.25)); pad.rotation.x = -Math.PI / 2; g.add(pad);
    const set = ({ op = 1, t = 0, k = 1 } = {}) => { g.visible = op > 0.01;
      rings.forEach((r, i) => { r.rotation.z = t * (1 + i * 0.6) * (i % 2 ? -1 : 1); r.material.opacity = 0.9 * op; r.position.y = (0.3 + i * 0.45) * k; r.scale.setScalar(0.4 + 0.6 * k); });
      core.material.opacity = 0.7 * op * (0.6 + 0.4 * Math.sin(t * 6)); pad.material.opacity = 0.25 * op; };
    set({ op: 0 }); return { g, set };
  };

  // ---- alignment monitor: pole + camera head + status lamp ----------------------------------------------------
  const monitor = (x, z, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); g.rotation.y = ry; add(g);
    mesh(new THREE.CylinderGeometry(0.05, 0.08, 2.2, 6), Sm(0x8a94c8, 0x111633), 0, 1.1, 0, g);
    const head = new THREE.Group(); head.position.set(0, 2.3, 0); g.add(head);
    mesh(new THREE.BoxGeometry(0.5, 0.32, 0.7), Sm(0xeef2ff, 0x1a1e33), 0, 0, 0, head);
    const lens = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 12), Sm(0x111633), 0, 0, 0.4, head); lens.rotation.x = Math.PI / 2;
    const eye = mesh(new THREE.CircleGeometry(0.09, 16), new THREE.MeshBasicMaterial({ color: 0x2fbf8a }), 0, 0, 0.465, head);
    const eh = halo("#2fbf8a", 0.9, 0.9); eh.position.set(0, 0, 0.5); head.add(eh);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 3.4, 24, 1, true), glow("#2fbf8a", 0.08)); cone.rotation.x = -Math.PI / 2; cone.position.set(0, 0, 2.1); head.add(cone);
    const set = ({ op = 1, state = "ok", pan = 0, scan = 1, sleepy = 0 } = {}) => { g.visible = op > 0.01;
      const col = state === "alert" ? "#ff5a4d" : state === "off" ? "#333a55" : "#2fbf8a";
      eye.material.color.set(col); eh.material.color.set(col); eh.material.opacity = 0.9 * op * (1 - 0.7 * sleepy); cone.material.color.set(col);
      cone.material.opacity = 0.08 * scan * op; head.rotation.set(0.25 + sleepy * 0.45, pan, 0); eye.scale.set(1, 1 - 0.8 * sleepy, 1); };
    set({ op: 0 }); return { g, set, head };
  };

  // ---- kill switch pedestal ------------------------------------------------------------------------------------
  const killSwitch = (x, z) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.8, 8), Sm(0x2a3266, 0x0a0e22), 0, 0.4, 0, g);
    mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 8), Sm(0xffc83d, 0x332200), 0, 0.83, 0, g);
    const btn = mesh(new THREE.SphereGeometry(0.24, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), Sm(0xff2d2d, 0x550000), 0, 0.86, 0, g);
    const bh = halo("#ff3b3b", 1.4, 0.8); bh.position.y = 1.0; g.add(bh);
    const set = ({ op = 1, press = 0, t = 0 } = {}) => { g.visible = op > 0.01; btn.scale.y = 1 - 0.6 * press; bh.material.opacity = (0.5 + 0.4 * Math.sin(t * 8)) * op; };
    set({ op: 0 }); return { g, set };
  };

  // ---- guardrail fence ring ---------------------------------------------------------------------------------------
  const fence = (x, z, R = 3.9, n = 28) => {
    const g = new THREE.Group(); g.position.set(x, 0.08, z); add(g);
    const posts = [];
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), glow("#2fbf8a", 0.9)); p.position.set(Math.cos(a) * R, 0.35, Math.sin(a) * R); g.add(p); posts.push(p); }
    const rails = [0.3, 0.6].map((y) => { const r = new THREE.Mesh(new THREE.TorusGeometry(R, 0.025, 4, 80), glow("#2fbf8a", 0.9)); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); return r; });
    const set = ({ op = 1, k = 1 } = {}) => { g.visible = op > 0.01 && k > 0.01; posts.forEach((p, i) => { const kk = Math.max(0, Math.min(1, k * n - i)); p.scale.y = Math.max(0.01, kk); p.position.y = 0.35 * kk; p.material.opacity = 0.9 * op; });
      rails.forEach((r) => { r.material.opacity = 0.9 * op * Math.max(0, k - 0.8) * 5; }); };
    set({ op: 0 }); return { g, set };
  };

  /** Barrier wall (egress blocked) across a point, facing +x. */
  const barrier = (x, y, z) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = Math.PI / 2; add(g);
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), glow("#ff3b3b", 0.35)); g.add(wall);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.2, 1.2)), new THREE.LineBasicMaterial({ color: 0xff5a4d, transparent: true })); g.add(edge);
    const x1 = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.12), glow("#ff5a4d", 1)); x1.rotation.z = Math.PI / 4; x1.position.z = 0.01; g.add(x1);
    const x2 = x1.clone(); x2.rotation.z = -Math.PI / 4; x2.material = x1.material.clone(); g.add(x2);
    const set = ({ op = 1, s = 1 } = {}) => { g.visible = op > 0.01; g.scale.setScalar(Math.max(0.01, s)); wall.material.opacity = 0.35 * op; edge.material.opacity = op; x1.material.opacity = x2.material.opacity = op; };
    set({ op: 0 }); return { g, set };
  };

  /** Vertical scanner ring that sweeps up through the dome. */
  const scanner = (x, z, R = 3.2) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 6, 80), glow("#2fbf8a", 0.9)); r.rotation.x = Math.PI / 2; r.position.set(x, 0.1, z); add(r);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(R, 48), glow("#2fbf8a", 0.12)); disc.rotation.x = -Math.PI / 2; disc.position.set(x, 0.1, z); add(disc);
    const set = ({ op = 1, h = 0 } = {}) => { r.visible = disc.visible = op > 0.01; const rad = Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(h, 3.3) / 3.4, 2)));
      r.position.y = disc.position.y = 0.1 + h; r.scale.setScalar(Math.max(0.05, rad)); disc.scale.setScalar(Math.max(0.05, rad)); r.material.opacity = 0.9 * op; disc.material.opacity = 0.12 * op; };
    set({ op: 0 }); return { set };
  };

  /** Hearts / notes particles rising from a point: fn(t, op). */
  const rising = (x, y, z, glyphs, n = 8, spread = 1.2, size = 0.35, colors) => {
    const ps = []; for (let i = 0; i < n; i++) ps.push(icon(glyphs[i % glyphs.length], size, colors ? colors[i % colors.length] : undefined));
    return (t, op = 1, cx = x, cz = z) => ps.forEach((p, i) => { const k = ((t * 0.35 + i / n) % 1); const a = i * 2.39;
      p.set({ op: op * Math.sin(k * Math.PI), x: cx + Math.cos(a) * spread * (0.3 + 0.7 * ((i * 37) % 10) / 10), y: y + k * 2.0, z: cz + Math.sin(a) * spread * 0.6, s: 0.7 + 0.5 * k }); });
  };

  return { robot, dome, board, icon, arch, tower, machine, pipe, rack, trainRing, monitor, killSwitch, fence, barrier, scanner, rising, FACE };
};

/** The reel's one shared world: night city with an AI-lab campus in the middle.
    Sandbox dome at the origin, message board inside, 10 agents in two rows, employee desk front-right,
    internet machine + tower on the right, GPU rack + training ring on the left, monitor pole front-left. */
window.LabWorld = function (canvas, o = {}) {
  const res = []; for (let c = 3; c <= 5; c++) for (let r = 3; r <= 5; r++) res.push([c, r]);
  const C = City3D(canvas, Object.assign({ seed: 5, noLamps: 7.2, reserve: res, plaza: [[3, 6], [4, 6], [5, 6]], cars: 14 }, o));
  const L = Lab3D(C);
  // campus floor plate over the reserved 3×3 blocks (covers the roads in between)
  const span = 3 * C.BL + 2 * C.RD + 0.3;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(span, 0.06, span), new THREE.MeshLambertMaterial({ color: 0x1b2352, emissive: 0x05081a })); plate.position.set(0, 0.06, 0); C.scene.add(plate);
  const edgeM = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(span, 0.06, span)), new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5 }));
  edgeM.position.copy(plate.position); C.scene.add(edgeM);
  const D = L.dome(0, 0, 3.4);
  const B = L.board(0, 2.15, -1.75, 2.9, 1.8);
  const COLS = [0x2dd4bf, 0x2dd4bf, 0x2dd4bf, 0x2dd4bf, 0x2dd4bf, 0x2dd4bf, 0xff7ab8, 0x2dd4bf, 0xffc83d, 0x2dd4bf];   // clean 2-tone: teal guests, pink bride, gold groom
  const SPOTS = [[-1.9, -0.55], [-0.95, -0.75], [0, -0.8], [0.95, -0.75], [1.9, -0.55], [-2.3, 0.55], [-1.2, 0.7], [0, 0.8], [1.2, 0.7], [2.3, 0.55]];
  const agents = SPOTS.map(([x, z], i) => { const r = L.robot({ color: 0xffffff, shell: 0xffffff, veil: i === 6, bow: i === 8, hat: i === 8, veilOff: true, tip: i === 6 || i === 8 ? "#ff1f4b" : undefined });
    return Object.assign(r, { i, x, z }); });
  // props (all hidden until a scene sets them)
  const P = {
    arch: L.arch(0, 1.85),
    baby: L.robot({ baby: true, color: 0xff7ab8, shell: 0xf4f7ff, pinkBow: true, face: "happy", eye: "#ffd0f0", tip: "#ff5fa2" }),
    tower: L.tower(5.1, -3.3),
    machine: L.machine(4.9, 1.3),
    pipe: L.pipe([[3.32, 0.83, 0], [3.9, 0.9, 0.35], [4.45, 1.05, 0.95]]),
    pipe2: L.pipe([[5.15, 1.6, 1.2], [5.6, 2.6, -0.6], [5.2, 3.6, -2.7]], "#4da3ff", 0.05),
    rack: L.rack(-4.9, -1.7),
    ring: L.trainRing(-4.5, 2.1),
    cpipe: L.pipe([[-4.3, 0.5, -0.95], [-4.4, 0.5, 0.4], [-4.5, 0.4, 1.3]], "#2fbf8a", 0.06),
    monitor: L.monitor(-3.5, 4.4, 2.47),
    kill: L.killSwitch(1.5, 5.0),
    fence: L.fence(0, 0, 3.9),
    barrier: L.barrier(3.9, 0.9, 0.38),
    scanner: L.scanner(0, 0, 3.2),
  };
  P.baby.set({ vis: false });
  // employee at a desk, front-right, facing the dome
  const desk = new THREE.Group(); desk.position.set(3.0, 0.08, 4.1); desk.rotation.y = Math.PI + 0.6; C.scene.add(desk);
  const dm = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); desk.add(m); return m; };
  const S = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e || 0, flatShading: true, roughness: 0.7 });
  dm(new THREE.BoxGeometry(0.8, 0.05, 0.45), S(0xc9a27a), 0, 0.42, 0);
  [[-0.35, -0.18], [0.35, -0.18], [-0.35, 0.18], [0.35, 0.18]].forEach(([x, z]) => dm(new THREE.BoxGeometry(0.04, 0.4, 0.04), S(0x6b4a30), x, 0.2, z));
  dm(new THREE.BoxGeometry(0.34, 0.02, 0.24), S(0x9aa6c8), 0, 0.455, 0.02);
  const lap = dm(new THREE.PlaneGeometry(0.34, 0.22), new THREE.MeshBasicMaterial({ color: 0x5ef0ff }), 0, 0.57, -0.1); lap.rotation.x = -0.25;
  const emp = C.person({ shirt: 0x4da3ff, shirt2: 0x2f7fd6, pants: 0x22264a, hair: "bun", glasses: true, phone: false });
  emp.set({ x: 3.0 + Math.sin(Math.PI + 0.6) * -0.45, z: 4.1 + Math.cos(Math.PI + 0.6) * -0.45, ry: Math.PI + 0.6, vis: false });
  const guests = [C.person({ shirt: 0x2fbf8a, hair: "short", phone: false }), C.person({ shirt: 0xf59a3c, hair: "long", phone: false })];
  guests.forEach((g) => g.set({ vis: false }));
  return { C, L, D, B, agents, SPOTS, COLS, P, desk, emp, guests, empPos: [2.73, 4.47] };
};
