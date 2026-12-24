/* PRODUCTION DB vault: a sci-fi server hall with a live database core. Used by the 2 AM scene.
   - core: 240 armour tiles around a glowing reactor, 1,300 tiny "users" orbiting it
   - planar-reflection floor, rack rows with live LEDs, vault arches, volumetric alarm beams, dust
   - deterministic explosion in slow motion: every frame is a pure function of t
     const V = Vault3D(canvas); V.render(t, { boom: 7.45, cam, bot: {...}, ... })  */
window.Vault3D = function (canvas, o = {}) {
  const W = 1080, H = 1920, PI = Math.PI, Lt = o.light === true, Cl = o.clean !== false;   // Lt = flat bright studio colours · Cl = few, large, simple props
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const prog = (t, a, d) => sm((t - a) / d);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(Lt ? 0x2b78dc : 0x010208, 1);
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(Lt ? 0x2b78dc : 0x030818, Lt ? 0.03 : 0.045);
  const camera = new THREE.PerspectiveCamera(48, W / H, 0.05, 120);
  const add = (m, p = scene) => { p.add(m); return m; };
  const tex = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const radial = tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, "#fff"); r.addColorStop(0.3, "rgba(255,255,255,.35)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const addM = (c, op = 1, x = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }, x));
  const halo = (c, size, op = 0.8) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, color: new THREE.Color(c), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.set(size, size, 1); return s; };
  const std = (c, r, m, x = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: m }, x));

  // ---- image-based light: a dark room with strip lights, so metal has something to reflect ----
  { const es = new THREE.Scene(); es.background = new THREE.Color(Lt ? 0x4f8fd8 : 0x05070d);
    const strip = (c, k, x, y, z, w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); es.add(m); };
    strip("#cfe4ff", 4, 0, 6, 0, 1.2, 0.1, 14); strip("#4da3ff", 2.4, -7, 2, 0, 0.1, 3, 10); strip("#7fd8ff", 1.8, 7, 2, 2, 0.1, 3, 8); strip("#ffffff", 1.3, 0, 4, 9, 4, 1, 0.1);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; pm.dispose(); }

  // ---- lights ----
  const hemi = add(new THREE.HemisphereLight(0x9fc4ff, 0x06070c, 0.35));
  const key = add(new THREE.DirectionalLight(0xdfeaff, 1.7)); key.position.set(-3.5, 9, 7);
  const coreL = add(new THREE.PointLight(0x38a8ff, 60, 22, 1.8)); coreL.position.set(0, 2.1, 0);
  const rim = add(new THREE.SpotLight(0x9fd8ff, 60, 14, 0.6, 0.7, 1.6)); rim.position.set(2.6, 4.2, 0.6); add(rim.target);

  // ---- vault shell: walls, ribs, ceiling light strips ----
  const wall = Lt ? std(0xa9d8f7, 0.9, 0) : std(0x10141f, 0.55, 0.7), ribM = Lt ? std(0xd3ebfb, 0.7, 0) : std(0x222a3c, 0.35, 0.9), strips = [];
  for (let i = 0; i < 11; i++) { const z = 7 - i * 2.8;
    const r = add(new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.16, 6, 28, PI), ribM)); r.position.set(0, 1.6, z);
    [-1, 1].forEach((s) => { const c = add(new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.7, 0.34), ribM)); c.position.set(s * 5.6, 0.8, z);
      const l = add(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 1.7), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }))); l.position.set(s * 1.7, 6.7, z - 1.4); l.userData.i = i; strips.push(l); }); }
  const tube = add(new THREE.Mesh(new THREE.CylinderGeometry(5.9, 5.9, 34, 28, 1, true, -PI / 2, PI), Object.assign(wall.clone(), { side: THREE.BackSide }))); tube.rotation.x = -PI / 2; tube.rotation.order = "YXZ"; tube.position.set(0, 1.5, -8);
  const endW = add(new THREE.Mesh(new THREE.CircleGeometry(6.2, 28), wall)); endW.position.set(0, 1.5, -22);
  const endH = halo("#3aa0ff", 13, 0.5); endH.position.set(0, 2.4, -21); add(endH); endH.visible = !Lt;

  // ---- rack rows ----
  const RK = []; for (let i = 0; i < 9; i++) [-1, 1].forEach((s) => RK.push([s * 4.15, 4.6 - i * 2.35, s]));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color(), c2 = new THREE.Color();
  const put = (im, i, x, y, z, rx, ry, rz, a, b, c) => { im.setMatrixAt(i, m4.compose(v.set(x, y, z), q.setFromEuler(e3.set(rx, ry, rz)), sc.set(a, b == null ? a : b, c == null ? a : c))); };
  const racks = add(new THREE.InstancedMesh(new THREE.BoxGeometry(1.35, 3.3, 1.9), Lt ? std(0xe9f5fe, 0.6, 0) : std(0x0c0f18, 0.32, 0.85), RK.length)); RK.forEach(([x, z], i) => put(racks, i, x, 1.65, z, 0, 0, 0, 1));
  const bladesN = 14, blades = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.17, 1.72), Lt ? std(0xb9ddf5, 0.6, 0) : std(0x1a2130, 0.28, 0.9), RK.length * bladesN));
  const LED = 9, leds = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.05, 0.09), new THREE.MeshBasicMaterial({ color: 0xffffff }), RK.length * bladesN * LED)); const ledZ = [];
  { let b = 0, l = 0; RK.forEach(([x, z, s]) => { for (let k = 0; k < bladesN; k++) { const y = 0.32 + k * 0.215, fx = x - s * 0.69; put(blades, b++, fx, y, z, 0, 0, 0, 1);
      for (let n = 0; n < LED; n++) { put(leds, l, fx - s * 0.035, y, z - 0.74 + n * 0.185, 0, 0, 0, 1); ledZ[l] = Math.hypot(x, z); l++; } } }); }

  // ---- floor with a real planar reflection ----
  const refl = new THREE.WebGLRenderTarget(W / 2, H / 2, { type: THREE.HalfFloatType }), tm = new THREE.Matrix4();
  const floorM = new THREE.ShaderMaterial({ uniforms: { r: { value: refl.texture }, tm: { value: tm }, tint: { value: new THREE.Color(0x0a1122) }, glow: { value: new THREE.Color(0x2b8cff) }, wave: { value: -1 }, waveC: { value: new THREE.Color(Lt ? 0x6fb4ff : 0xff7a3d) }, eye: { value: new THREE.Vector3() }, k: { value: 1 }, light: { value: Lt ? 1 : 0 }, fogC: { value: scene.fog.color } },
    vertexShader: "uniform mat4 tm; varying vec4 p; varying vec3 w; void main(){ vec4 a = modelMatrix * vec4(position,1.0); w = a.xyz; p = tm * a; gl_Position = projectionMatrix * viewMatrix * a; }",
    fragmentShader: `uniform sampler2D r; uniform vec3 tint, glow, waveC, eye; uniform float wave, k, light; uniform vec3 fogC; varying vec4 p; varying vec3 w;
      float g(float x){ float f = abs(fract(x) - 0.5); return smoothstep(0.485, 0.5, f); }
      void main(){ vec2 u = p.xy / p.w; vec3 vd = normalize(eye - w); float fr = pow(1.0 - max(vd.y, 0.0), 3.0); float d = length(w.xz);
        float tile = fract(sin(dot(floor(w.xz / 1.2 + 0.5), vec2(12.98, 78.23))) * 43758.5); float ro = 0.0025 + 0.006 * tile;
        vec3 c = vec3(0.0); for (int i = -2; i <= 2; i++) for (int j = -1; j <= 1; j++) c += texture2D(r, u + vec2(float(i) * 0.6, float(j) * 2.0) * ro).rgb; c /= 15.0;
        vec3 o = (light > 0.5 ? mix(tint, c, 0.1 + 0.3 * fr) : tint * (0.55 + 0.5 * tile) + c * (0.22 + 0.6 * fr) * (0.75 + 0.5 * tile));
        o += glow * max(g(w.x / 1.2), g(w.z / 1.2)) * 0.5 * exp(-d * 0.28) * k;
        o += glow * 0.32 * exp(-d * d * 0.16) * k;
        if (wave > 0.0) { float x = d - wave; o += waveC * (exp(-x * x * 14.0) * 2.4 + step(x, 0.0) * exp(x * 1.3) * 0.5) * exp(-wave * 0.18); }
        float f = 1.0 - exp(-pow(length(eye - w) * 0.045, 2.0)); gl_FragColor = vec4(mix(o, light > 0.5 ? fogC : vec3(0.004, 0.01, 0.03), f), 1.0); }` });
  const floor = add(new THREE.Mesh(new THREE.PlaneGeometry(Lt ? 90 : 14, Lt ? 90 : 40), floorM)); floor.rotation.x = -PI / 2; floor.position.set(0, 0, -7);
  const shadow = add(new THREE.Mesh(new THREE.PlaneGeometry(Lt ? 8 : 14, Lt ? 8 : 40), new THREE.ShadowMaterial({ opacity: Lt ? 0.16 : 0.6 }))); shadow.rotation.x = -PI / 2; shadow.position.set(0, 0.004, Lt ? 1 : -7); shadow.receiveShadow = true;

  // ---- database core ----
  const ped = Lt ? std(0xf4faff, 0.35, 0.05) : std(0x1b2233, 0.25, 0.95); [[1.75, 1.95, 0.16, 0.08], [1.35, 1.6, 0.2, 0.26]].forEach(([a, b, h, y]) => { const m = add(new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 40), ped)); m.position.y = y; });
  const pedR = [1.78, 1.4].map((r, i) => { const m = add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 6, 64), new THREE.MeshBasicMaterial({ fog: false }))); m.rotation.x = PI / 2; m.position.y = 0.17 + i * 0.2; return m; });
  const COLS = Cl ? 14 : 20, ROWS = Cl ? 6 : 12, CR = 1.05, Y0 = Cl ? 0.78 : 0.62, RH = Cl ? 0.5 : 0.262, TN = COLS * ROWS;
  // light mode: smooth ring sectors that close into three clean database discs
  const sector = () => { const a = PI / 14 * 0.985, s = new THREE.Shape(); s.absarc(0, 0, 1.2, PI / 2 - a, PI / 2 + a, false); s.absarc(0, 0, 0.8, PI / 2 + a, PI / 2 - a, true);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.47, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 8 }); g.translate(0, -1.05, -0.235); g.rotateX(PI / 2); return g; };
  const tileG = Cl ? sector() : new THREE.BoxGeometry(0.295, 0.232, 0.07), tileM = Lt ? std(0xffffff, 0.45, 0.02) : std(Cl ? 0x7d94bd : 0x55637f, Cl ? 0.42 : 0.34, Cl ? 0.7 : 0.92), tiles = add(new THREE.InstancedMesh(tileG, tileM, TN)); tiles.castShadow = true; tiles.frustumCulled = false;
  const edgeI = add(new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.022, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), TN)); edgeI.frustumCulled = false;
  const reactor = add(new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 3.2, 32), new THREE.MeshBasicMaterial({ fog: false }))); reactor.position.y = 2.07;
  const caps = [0.44, 3.72].map((y) => { const m = add(new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.12, 40), ped)); m.position.y = y; return m; });
  const coreH = halo("#38a8ff", 6.5, 0.5); coreH.position.set(0, 2.1, 0); add(coreH);
  const blast = halo("#fff1d6", 1, 0); blast.position.set(0, 2.0, 0.4); add(blast);
  const shell = add(new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { op: { value: 0 }, c: { value: new THREE.Color(0xff9a5c) } },
    vertexShader: "varying vec3 n, e; void main(){ vec4 m = modelViewMatrix * vec4(position,1.0); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
    fragmentShader: "uniform float op; uniform vec3 c; varying vec3 n, e; void main(){ float f = pow(1.0 - abs(dot(n, e)), 3.5); gl_FragColor = vec4(c * f * op, 1.0); }" }))); shell.position.set(0, 2.0, 0);

  // ---- users: little glowing people orbiting the core ----
  const UN = Cl ? 36 : 1000, uG = (() => { const a = new THREE.SphereGeometry(0.032, 6, 4).toNonIndexed(), b = new THREE.CylinderGeometry(0.018, 0.042, 0.075, 6).toNonIndexed(); a.translate(0, 0.055, 0);
    const pa = a.attributes.position.array, pb = b.attributes.position.array, p = new Float32Array(pa.length + pb.length); p.set(pa); p.set(pb, pa.length); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); return g; })();
  const users = add(new THREE.InstancedMesh(uG, new THREE.MeshBasicMaterial({ color: 0xffffff }), UN)); users.frustumCulled = false;
  const emberN = Cl ? 60 : 420, embers = add(new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.028), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), emberN)); embers.frustumCulled = false;
  const smokeS = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial, transparent: true, opacity: 0, depthWrite: false, color: 0x2a1518 })); s.userData.i = i; return add(s); });

  // ---- alarm beacons with volumetric beams ----
  const cone = new THREE.CylinderGeometry(0.05, 1.15, 5.2, 24, 1, true); cone.translate(0, -2.6, 0); cone.rotateX(-PI / 2);
  const beamT = tex(4, 64, (g) => { const r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, "#fff"); r.addColorStop(1, "#000"); g.fillStyle = r; g.fillRect(0, 0, 4, 64); });
  const beacons = [[-2.9, 5.2, 2.2], [2.9, 5.2, -0.6], [-2.9, 5.2, -4.4], [2.9, 5.2, -8]].map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); add(g);
    const b = [0, PI].map((a) => { const m = new THREE.Mesh(cone, addM(0xff2a1a, 0.2, { map: beamT })); m.rotation.y = a; g.add(m); return m; }); const h = halo("#ff3a24", 1.5, 1); g.add(h); return { g, b, h, i }; });
  const alarmL = add(new THREE.PointLight(0xff2a18, 0, 26, 1.5)); alarmL.position.set(0, 5, 3);

  // ---- hologram (query panel, then the falling user count) ----
  const holoC = document.createElement("canvas"); holoC.width = 1024; holoC.height = 420; const holoT = new THREE.CanvasTexture(holoC); holoT.colorSpace = THREE.SRGBColorSpace; let holoK = "";
  const holo = add(new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.23), new THREE.MeshBasicMaterial({ map: holoT, transparent: true, depthTest: false, depthWrite: false, fog: false }))); holo.renderOrder = 9;
  const drawHolo = (big, small, c) => { const kk = big + small + c; if (kk === holoK) return; holoK = kk; const g = holoC.getContext("2d"); g.clearRect(0, 0, 1024, 420); g.fillStyle = "rgba(4,6,14,.9)"; g.beginPath(); g.roundRect(8, 8, 1008, 404, 40); g.fill(); g.strokeStyle = c; g.lineWidth = 6; g.stroke(); g.textAlign = "center"; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 26;
    g.font = "900 230px 'JetBrains Mono', monospace"; g.fillText(big, 512, 230); g.shadowBlur = 8; g.font = "700 58px 'JetBrains Mono', monospace"; g.fillText(small, 512, 345); g.shadowBlur = 0; g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(0,0,0,.22)"; for (let y = 0; y < 420; y += 7) g.fillRect(0, y, 1024, 2); g.globalCompositeOperation = "source-over"; holoT.needsUpdate = true; };

  // ---- dust ----
  const dG = new THREE.BufferGeometry(), dP = new Float32Array(500 * 3); for (let i = 0; i < 500; i++) { dP[i * 3] = (rnd(i) - 0.5) * 7; dP[i * 3 + 1] = rnd(i + 900) * 5.5; dP[i * 3 + 2] = 8 - rnd(i + 1800) * 18; } dG.setAttribute("position", new THREE.BufferAttribute(dP, 3));
  const dust = add(new THREE.Points(dG, new THREE.PointsMaterial({ map: radial, size: 0.045, color: 0x9fd0ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })));

  dust.visible = !Cl; edgeI.visible = !Cl; if (Cl) blades.visible = false; if (Lt) [tube, endW, racks, blades, leds, edgeI].concat(strips).forEach((m) => (m.visible = false)); if (Lt) scene.children.forEach((m) => { if (m.material === ribM) m.visible = false; });
  const C = { key, renderer, scene, camera, add, halo, person: () => null };
  const L = Lab3D(C), bot = L.robot({ color: 0xffffff, shell: 0xffffff, tip: "#5ef0ff" });
  bot.g.traverse((m) => { const x = m.material; if (x && x.isMeshStandardMaterial) { x.envMapIntensity = 0.45; if (x.color.r > 0.9) { if (Lt) x.color.setRGB(0.95, 0.97, 1); else x.color.setRGB(0.74, 0.76, 0.8); x.emissive.multiplyScalar(Lt ? 0.3 : 0.18); } } });
  const drops = [0, 1, 2, 3].map(() => { const m = add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), std(0x9fe0ff, 0.05, 0.1, { emissive: 0x2a7fb0 }))); return m; });
  const fx = FX3D(C, Object.assign(Lt ? { bloom: 0.1, threshold: 1.6, vignette: 0.1, grain: 0.012, sat: 1.12, contrast: 1.02, dof: 0.9, tone: 0 } : { bloom: 0.42, threshold: 1.05, vignette: 0.5, grain: 0.04, sat: 1.1, contrast: 1.05, dof: 0.55, tone: 1 }, o.fx));

  // slow-motion clock: a violent first instant, a long hang in the air, then real time again
  const tau = (d) => d <= 0 ? 0 : d < 0.22 ? d * 1.9 : d < 2.3 ? 0.418 + (d - 0.22) * 0.13 : 0.688 + (d - 2.3) * 0.9;
  const fly = (i, x, y, z, s, sp, up, g, rest) => { const L0 = Math.hypot(x, z) || 1, a = rnd(i * 3 + 7), b = rnd(i * 5 + 1), V0 = sp * (0.45 + 0.9 * a), dr = (1 - Math.exp(-1.9 * s)) / 1.9;
    let nx = x + (x / L0 + (b - 0.5) * 0.5) * V0 * dr, nz = z + (z / L0 + (rnd(i + 77) - 0.5) * 0.5) * V0 * dr, ny = y + (up * (rnd(i * 7 + 3) - 0.22) + (y - 2) * 1.5) * dr - 0.5 * g * s * s;
    const hit = ny < rest; if (hit) ny = rest; nx = cl(nx, -3.3, 3.3); if (Cl && nz > 2.3) nz = 2.3 - (nz - 2.3) * 0.7; const face = nz > 2.5 && Math.abs(nx + 0.5) < 0.62 && ny > 0.45 && ny < 1.95; if (face) nx = nx < -0.5 ? nx - 0.75 : nx + 0.75; return [nx, ny, nz, hit]; };

  const BLUE = new THREE.Color(Lt ? 0x2492f7 : 0x2f9bff), AMB = new THREE.Color(Lt ? 0xffb52e : 0xffa02e), RED = new THREE.Color(Lt ? 0xff6455 : 0xff2d1c), DEAD = new THREE.Color(Lt ? 0xffc4b8 : 0x20222b), SKY = new THREE.Color(0x2b78dc), CORAL = new THREE.Color(0xe0544a), cc = new THREE.Color();
  const api = { C, bot, camera, scene, fx, renderer, project: (x, y, z) => { v.set(x, y, z).project(camera); return { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2 }; } };

  /** s: { cam:{pos,look,fov,roll}, boom, warn (0..1 amber), alarm (0..1), bot:{…}, sweat, count, holo (0..1), lift, focusAt } */
  api.render = (t, s) => {
    const d = t - s.boom, ex = tau(d), gone = d > 0, charge = sm((d + 0.5) / 0.5) * (gone ? 0 : 1), warn = s.warn || 0, bg = s.bg || 0, al = s.alarm || 0;
    cc.copy(BLUE).lerp(AMB, warn).lerp(RED, Math.max(charge, gone ? 1 : 0));
    // camera + shake
    const k = d > 0 ? Math.exp(-d * 2.6) : charge * 0.12, c = s.cam; camera.fov = c.fov; camera.setViewOffset(W, H, 0, s.lift || 0, W, H);
    camera.position.set(c.pos[0] + 0.16 * k * Math.sin(t * 77), c.pos[1] + 0.13 * k * Math.sin(t * 91 + 1), c.pos[2] + 0.1 * k * Math.sin(t * 63)); camera.up.set(Math.sin(c.roll || 0), Math.cos(c.roll || 0), 0); camera.lookAt(c.look[0], c.look[1], c.look[2]); camera.updateMatrixWorld();
    // lights
    const pulse = 0.85 + 0.15 * Math.sin(t * 3) + (warn > 0.5 && !gone ? 0.25 * Math.sign(Math.sin(t * 31)) * (rnd(Math.floor(t * 12)) > 0.55 ? 1 : 0) : 0);
    coreL.color.copy(gone ? c2.set(0xff8a45) : cc); coreL.intensity = gone ? 260 * Math.exp(-d * 2.6) + 20 * Math.exp(-Math.max(0, d - 1) * 0.5) : 60 * pulse + 160 * charge;
    hemi.intensity = 0.35 * (1 + 0.3 * al); key.intensity = 1.7 * (1 - 0.3 * al); rim.color.copy(gone ? c2.set(0xff7a4a) : cc); rim.target.position.set(s.bot.x, 0.9, s.bot.z); rim.target.updateMatrixWorld();
    alarmL.intensity = al * (70 + 40 * Math.sin(t * 6)); scene.fog.color.setRGB(0.012 + 0.1 * al, 0.031 * (1 - 0.7 * al), 0.094 * (1 - 0.8 * al)); renderer.setClearColor(scene.fog.color, 1);
    strips.forEach((l) => { const off = al > 0 && d > 0.05 + l.userData.i * 0.07; const f = off ? 0 : 1; l.material.color.copy(c2.set(off ? 0x3a0505 : 0xbfe0ff)).multiplyScalar(f ? 2.2 : 1); });
    endH.material.color.copy(cc); endH.material.opacity = 0.35 + 0.25 * al;
    if (Lt) { coreL.intensity = gone ? 40 * Math.exp(-d * 2.4) : 14 + 60 * charge; hemi.color.set(0xffffff); hemi.groundColor.set(0xb9cfe8); hemi.intensity = 1.15; key.intensity = 2.1; rim.intensity = 14; alarmL.intensity = 0;
      scene.fog.color.copy(SKY).lerp(CORAL, bg); renderer.setClearColor(scene.fog.color, 1); wall.color.set(0xa9d8f7).lerp(CORAL, bg); strips.forEach((l) => l.material.color.setScalar(1)); }
    // LEDs: activity, then a red wave rolling away from the core
    const w = al > 0 ? (d - 0.15) * 7 : -1; for (let i = 0; i < ledZ.length; i++) { const r = rnd(i + Math.floor(t * (2 + 5 * rnd(i))) * 17), red = ledZ[i] < w; const on = r > (red ? 0.3 : 0.45);
      col.copy(red ? RED : r > 0.93 ? AMB : i % 5 === 0 ? c2.set(0x37e29a) : BLUE).multiplyScalar((Cl ? (i % 3 ? 0 : 0.6) : 1) * (on ? (red ? 2.4 * (0.6 + 0.4 * Math.sin(t * 6)) : 1.7) : 0.07)); if (Lt) col.copy(red ? RED : BLUE).lerp(c2.set(0xd9edfb), on ? 0.35 : 0.9); leds.setColorAt(i, col); } leds.instanceColor.needsUpdate = true;
    // tiles
    const sq = 1 - 0.13 * charge * charge; for (let r = 0, i = 0; r < ROWS; r++) for (let n = 0; n < COLS; n++, i++) { const a = Cl ? n / COLS * PI * 2 : (n + (r % 2) * 0.5) / COLS * PI * 2 + 0.12 * (gone ? s.boom : t) * (r % 2 ? 1 : -1), y = Y0 + r * RH + (Cl ? Math.floor(r / 2) * 0.13 : 0);
      const br = (Cl ? 0 : 0.03) * Math.sin(t * 1.6 + r * 0.7 + n * 0.9) * (1 + warn * 1.5), R = (CR + br) * sq + (warn && !gone ? 0.02 * warn * Math.sin(t * 50 + i) : 0); let x = Math.sin(a) * R, z = Math.cos(a) * R, yy = y, rx = 0, ry = a, rz = 0;
      if (gone) { const p = fly(i, x, y, z, ex, 8.5, 6.2, 5.2, 0.05); x = p[0]; yy = p[1]; z = p[2]; const sp = p[3] ? 0 : 1; rx = p[3] ? PI / 2 : ex * (rnd(i) - 0.5) * 16; ry = a + ex * (rnd(i + 5) - 0.5) * 14; rz = sp * ex * (rnd(i + 9) - 0.5) * 12; }
      const kp = Cl && gone && i % 2 ? Math.max(0.001, 1 - prog(d, 0.2, 0.5)) : 1; put(tiles, i, x, yy, z, rx, ry, rz, kp); const ox = Math.sin(a) * 0.045, oz = Math.cos(a) * 0.045;
      put(edgeI, i, x + (gone ? 0 : ox), yy, z + (gone ? 0 : oz), rx, ry, rz, kp, kp, gone ? 7 : 1); col.copy(cc).multiplyScalar(gone ? Math.max(0.05, 3.2 * Math.exp(-d * 0.9)) : 1.3 + 1.2 * (rnd(i + Math.floor(t * 4) * 31) > 0.7 ? 1 : 0)); if (Lt) col.copy(gone ? RED : cc); edgeI.setColorAt(i, col); if (Lt) { col.set(0xffffff).lerp(c2.set(0xff4b3e), gone ? (i % 4 === 0 ? 1 : 0) : charge); tiles.setColorAt(i, col); } }
    if (Lt) tiles.instanceColor.needsUpdate = true;
    tiles.instanceMatrix.needsUpdate = edgeI.instanceMatrix.needsUpdate = edgeI.instanceColor.needsUpdate = true;
    reactor.visible = !gone; reactor.scale.set(sq, 1, sq); reactor.material.color.copy(cc).multiplyScalar((1.5 + 5 * charge) * pulse); caps[1].visible = !gone; pedR.forEach((m, i) => m.material.color.copy(cc).multiplyScalar(gone ? 0.5 + al : 1.6 * pulse));
    coreH.material.color.copy(cc); coreH.material.opacity = gone ? 0.5 * Math.exp(-d * 1.2) : 0.38 * pulse + 0.4 * charge;
    if (Lt) { reactor.material.color.copy(cc).multiplyScalar(1 + 0.8 * charge); pedR.forEach((m) => m.material.color.copy(cc)); coreH.material.opacity = 0.25 * charge; }
    // fireball flash + pressure shell + floor shockwave
    blast.material.opacity = gone ? (Lt ? 0.7 : 0.9) * Math.exp(-d * 7) : 0; blast.scale.setScalar(3 + 11 * (1 - Math.exp(-Math.max(0, d) * 9))); shell.visible = gone && d < 2.4; shell.scale.setScalar(0.6 + 5.2 * (1 - Math.exp(-ex * 2.6))); shell.material.uniforms.op.value = 1.7 * Math.exp(-Math.max(0, d) * 1.7);
    // users
    for (let i = 0; i < UN; i++) { const f = i / UN, band = i % 5, r0 = 1.42 + band * 0.17 + 0.05 * rnd(i), a = rnd(i * 2.3 + 5) * PI * 2 + t * (0.55 - band * 0.05) * (band % 2 ? -1 : 1) * (1 + warn * 0.8), y0 = 0.55 + 3.3 * rnd(i * 1.7 + 11); let S = 1, fade = 1; const ring = i % 3, ra = Math.floor(i / 3) / (UN / 3) * PI * 2 + (ring % 2 ? -1 : 1) * 0.3 * (gone ? s.boom : t);
      const a2 = gone ? rnd(i * 2.3 + 5) * PI * 2 + s.boom * (0.55 - band * 0.05) * (band % 2 ? -1 : 1) * 1.8 : a, R = r0 * (1 - 0.22 * charge); let x = Math.sin(a2) * R, y = y0, z = Math.cos(a2) * R, rx = 0, rz = 0;
      if (Cl) { const Rr = 1.7 * (1 - 0.2 * charge); x = Math.sin(ra) * Rr; z = Math.cos(ra) * Rr; y = 0.95 + ring * 1.13; S = 3.2; }
      if (gone) { const p = fly(i + 500, x, y, z, ex, 9.5, 7, 4.4, 0.045); x = p[0]; y = p[1]; z = p[2]; rx = p[3] ? PI / 2 : ex * 9 * (rnd(i) - 0.5); rz = p[3] ? rnd(i) * 6 : ex * 8 * (rnd(i + 3) - 0.5); S = Cl ? 3.2 : 1.25; fade = 1 - prog(d, 0.7 + 1.9 * rnd(i + 40), 0.35); }
      put(users, i, x, y, z, rx, a2, rz, S); col.copy(gone ? c2.set(0xffb27a) : cc).lerp(c2.set(0xffffff), gone ? 0.05 : 0.22).multiplyScalar((gone ? 0.6 + 1.0 * Math.exp(-d * 1.6) : 0.62) * (0.45 + 0.75 * rnd(i + 8))); if (Cl) col.copy(gone ? c2.set(0xffb27a) : cc).lerp(c2.set(0xffffff), 0.55).multiplyScalar(gone ? 0.95 : 0.9); if (Lt) col.set(0xffd23f); if (gone) { col.lerp(DEAD, 1 - fade); if (Cl) m4.scale(v.setScalar(Math.max(0.001, fade))), users.setMatrixAt(i, m4); } users.setColorAt(i, col); }
    users.instanceMatrix.needsUpdate = users.instanceColor.needsUpdate = true;
    embers.visible = gone; if (gone) { for (let i = 0; i < emberN; i++) { const a = i * 2.39996, y = 0.8 + 2.6 * rnd(i), p = fly(i + 3000, Math.sin(a) * 0.4, y, Math.cos(a) * 0.4, ex, 15, 9, 3.2, 0.03), li = Math.max(0, 1 - d / (1.6 + 3 * rnd(i + 2))); put(embers, i, p[0], p[1], p[2], t * 3 + i, i, 0, 0.35 + li * (0.6 + rnd(i)), null, null); embers.setColorAt(i, col.setRGB(3.6, 0.9 + rnd(i) * 0.9, 0.18).multiplyScalar(li)); } embers.instanceMatrix.needsUpdate = embers.instanceColor.needsUpdate = true; }
    smokeS.forEach((m, i) => { const a = i * 2.4, r = 0.4 + 1.5 * (1 - Math.exp(-ex * 2)) * rnd(i + 4); m.position.set(Math.sin(a) * r, 0.9 + rnd(i) * 1.6 + Math.max(0, d) * 0.22, Math.cos(a) * r); m.scale.setScalar(1.2 + 2 * (1 - Math.exp(-Math.max(0, d)))); m.material.opacity = gone ? 0.42 * prog(d, 0.15, 0.6) * (1 - 0.6 * prog(d, 3.5, 2)) : 0; if (Lt) { m.material.color.set(0xffffff); m.material.opacity *= 1.5 * (1 - prog(d, 1.6, 1.6)); } else m.material.color.setRGB(0.05 + 0.5 * Math.exp(-Math.max(0, d) * 1.6), 0.02 + 0.16 * Math.exp(-Math.max(0, d) * 2), 0.025); });
    beacons.forEach(({ g, b, h, i }) => { g.visible = !Cl && al > 0.01; g.rotation.set(0.42, t * 3.1 + i * 1.3, 0); b.forEach((m) => (m.material.opacity = 0.2 * al)); h.material.opacity = al * (0.6 + 0.4 * Math.sin(t * 6 + i)); });
    // robot + 3D sweat
    bot.set(Object.assign({ s: 1.55 }, s.bot)); drops.forEach((m, i) => { const u = (t * 1.5 + i * 0.27) % 1, sd = i % 2 ? 1 : -1; m.visible = !!s.sweat; m.position.set(s.bot.x + sd * (0.3 + 0.34 * u), 1.25 + 0.42 * Math.sin(u * 2.4) - 0.5 * u * u, s.bot.z + 0.12); const z = (1 - u * 0.6) * (0.8 + 0.3 * (i % 3)); m.scale.set(z, z * 1.4, z); });
    // hologram
    holo.visible = (s.holo || 0) > 0.01; if (holo.visible) { drawHolo(s.holoText[0], s.holoText[1], s.holoText[2]); const h = s.holoAt; holo.position.set(h[0], h[1], h[2]); holo.scale.setScalar((h[3] || 1)); holo.quaternion.copy(camera.quaternion); holo.material.opacity = s.holo * (rnd(Math.floor(t * 24)) > 0.9 ? 0.82 : 1); holo.material.color.setScalar(1.6); }
    dust.rotation.y = 0.02 * Math.sin(t * 0.3); dust.position.y = 0.1 * Math.sin(t * 0.5); dust.material.color.copy(cc).lerp(c2.set(0xffffff), 0.4);
    // reflection pass
    floor.visible = shadow.visible = false; const sh = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(refl); renderer.clear(); mirror(); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate = sh; floor.visible = shadow.visible = true;
    const u = floorM.uniforms; u.eye.value.copy(camera.position); u.glow.value.copy(cc); u.k.value = gone ? 0.5 + 0.5 * al : pulse; u.wave.value = gone && d < (Lt ? 1.6 : 3.4) ? 0.8 + 9 * (1 - Math.exp(-ex * 2.2)) : -1; if (Lt) { u.tint.value.copy(SKY).lerp(CORAL, bg); u.k.value = 0; } else u.tint.value.setRGB(0.012 + 0.03 * al, 0.02 * (1 - 0.5 * al), 0.045 * (1 - 0.6 * al));
    fx.render(t, { focusAt: s.focusAt, flash: gone ? (Lt ? 0.25 : 0.5) * Math.exp(-d * 12) : 0, ca: (Lt ? 0.004 : 0.022) * (gone ? Math.exp(-d * 2.4) : charge * 0.25) });
  };
  // a mirrored view flips triangle winding, so mirror a second camera instead: position/target below the floor, then flip the image in tm
  const mc = new THREE.PerspectiveCamera();
  function mirror() {
    mc.copy(camera, false); mc.projectionMatrix.copy(camera.projectionMatrix); mc.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    const p = camera.position, dir = camera.getWorldDirection(new THREE.Vector3()); mc.position.set(p.x, -p.y, p.z); mc.up.set(-camera.up.x, camera.up.y, 0);
    mc.lookAt(p.x + dir.x, -(p.y + dir.y), p.z + dir.z); mc.updateMatrixWorld(); mc.matrixWorldInverse.copy(mc.matrixWorld).invert();
    // view offset is asymmetric in y, so build the matching un-offset projection with the offset negated
    const off = camera.view ? camera.view.offsetY : 0; mc.setViewOffset(W, H, 0, -off, W, H); mc.updateProjectionMatrix();
    tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
    renderer.render(scene, mc);
  }
  return api;
};
