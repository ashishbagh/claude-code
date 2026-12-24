/* Low-poly night city (Three.js r159) for the Blinkit reel.
   Faceted lit buildings with glowing window grids, rooftop details, street lights, trees, moving traffic,
   and low-poly props: people (Priya, Rahul, picker), delivery scooter + rider, dark store with a lit sign,
   house, car. Neon helpers: rings, beams, route ribbons, ground cells, GPS dots.
   World: XZ plane, blocks of BL units, roads of RD units. A person is ~0.55 units tall.
     const C = City3D(canvas, { seed: 3 });
     const p = C.person({ shirt: "#e64d8a", hair: "long" }); p.set({ x, z, ry });
     LC.drive(tl, T, t => { C.cam(pos, look); C.traffic(t); C.render(); });
*/
window.City3D = function (canvas, opts = {}) {
  const W = 1080, H = 1920;
  const N = opts.n || 9, BL = opts.block || 3.2, RD = opts.road || 1.5, STEP = BL + RD;
  const half = (N * STEP) / 2;
  const seed = opts.seed || 1;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x05060b, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x05060b, opts.fogNear || 30, opts.fogFar || 95);
  const camera = new THREE.PerspectiveCamera(opts.fov || 42, W / H, 0.05, 300);

  // moonlit night: cool hemisphere + a soft key light, so faces of every box shade differently (faceted look)
  scene.add(new THREE.HemisphereLight(0xe8ecff, 0x0c0c14, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 1.35); key.position.set(-8, 14, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xff9a5c, 0.35); rim.position.set(10, 4, -8); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xffffff, 0.85); fill.position.set(2, 3, 10); scene.add(fill);

  // ---- textures --------------------------------------------------------------------------------
  const canvasTex = (w, h, paint) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  // emissive window grid: one tile = 1 unit wide × 1 unit tall = 3 cols × 3 floors
  const winTex = (v) => canvasTex(96, 96, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const k = rnd(v * 50 + r * 3 + c);
      if (k > 0.46) continue;
      g.fillStyle = k < 0.08 ? "#fff3c4" : k < 0.3 ? "#ffc35a" : "#f59a3c";
      g.fillRect(8 + c * 30, 9 + r * 30, 16, 14);
    }
  });
  const wins = [0, 1, 2, 3].map((v) => { const t = winTex(v); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; });
  const wallCols = [0x1a1b26, 0x1e1f2b, 0x16171f, 0x21222e];
  const matCache = {};
  const wallMat = (v, w, h) => {
    const key = `${v}:${Math.round(w * 2)}:${Math.round(h * 2)}`;
    if (!matCache[key]) {
      const t = wins[v].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w)), Math.max(1, Math.round(h / 0.9)));
      matCache[key] = new THREE.MeshLambertMaterial({ color: wallCols[v], emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 1.0 });
    }
    return matCache[key];
  };
  const L = (c, e) => new THREE.MeshLambertMaterial({ color: c, emissive: e || 0x000000, flatShading: true });
  const roofMat = L(0x26283a), ledgeMat = L(0x30324a), darkMat = L(0x0b0c12), roadMat = L(0x0c0d14), lotMat = L(0x13141c);
  const parkMat = L(0x10261f), treeMat = L(0x1c5a40), trunkMat = L(0x3b2a2a), poleMat = L(0x2c2e3c);
  const glow = (color, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: op,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const radial = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.35, "rgba(255,255,255,0.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const halo = (color, size, op = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color: new THREE.Color(color),
    transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; };

  const add = (o, parent = scene) => { parent.add(o); return o; };
  const boxM = (w, h, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return add(m, parent); };

  // ---- ground + roads ---------------------------------------------------------------------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), roadMat); ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const laneMat = new THREE.MeshBasicMaterial({ color: 0x3a3f55, transparent: true, opacity: 0.5 });
  for (let i = -1; i <= N + 1; i++) {
    const p = -half + i * STEP;
    for (const vert of [0, 1]) {
      // dashed centre line
      for (let k = -half - STEP; k < half + STEP; k += 0.7) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(vert ? 0.04 : 0.35, vert ? 0.35 : 0.04), laneMat);
        m.rotation.x = -Math.PI / 2; m.position.set(vert ? p : k, 0.012, vert ? k : p); scene.add(m);
      }
    }
  }
  const buildings = [], heights = {};
  const lights = [];
  const isPark = (c, r) => (opts.parks || []).some(([pc, pr]) => pc === c && pr === r) || rnd(r * N + c + 900) < 0.07;
  const reserved = (c, r) => (opts.reserve || []).some(([pc, pr]) => pc === c && pr === r);
  for (let r = -1; r <= N; r++) for (let c = -1; c <= N; c++) {
    const cx = -half + RD / 2 + c * STEP + BL / 2, cz = -half + RD / 2 + r * STEP + BL / 2;
    // sidewalk / lot
    boxM(BL + 0.3, 0.06, BL + 0.3, lotMat, cx, 0.03, cz);
    if (isPark(c, r) && c >= 0 && r >= 0 && c < N && r < N) {
      boxM(BL, 0.08, BL, parkMat, cx, 0.05, cz);
      for (let k = 0; k < 6; k++) {
        const tx = cx + (rnd(k + c * 7 + r * 3) - 0.5) * (BL - 0.6), tz = cz + (rnd(k * 3 + c + r * 11) - 0.5) * (BL - 0.6);
        const s = 0.45 + rnd(k + r) * 0.3;
        boxM(0.08, s * 0.6, 0.08, trunkMat, tx, s * 0.3 + 0.08, tz);
        const f = new THREE.Mesh(new THREE.IcosahedronGeometry(s * 0.55, 0), treeMat); f.position.set(tx, s * 0.95, tz); scene.add(f);
      }
      continue;
    }
    if ((opts.plaza || []).some(([pc, pr]) => pc === c && pr === r)) {   // open paved plaza (low props only, keeps camera lines clear)
      boxM(BL, 0.06, BL, new THREE.MeshLambertMaterial({ color: 0x15161f }), cx, 0.04, cz);
      for (let k = 0; k < 4; k++) { const tx = cx + (k % 2 ? 1 : -1) * (BL / 2 - 0.35), tz = cz + BL / 2 - 0.35 - (k < 2 ? 0 : 0.6);
        boxM(0.4, 0.16, 0.4, ledgeMat, tx, 0.13, tz);
        const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), treeMat); f.position.set(tx, 0.4, tz); scene.add(f); }
      continue;
    }
    if (reserved(c, r)) continue;
    const centre = 1 - Math.min(1, Math.hypot(cx, cz) / (half * 1.15));
    for (let q = 0; q < 4; q++) {
      const k = rnd(r * 97 + c * 13 + q * 7 + 5);
      if (k < 0.08) continue;
      const fw = BL / 2 - 0.18 - rnd(q + r * 3 + c) * 0.3, fd = BL / 2 - 0.18 - rnd(q * 5 + r + c * 3) * 0.3;
      const h = 0.9 + Math.round((k * 3.2 + centre * 2.6) * 2) / 2 * 0.9;
      const ox = (q % 2 ? 1 : -1) * BL / 4, oz = (q < 2 ? -1 : 1) * BL / 4;
      const v = Math.floor(rnd(q * 11 + r * 7 + c * 5) * 4);
      const g = new THREE.Group(); g.position.set(cx + ox, 0.06, cz + oz); scene.add(g);
      const body = new THREE.Mesh(new THREE.BoxGeometry(fw, h, fd), [wallMat(v, fd, h), wallMat(v, fd, h), roofMat, darkMat, wallMat(v, fw, h), wallMat(v, fw, h)]);
      body.position.y = h / 2; g.add(body);
      boxM(fw + 0.08, 0.08, fd + 0.08, ledgeMat, 0, h + 0.04, 0, g);                     // roof ledge
      if (h > 2.2 && rnd(q + c * 31 + r) < 0.55) {                                       // setback tower
        const h2 = 0.9 * (1 + Math.floor(rnd(q * 3 + c + r * 5) * 3));
        const tw = new THREE.Mesh(new THREE.BoxGeometry(fw * 0.6, h2, fd * 0.6), [wallMat(v, fd * 0.6, h2), wallMat(v, fd * 0.6, h2), roofMat, darkMat, wallMat(v, fw * 0.6, h2), wallMat(v, fw * 0.6, h2)]);
        tw.position.y = h + h2 / 2; g.add(tw);
      }
      const rk = rnd(q * 17 + c * 3 + r * 19);                                         // rooftop clutter
      if (rk < 0.35) { const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.26, 7), L(0x5a5fb5)); tank.position.set(fw * 0.2, h + 0.21, -fd * 0.2); g.add(tank); }
      else if (rk < 0.6) boxM(0.26, 0.16, 0.2, L(0x50559f), -fw * 0.2, h + 0.16, fd * 0.15, g);
      else if (rk < 0.7) { boxM(0.03, 0.7, 0.03, poleMat, 0, h + 0.4, 0, g); const red = halo("#ff4d4d", 0.35, 0.9); red.position.set(0, h + 0.78, 0); g.add(red); }
      g.userData = { x: cx + ox, z: cz + oz, h }; buildings.push(g);
    }
  }
  // street lights along every road (instanced poles + warm halos)
  const lampHeads = [];
  const clearPts = (opts.clearFronts || []).map(([c, r]) => [-half + RD / 2 + c * STEP + BL / 2, -half + RD / 2 + r * STEP + BL + 0.75]);
  for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) {
    const p = -half + i * STEP, q = -half + RD / 2 + j * STEP + BL / 2;
    for (const [x, z] of [[p + RD / 2 + 0.05, q], [q, p + RD / 2 + 0.05]]) {
      if (clearPts.some(([a, b]) => Math.hypot(a - x, b - z) < 1.6)) continue;
      if (opts.noLamps && Math.abs(x) < opts.noLamps && Math.abs(z) < opts.noLamps) continue;
      boxM(0.04, 0.7, 0.04, poleMat, x, 0.4, z);
      const hd = halo("#ffd27a", 0.6, 0.9); hd.position.set(x, 0.78, z); scene.add(hd);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), glow("#ffb347", 0.12)); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.07, z); scene.add(pool);
    }
  }

  // ---- low-poly props -----------------------------------------------------------------------------
  const skin = 0xd99a6c;
  /** Person in the Kridha style: Roblox-like proportions (big round faceted head, compact boxy body),
      blush, oval eyes with highlights, tiny nose, smile, layered hair.
      o: { shirt, shirt2, pants, skin, hair: "long"|"short"|"bun", bindi, glasses, helmet, phone }
      → { g, set({ x, y, z, ry, s, walk, armUp, sit, reach, vis, blink, talk }) } */
  const person = (o = {}) => {
    const g = new THREE.Group(); add(g);
    const S = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e || 0x000000, flatShading: true, roughness: 0.85, metalness: 0 });
    const shirt = S(o.shirt || 0xe48f98), shirt2 = S(o.shirt2 || o.shirt || 0xcf7884), pants = S(o.pants || 0x2a2f55);
    const sk = S(o.skin || 0xf2b48f, 0x3a1a0c), hairM = S(o.hairColor || 0x2a2224), dark = S(0x1b1416), white = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mesh = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
    // legs + shoes
    const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.055, 0.2, 0); legR.position.set(0.055, 0.2, 0); g.add(legL, legR);
    [legL, legR].forEach((lg) => { mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.17, 6), pants, 0, -0.085, 0, lg); mesh(new THREE.BoxGeometry(0.075, 0.04, 0.11), dark, 0, -0.18, 0.02, lg); });
    // torso: rounded box (two-tone cardigan / shirt) + collar
    const torso = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 7), shirt, 0, 0.31, 0); torso.scale.set(1, 1, 0.78);
    mesh(new THREE.BoxGeometry(0.06, 0.2, 0.02), shirt2, 0, 0.31, 0.098);
    mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 8), o.collar ? S(o.collar) : shirt2, 0, 0.43, 0);
    // arms (pivot at shoulder) with round hands
    const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-0.13, 0.4, 0); armR.position.set(0.13, 0.4, 0); g.add(armL, armR);
    [armL, armR].forEach((a, i) => { const m = mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.18, 6), shirt, 0, -0.09, 0, a); m.rotation.z = (i ? -1 : 1) * 0.12;
      mesh(new THREE.IcosahedronGeometry(0.034, 0), sk, (i ? 1 : -1) * 0.012, -0.19, 0, a); });
    // head: big faceted sphere
    const head = new THREE.Group(); head.position.set(0, 0.58, 0); g.add(head);
    mesh(new THREE.IcosahedronGeometry(0.155, 1), sk, 0, 0, 0, head).scale.set(1, 0.98, 0.95);
    [-1, 1].forEach((sd) => {
      const e = mesh(new THREE.SphereGeometry(0.022, 10, 8), dark, sd * 0.055, 0.005, 0.136, head); e.scale.set(0.8, 1.15, 0.5); e.userData.eye = 1;
      mesh(new THREE.SphereGeometry(0.007, 6, 4), white, sd * 0.055 + 0.007, 0.016, 0.148, head).userData.eye = 1;
      const b = mesh(new THREE.SphereGeometry(0.026, 8, 6), S(0xec8f8a), sd * 0.088, -0.045, 0.118, head); b.scale.set(1, 0.6, 0.35);
    });
    mesh(new THREE.ConeGeometry(0.014, 0.03, 4), sk, 0, -0.025, 0.152, head).rotation.x = Math.PI / 2;
    const smile = mesh(new THREE.TorusGeometry(0.03, 0.006, 4, 10, Math.PI), S(0x6e2a2a), 0, -0.058, 0.138, head); smile.rotation.z = Math.PI;
    if (o.bindi) mesh(new THREE.SphereGeometry(0.01, 6, 4), S(0xd61f3a, 0x550000), 0, 0.06, 0.152, head);
    if (o.glasses) {
      const gm = S(0x1c1a1e);
      [-1, 1].forEach((sd) => { mesh(new THREE.TorusGeometry(0.04, 0.005, 4, 14), gm, sd * 0.057, 0.005, 0.15, head);
        const arm = mesh(new THREE.BoxGeometry(0.006, 0.006, 0.13), gm, sd * 0.1, 0.01, 0.08, head); arm.rotation.y = sd * 0.15; });
      mesh(new THREE.BoxGeometry(0.03, 0.006, 0.006), gm, 0, 0.012, 0.155, head);
    }
    if (o.helmet) {
      const hm = mesh(new THREE.SphereGeometry(0.175, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), S(o.helmet), 0, 0.02, -0.01, head);
      mesh(new THREE.BoxGeometry(0.26, 0.03, 0.05), S(0x18203d), 0, 0.03, 0.15, head);
      void hm;
    } else {
      // hair cap with side-swept fringe
      const cap = mesh(new THREE.SphereGeometry(0.168, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, 0, 0.012, -0.012, head); cap.rotation.x = -0.35;
      const fr = mesh(new THREE.BoxGeometry(0.17, 0.035, 0.05), hairM, -0.03, 0.105, 0.112, head); fr.rotation.z = 0.28; fr.rotation.x = -0.4;
      [-1, 1].forEach((sd) => { const st = mesh(new THREE.BoxGeometry(0.03, o.hair === "short" ? 0.08 : 0.17, 0.04), hairM, sd * 0.142, o.hair === "short" ? 0.03 : -0.02, 0.06, head); st.rotation.z = sd * 0.08; });
      if ((o.hair || "long") === "long") { const back = mesh(new THREE.IcosahedronGeometry(0.15, 1), hairM, 0, -0.1, -0.07, head); back.scale.set(1.0, 1.35, 0.55); }
      if (o.hair === "bun") { mesh(new THREE.IcosahedronGeometry(0.07, 0), hairM, 0.02, 0.17, -0.04, head);
        [-1, 1].forEach((sd) => { const lp = mesh(new THREE.TorusGeometry(0.03, 0.009, 4, 8), hairM, sd * 0.05, 0.2, -0.03, head); lp.rotation.y = sd * 0.8; }); }
    }
    let phone = null, screenTex = null;
    if (o.phone !== false) {
      const ps = o.phoneScale || 1;
      phone = new THREE.Group(); phone.position.set(0.01, -0.2, 0.04); phone.scale.setScalar(ps); armR.add(phone);
      mesh(new THREE.BoxGeometry(0.066, 0.122, 0.012), S(0x111111), 0, 0, 0, phone);
      if (o.screenCanvas) { screenTex = new THREE.CanvasTexture(o.screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; }
      mesh(new THREE.PlaneGeometry(0.058, 0.108), new THREE.MeshBasicMaterial(screenTex ? { map: screenTex } : { color: 0x9fd8ff }), 0, 0, 0.0065, phone);
    }
    const eyes = []; head.traverse((m) => { if (m.userData.eye) eyes.push(m); });
    const api = { g, head, phone, screenTex, set: ({ x = 0, y = 0, z = 0, ry = 0, s = 1, walk = 0, armUp = 0, sit = 0, reach = 0, vis = true, blink = 0, talk = 0, tilt = 0, tap = 0, shake = 0 } = {}) => {
      g.visible = vis; g.position.set(x, y + 0.06, z); g.rotation.y = ry; g.scale.setScalar(s);
      const sw = Math.sin(walk * Math.PI * 2) * 0.5;
      legL.rotation.x = sw - 1.45 * sit; legR.rotation.x = -sw - 1.45 * sit; armL.rotation.x = -sw * 0.8 - 1.0 * reach;
      armR.rotation.x = armUp ? -1.35 * armUp : sw * 0.8 - 1.0 * reach; armR.rotation.z = armUp ? 0.35 * armUp : 0;
      if (phone) { phone.visible = armUp > 0.3; phone.rotation.x = 1.35 * armUp - 0.2; }
      if (tap) { armL.rotation.x = -1.45 * tap; armL.rotation.z = 0.75 * tap; armL.rotation.y = 0; armR.rotation.z = (armUp ? 0.35 * armUp : 0) - 0.75 * tap; armR.rotation.x = -1.35 * Math.max(armUp, tap); } else { armL.rotation.z = 0; armL.rotation.y = 0; }
      if (phone && armUp > 0.3) phone.rotation.y = -0.35 * armUp;
      eyes.forEach((e) => { e.scale.y = blink ? 0.15 : 1; });
      smile.scale.set(1, 1 + talk * 0.8, 1); head.rotation.z = tilt; head.rotation.x = -0.05; head.rotation.y = shake;
    } };
    api.set(); return api;
  };
  /** Delivery scooter (rounded low-poly) with rider + insulated delivery box. set({x,z,ry,lean,vis}) */
  const scooter = (o = {}) => {
    const g = new THREE.Group(); add(g);
    const Sm = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e || 0x000000, flatShading: true, roughness: 0.6, metalness: 0.1 });
    const body = Sm(o.color || 0xffc83d, 0x2a1d00), dark = Sm(0x1a1d2e), tyre = Sm(0x0d0f18), chrome = Sm(0xc9d2e8);
    const m = (geo, mat, x, y, z) => { const k = new THREE.Mesh(geo, mat); k.position.set(x, y, z); g.add(k); return k; };
    const wheels = [-0.23, 0.23].map((zz) => {
      const wg = new THREE.Group(); wg.position.set(0, 0.105, zz); g.add(wg);
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 6, 12), tyre); w.rotation.y = Math.PI / 2; wg.add(w);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 8), chrome); hub.rotation.z = Math.PI / 2; wg.add(hub);
      [0, 1, 2].forEach((k) => { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.13, 0.018), Sm(0xffc83d)); sp.rotation.x = k * Math.PI / 3; wg.add(sp); });
      return wg;
    });
    m(new THREE.BoxGeometry(0.13, 0.05, 0.32), dark, 0, 0.17, 0.0);                                   // floorboard
    const rear = m(new THREE.IcosahedronGeometry(0.15, 1), body, 0, 0.27, -0.17); rear.scale.set(0.75, 0.75, 1.15);   // rounded rear cowl
    const seat = m(new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.055, 0.16, 3, 8) : new THREE.CylinderGeometry(0.055, 0.055, 0.2, 8), dark, 0, 0.38, -0.14); seat.rotation.x = Math.PI / 2;
    const apron = m(new THREE.CylinderGeometry(0.11, 0.09, 0.34, 10, 1, false, -Math.PI / 2, Math.PI), body, 0, 0.3, 0.2); apron.rotation.x = -0.25; // curved leg shield
    const stem = m(new THREE.CylinderGeometry(0.025, 0.025, 0.2, 6), dark, 0, 0.5, 0.25); stem.rotation.x = -0.25;
    const bar = m(new THREE.CylinderGeometry(0.016, 0.016, 0.32, 6), dark, 0, 0.6, 0.27); bar.rotation.z = Math.PI / 2;
    [-1, 1].forEach((sd) => { m(new THREE.CylinderGeometry(0.022, 0.022, 0.06, 6), Sm(0x111111), sd * 0.17, 0.6, 0.27).rotation.z = Math.PI / 2;
      m(new THREE.SphereGeometry(0.022, 6, 4), chrome, sd * 0.12, 0.7, 0.26); });
    const headM = m(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), 0, 0.52, 0.31); headM.scale.z = 0.5;
    const fender = m(new THREE.TorusGeometry(0.1, 0.022, 4, 10, Math.PI), body, 0, 0.11, 0.23); fender.rotation.y = Math.PI / 2;
    m(new THREE.SphereGeometry(0.02, 6, 4), new THREE.MeshBasicMaterial({ color: 0xff3030 }), 0, 0.3, -0.34);
    const lamp = halo("#fff3c4", 0.45, 0.95); lamp.position.set(0, 0.52, 0.34); g.add(lamp);
    // insulated delivery bag: bevelled box + brand stripe + lid
    const box = new THREE.Group(); box.position.set(0, 0.62, -0.26); g.add(box);
    const bm = Sm(0xf2c230, 0x3a2a00);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.25), bm); box.add(bb);
    [[0, 0.135, 0, 0.3, 0.025, 0.27]].forEach(([x, y, z, w, h, d]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Sm(0xe0b020)); l.position.set(x, y, z); box.add(l); });
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.285, 0.05, 0.255), Sm(0x2fbf8a, 0x0a3a24)); box.add(stripe);
    const rider = person({ shirt: o.shirt || 0x2fbf8a, shirt2: o.shirt2 || 0x23a576, pants: 0x22264a, hair: "short", helmet: o.helmet || 0xffc83d, phone: false });
    rider.g.parent.remove(rider.g); g.add(rider.g); rider.set({ x: 0, y: 0.2, z: -0.08, s: 0.95, sit: 1, reach: 1 });
    // exhaust puffs behind the scooter while moving
    const puffs = [0, 1, 2, 3].map(() => { const p = halo("#c8d0ff", 0.18, 0.5); g.add(p); return p; });
    const api = { g, box, rider, set: ({ x = 0, z = 0, ry = 0, lean = 0, vis = true, y = 0, spin = 0, speed = 0, bob = 0 } = {}) => {
      g.visible = vis; g.position.set(x, y + 0.06 + bob, z); g.rotation.set(0, ry, lean);
      wheels.forEach((w) => { w.rotation.x = spin; });
      puffs.forEach((p, i) => { const k = ((spin * 0.15 + i / 4) % 1 + 1) % 1; p.visible = speed > 0.05;
        p.position.set(0.04 * Math.sin(i * 2.1), 0.14 + k * 0.12, -0.36 - k * 0.5 * Math.min(1, speed)); p.material.opacity = 0.45 * (1 - k) * Math.min(1, speed); p.scale.setScalar(0.12 + k * 0.3); });
    } };
    return api;
  };
  /** Car (taxi-ish, generic colours). */
  const car = (color = 0xf59a3c) => {
    const g = new THREE.Group(); add(g);
    boxM(0.36, 0.16, 0.7, L(color), 0, 0.16, 0, g);
    boxM(0.32, 0.14, 0.38, L(0x23295c), 0, 0.31, -0.03, g);
    [[-0.17, 0.23], [0.17, 0.23], [-0.17, -0.23], [0.17, -0.23]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 8), L(0x0d0f18)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.08, z); g.add(w); });
    [-0.11, 0.11].forEach((x) => { const l = halo("#fff3c4", 0.28, 0.9); l.position.set(x, 0.17, 0.37); g.add(l); const t = halo("#ff4040", 0.2, 0.8); t.position.set(x, 0.17, -0.37); g.add(t); });
    return { g, set: ({ x = 0, z = 0, ry = 0, vis = true } = {}) => { g.visible = vis; g.position.set(x, 0.06, z); g.rotation.y = ry; } };
  };
  /** Dark store: low warehouse with shutter, lit sign and loading lights. Placed at block centre (cx, cz) facing +z. */
  const signTex = (text, bg, fg) => canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.font = "900 72px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2, h / 2 + 4); });
  const store = (cx, cz, o = {}) => {
    const g = new THREE.Group(); g.position.set(cx, 0.06, cz); g.rotation.y = o.ry || 0; add(g);
    const w = o.w || 2.2, d = o.d || 1.6, h = o.h || 0.75;
    boxM(w, h, d, L(0x2a3a6e), 0, h / 2, 0, g);
    boxM(w + 0.1, 0.06, d + 0.1, ledgeMat, 0, h + 0.03, 0, g);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.5, h * 0.55), new THREE.MeshLambertMaterial({ color: 0x5a6aa0, emissive: 0x1b2a55 })); sh.position.set(-w * 0.18, h * 0.3, d / 2 + 0.005); g.add(sh);
    const door = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.22, h * 0.55), new THREE.MeshBasicMaterial({ color: 0xfff0b8 })); door.position.set(w * 0.3, h * 0.3, d / 2 + 0.005); g.add(door);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, 0.26), new THREE.MeshBasicMaterial({ map: signTex(o.label || "DARK STORE", "#ffc83d", "#13183a") }));
    sign.position.set(0, h + 0.2, d / 2 + 0.02); g.add(sign);
    const sh2 = halo("#ffc83d", 1.6, 0.35); sh2.position.set(0, h + 0.2, d / 2 + 0.25); g.add(sh2);
    for (let k = 0; k < 2; k++) { const s2 = scooter({ shirt: 0x2fbf8a }); g.remove(s2.g); g.add(s2.g); s2.set({ x: -w * 0.35 + k * 0.4, z: d / 2 + 0.45, ry: 0.3 }); s2.rider.g.visible = false; }
    return { g, w, d, h };
  };
  /** Apartment entrance (flat door) facing +z, centred at (cx, cz): wall, wooden door with lit frame and number plate,
      window with warm curtains, wall lamp, potted plants, doormat, NYE string lights, balcony rail above. */
  const flat = (cx, cz, o = {}) => {
    const g = new THREE.Group(); g.position.set(cx, 0.06, cz); add(g);
    const Sm = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e || 0x000000, flatShading: true, roughness: 0.8 });
    const b = (w, h, d, mat, x, y, z) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); k.position.set(x, y, z); g.add(k); return k; };
    const W = o.w || 2.6, H = o.h || 1.7;
    b(W, H, 0.12, Sm(0xc98a6a, 0x2a140c), 0, H / 2, -0.06);                         // terracotta wall
    b(W + 0.06, 0.08, 0.2, Sm(0xe8d8c0), 0, 0.04, 0.02);                             // step
    for (let k = 0; k < 6; k++) b(0.02, H, 0.13, Sm(0xb37658), -W / 2 + 0.2 + k * (W - 0.4) / 5, H / 2, -0.05);   // brick-ish lines
    // door
    b(0.5, 0.92, 0.05, Sm(0xf3e0b5, 0x6a4a10), -0.25, 0.5, 0.0);                     // lit frame
    b(0.42, 0.86, 0.06, Sm(0x7a4a2a, 0x1a0c04), -0.25, 0.48, 0.02);                  // wooden door
    [0.25, 0.58].forEach((y) => b(0.32, 0.22, 0.015, Sm(0x93603a), -0.25, y, 0.055)); // panels
    b(0.03, 0.08, 0.03, Sm(0xffd27a, 0x6a5000), -0.08, 0.5, 0.06);                   // handle
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.09), new THREE.MeshBasicMaterial({ map: canvasTex(176, 72, (q, w, h) => {
      q.fillStyle = "#f6efe2"; q.fillRect(0, 0, w, h); q.strokeStyle = "#7a4a2a"; q.lineWidth = 6; q.strokeRect(3, 3, w - 6, h - 6);
      q.fillStyle = "#3a2414"; q.font = "800 34px Inter, sans-serif"; q.textAlign = "center"; q.textBaseline = "middle"; q.fillText(o.label || "204 · Priya", w / 2, h / 2 + 2); }) }));
    plate.position.set(-0.25, 1.05, 0.03); g.add(plate);
    const torana = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.022, 4, 14, Math.PI), Sm(0xffa31a, 0x553000)); torana.position.set(-0.25, 0.92, 0.04); g.add(torana);
    // window with warm curtains
    b(0.62, 0.5, 0.04, Sm(0xe8d8c0), 0.65, 0.78, 0.0);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.42), new THREE.MeshBasicMaterial({ color: 0xffd98a })); win.position.set(0.65, 0.78, 0.025); g.add(win);
    [-0.2, 0.2].forEach((dx) => b(0.14, 0.42, 0.02, Sm(0xd94a6a, 0x3a0a14), 0.65 + dx, 0.78, 0.035));
    b(0.62, 0.04, 0.12, Sm(0xe8d8c0), 0.65, 0.52, 0.05);
    // wall lamp + glow
    b(0.06, 0.1, 0.06, Sm(0x222222), 0.12, 1.0, 0.04);
    const lamp = halo("#ffd27a", 0.7, 0.9); lamp.position.set(0.12, 0.98, 0.12); g.add(lamp);
    // plants
    [[-0.75, 0.14], [0.2, 0.12], [1.1, 0.16]].forEach(([x, s2]) => {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(s2 * 0.6, s2 * 0.45, s2, 7), Sm(0xb5552e)); pot.position.set(x, s2 / 2 + 0.02, 0.18); g.add(pot);
      const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(s2 * 0.9, 0), Sm(0x2f8a4f)); leaf.position.set(x, s2 + s2 * 0.6, 0.18); g.add(leaf); });
    // doormat
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), Sm(0x8a2f3a)); mat.rotation.x = -Math.PI / 2; mat.position.set(-0.25, 0.085, 0.28); g.add(mat);
    // balcony rail above
    b(W * 0.7, 0.05, 0.3, Sm(0xe8d8c0), 0.2, H - 0.25, 0.12);
    for (let k = 0; k < 9; k++) b(0.02, 0.22, 0.02, Sm(0x3a3a4a), 0.2 - W * 0.35 + 0.05 + k * (W * 0.7 - 0.1) / 8, H - 0.1, 0.26);
    b(W * 0.7, 0.03, 0.03, Sm(0x3a3a4a), 0.2, H + 0.01, 0.26);
    // NYE string lights: a sagging line of coloured bulbs across the facade
    const cols = ["#ffc83d", "#e64d8a", "#22d3ee", "#2fbf8a", "#a78bfa"], bulbs = [];
    for (let k = 0; k < 16; k++) { const u = k / 15, x = -W / 2 + 0.12 + u * (W - 0.24), y = 1.28 - Math.sin(u * Math.PI) * 0.1 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.05;
      const bb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(cols[k % 5]) })); bb.position.set(x, y, 0.06); g.add(bb);
      const hh = halo(cols[k % 5], 0.16, 0.8); hh.position.set(x, y, 0.08); g.add(hh); bulbs.push(hh); }
    return { g, twinkle: (t) => bulbs.forEach((hh, k) => { hh.material.opacity = 0.45 + 0.45 * (0.5 + 0.5 * Math.sin(t * 5 + k * 1.7)); }) };
  };
  /** House / apartment with a lit balcony. */
  const house = (cx, cz, o = {}) => {
    const g = new THREE.Group(); g.position.set(cx, 0.06, cz); g.rotation.y = o.ry || 0; add(g);
    const h = o.h || 1.8;
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.2, h, 1.1), [wallMat(1, 1.1, h), wallMat(1, 1.1, h), roofMat, darkMat, wallMat(1, 1.2, h), wallMat(1, 1.2, h)]);
    b.position.y = h / 2; g.add(b);
    boxM(1.3, 0.08, 1.2, ledgeMat, 0, h + 0.04, 0, g);
    const bal = boxM(0.7, 0.05, 0.3, L(0x4a50c0), 0, 0.95, 0.7, g);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.42), new THREE.MeshBasicMaterial({ color: 0xffe08a })); win.position.set(0, 1.2, 0.556); g.add(win);
    return { g, h };
  };

  // ---- traffic ------------------------------------------------------------------------------------
  const cars = [];
  for (let k = 0; k < (opts.cars ?? 14); k++) {
    const c = car([0xf59a3c, 0xd9dce8, 0x4da3ff, 0xf2594b, 0xffc83d][k % 5]);
    const vert = k % 2, lane = Math.floor(rnd(k + 40) * (N + 1)), dir = rnd(k + 41) < 0.5 ? 1 : -1;
    cars.push({ c, vert, p: -half + lane * STEP + dir * 0.22, dir, off: rnd(k + 42) * 60, sp: 1.6 + rnd(k + 43) * 1.2 });
  }
  const traffic = (t) => cars.forEach((o) => {
    const span = N * STEP + 2 * STEP, u = (((o.off + t * o.sp * o.dir) % span) + span) % span - span / 2;
    if (o.vert) o.c.set({ x: o.p, z: u, ry: o.dir > 0 ? 0 : Math.PI }); else o.c.set({ x: u, z: o.p, ry: o.dir > 0 ? Math.PI / 2 : -Math.PI / 2 });
  });

  // ---- neon helpers ----------------------------------------------------------------------------------
  const gradTex = canvasTex(4, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.7, "rgba(255,255,255,0.4)");
    gr.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ring = (x, z, color, r = 1) => {
    const g = new THREE.Group(); g.position.set(x, 0.1, z); g.rotation.x = -Math.PI / 2; add(g);
    const core = new THREE.Mesh(new THREE.RingGeometry(0.82, 1, 48), glow(color)), hl = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.25, 48), glow(color, 0.3));
    const fill = new THREE.Mesh(new THREE.CircleGeometry(0.82, 40), glow(color, 0.14)); g.add(core, hl, fill);
    const api = { g, set: ({ op = 1, r: rr = r, x: xx, z: zz } = {}) => {
      g.visible = op > 0.01; g.scale.set(rr, rr, rr); if (xx != null) g.position.x = xx; if (zz != null) g.position.z = zz;
      core.material.opacity = op; hl.material.opacity = 0.3 * op; fill.material.opacity = 0.14 * op; } };
    api.set({ op: 0 }); return api;
  };
  const beam = (x, z, color, rad = 0.3) => {
    const m = add(new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 1, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color), map: gradTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })));
    const api = { m, set: ({ op = 1, h = 9, x: xx = x, z: zz = z } = {}) => { m.visible = op > 0.01; m.material.opacity = op; m.scale.set(1, h, 1); m.position.set(xx, h / 2, zz); } };
    api.set({ op: 0 }); return api;
  };
  const route = (pts, color, w = 0.3) => {
    const P = pts.map(([x, z]) => new THREE.Vector3(x, 0.1, z));
    const lens = [0]; for (let i = 1; i < P.length; i++) lens.push(lens[i - 1] + P[i].distanceTo(P[i - 1]));
    const Lt = lens[lens.length - 1];
    const ribbon = (width, mat) => {
      const pos = [], idx = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
        const d = new THREE.Vector3().subVectors(b, a).normalize(), n = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(width / 2);
        pos.push(P[i].x + n.x, P[i].y, P[i].z + n.z, P[i].x - n.x, P[i].y, P[i].z - n.z);
        if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      return add(new THREE.Mesh(geo, mat));
    };
    const core = ribbon(w, glow(color)), hl = ribbon(w * 3, glow(color, 0.22));
    const at = (f) => { const d = Math.max(0, Math.min(1, f)) * Lt; let i = 1; while (i < lens.length - 1 && lens[i] < d) i++;
      const k = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1); return new THREE.Vector3().lerpVectors(P[i - 1], P[i], k); };
    const dirAt = (f) => { const a = at(Math.max(0, f - 0.01)), b = at(Math.min(1, f + 0.01)); return Math.atan2(b.x - a.x, b.z - a.z); };
    const ribs = [[core, w], [hl, w * 3]].map(([m, width]) => ({ m, width, base: m.geometry.attributes.position.array.slice() }));
    const api = { L: Lt, at, dirAt, set: ({ f = 1, op = 1 } = {}) => {
      const d = Math.max(0, Math.min(1, f)) * Lt; let seg = 0; while (seg < lens.length - 2 && lens[seg + 1] <= d) seg++;
      const cnt = d <= 0 ? 0 : (seg + 1) * 6, end = at(f), dir = new THREE.Vector3().subVectors(P[seg + 1], P[seg]).normalize();
      ribs.forEach(({ m, width, base }) => {
        const pos = m.geometry.attributes.position; pos.array.set(base);
        const n = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(width / 2), k = (seg + 1) * 2;
        pos.setXYZ(k, end.x + n.x, end.y, end.z + n.z); pos.setXYZ(k + 1, end.x - n.x, end.y, end.z - n.z); pos.needsUpdate = true;
        m.geometry.setDrawRange(0, cnt); m.visible = op > 0.01 && cnt > 0;
      });
      core.material.opacity = op; hl.material.opacity = 0.22 * op;
    } };
    api.set({ f: 0, op: 0 }); return api;
  };
  const cell = (x0, z0, x1, z1, color) => {
    const g = new THREE.Group(); add(g);
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), glow(color, 0)); fill.rotation.x = -Math.PI / 2; fill.position.set((x0 + x1) / 2, 0.09, (z0 + z1) / 2); g.add(fill);
    const edges = [], t = 0.12;
    const e = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), glow(color)); m.position.set(x, 0.1, z); g.add(m); edges.push(m); };
    e(x1 - x0, t, (x0 + x1) / 2, z0); e(x1 - x0, t, (x0 + x1) / 2, z1); e(t, z1 - z0, x0, (z0 + z1) / 2); e(t, z1 - z0, x1, (z0 + z1) / 2);
    const api = { set: ({ op = 1, fill: f = 0, w = 1 } = {}) => { g.visible = op > 0.01 || f > 0.01; fill.material.opacity = f;
      edges.forEach((m, i) => { m.material.opacity = op; m.scale.set(i < 2 ? 1 : w, 1, i < 2 ? w : 1); }); } };
    api.set({ op: 0 }); return api;
  };
  const dot = (color, r = 0.16) => {
    const m = add(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), glow(color))); const h = halo(color, r * 7, 0.6); m.add(h);
    const api = { m, set: ({ op = 1, x = 0, y = 0.4, z = 0, s = 1 } = {}) => { m.visible = op > 0.01; m.position.set(x, y, z); m.scale.setScalar(s); m.material.opacity = op; h.material.opacity = 0.6 * op; } };
    api.set({ op: 0 }); return api;
  };
  /** Fireworks burst in the sky: returns fn(k 0..1). */
  const firework = (x, y, z, color, n = 26) => {
    const g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const ps = []; for (let i = 0; i < n; i++) { const s = halo(color, 0.5, 1); g.add(s); ps.push([s, rnd(i + x * 3) * Math.PI * 2, (rnd(i * 7 + z) - 0.5) * Math.PI]); }
    const core = halo(color, 3, 0.8); g.add(core);
    return (k) => { g.visible = k > 0 && k < 1;
      ps.forEach(([s, a, b]) => { const r = 3.2 * Math.sin(Math.min(1, k * 1.4) * Math.PI / 2);
        s.position.set(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r - 1.2 * k * k, Math.sin(a) * Math.cos(b) * r); s.material.opacity = 1 - k; });
      core.material.opacity = Math.max(0, 0.9 - k * 3); };
  };

  const rise = (k, cx = 0, cz = 0) => buildings.forEach((b) => {
    const d = Math.hypot(b.userData.x - cx, b.userData.z - cz) / (half * 1.4);
    const kk = Math.max(0.001, Math.min(1, (k - d * 0.5) / 0.5)); b.scale.set(1, kk, 1);
  });
  const v = new THREE.Vector3();
  const cam = (pos, look, fov) => { camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(look[0], look[1], look[2]);
    if (fov && camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); };
  const project = (x, y, z) => { v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, front: v.z < 1 }; };
  const pin = (el, x, y, z, dy = 0) => { const p = project(x, y, z); el.style.left = p.x + "px"; el.style.top = p.y + dy + "px"; return p; };
  const blockAt = (c, r) => [-half + RD / 2 + c * STEP + BL / 2, -half + RD / 2 + r * STEP + BL / 2];
  const cross = (i, j) => [-half + i * STEP, -half + j * STEP];

  return { key, renderer, scene, camera, cam, render: () => renderer.render(scene, camera), project, pin, ring, beam, route, cell, dot, firework,
    person, scooter, car, store, house, flat, traffic, rise, blockAt, cross, STEP, BL, RD, half, N, halo, add };
};

/** Smooth camera path: keys [[t, pos, look, fov?], …] → { pos, look, fov } (eased between keys). */
window.CamPath = (keys) => (t) => {
  if (t <= keys[0][0]) return { pos: keys[0][1], look: keys[0][2], fov: keys[0][3] };
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [a, pa, la, fa] = keys[i - 1], [b, pb, lb, fb] = keys[i];
    let k = (t - a) / (b - a); k = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    return { pos: pa.map((v, j) => v + (pb[j] - v) * k), look: la.map((v, j) => v + (lb[j] - v) * k), fov: fa && fb ? fa + (fb - fa) * k : fa || fb };
  }
  const l = keys[keys.length - 1]; return { pos: l[1], look: l[2], fov: l[3] };
};

/** Background city for 2D scenes: slow aerial drift with traffic. */
City3D.bg = (canvas, seed = 1, o = {}) => {
  const C = City3D(canvas, { seed, cars: 18 });
  const a0 = o.angle || 0.3, R = o.r || 26, Y = o.y || 16;
  return (t) => { const a = a0 + t * 0.02; C.cam([Math.sin(a) * R, Y, Math.cos(a) * R], [0, 1, 0]); C.traffic(t); C.render(); };
};
