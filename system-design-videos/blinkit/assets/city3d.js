/* Night-city 3D layer (Three.js r159) for the Blinkit reel: low-poly buildings with lit windows, glowing roads,
   neon rings + light beams, glowing route ribbons, ground cells. Unlit materials only (fast in software GL).
   World: XZ plane, 1 unit ≈ 100 m. Blocks on a grid; roads between them.
   Usage inside a scene:
     const C = City3D(canvas, { seed: 3, n: 9 });
     const r = C.ring(x, z, "#22d3ee"); const b = C.beam(x, z, "#22d3ee"); const rt = C.route([[x,z],…], "#facc15");
     LC.drive(tl, T, t => { C.cam([px,py,pz],[lx,ly,lz]); r.set({ op, scale }); rt.set({ f }); C.render(); C.pin(el, x, y, z); });
*/
window.City3D = function (canvas, opts = {}) {
  const W = 1080, H = 1920;
  const N = opts.n || 9, BL = opts.block || 3.2, RD = opts.road || 1.0, STEP = BL + RD;
  const half = (N * STEP) / 2;
  const rnd = (i) => { const x = Math.sin(i * 127.1 + (opts.seed || 1) * 311.7) * 43758.5453; return x - Math.floor(x); };

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x0b1330, 1);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b1330, 55, 120);
  const camera = new THREE.PerspectiveCamera(opts.fov || 50, W / H, 0.1, 200);

  // ---- textures --------------------------------------------------------------------------------
  const canvasTex = (w, h, paint) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    paint(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const winTex = (v) => canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = "#2b2f8a"; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const k = rnd(v * 50 + r * 4 + c);
      g.fillStyle = k < 0.38 ? (k < 0.1 ? "#ffe7a3" : "#f6b94e") : "#1b1f63";
      g.fillRect(6 + c * 15, 5 + r * 15, 8, 9);
    }
  });
  const texes = [0, 1, 2].map(winTex);
  texes.forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
  const mats = {};
  const sideMat = (v, h, shade) => {
    const key = v + ":" + h + ":" + shade;
    if (!mats[key]) {
      const t = texes[v].clone(); t.needsUpdate = true; t.repeat.set(1, h);
      mats[key] = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(shade, shade, shade) });
    }
    return mats[key];
  };
  const topMat = new THREE.MeshBasicMaterial({ color: 0x232870 });
  const botMat = new THREE.MeshBasicMaterial({ color: 0x0b1330 });

  // ---- ground: dark lots + glowing road grid ------------------------------------------------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: 0x0a1129 }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const lotMat = new THREE.MeshBasicMaterial({ color: 0x111a3e });
  const parkMat = new THREE.MeshBasicMaterial({ color: 0x0f3a35 });
  const roadLine = new THREE.MeshBasicMaterial({ color: 0x2b6fa8, transparent: true, opacity: 0.55, depthWrite: false });
  const buildings = [];
  for (let i = -1; i <= N; i++) {      // road centre lines (one extra ring around the city)
    const p = -half + i * STEP - RD / 2 + RD;
    for (const vert of [0, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(vert ? 0.06 : (N + 2) * STEP, vert ? (N + 2) * STEP : 0.06), roadLine);
      m.rotation.x = -Math.PI / 2; m.position.set(vert ? p - RD / 2 : 0, 0.01, vert ? 0 : p - RD / 2); scene.add(m);
    }
  }
  const box = new THREE.BoxGeometry(1, 1, 1);
  const parks = opts.parks || [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    const cx = -half + RD / 2 + c * STEP + BL / 2, cz = -half + RD / 2 + r * STEP + BL / 2;
    const isPark = parks.some(([pc, pr]) => pc === c && pr === r) || rnd(r * N + c + 900) < 0.06;
    const lot = new THREE.Mesh(new THREE.PlaneGeometry(BL, BL), isPark ? parkMat : lotMat);
    lot.rotation.x = -Math.PI / 2; lot.position.set(cx, 0.005, cz); scene.add(lot);
    if (isPark) continue;
    // 2x2 buildings per block, random heights (taller towards the centre)
    for (let q = 0; q < 4; q++) {
      const k = rnd(r * 97 + c * 13 + q * 7);
      if (k < 0.12) continue;
      const centre = 1 - Math.min(1, Math.hypot(cx, cz) / (half * 1.1));
      const h = Math.max(1, Math.round(1 + k * 2.6 + centre * 1.6));
      const fw = BL / 2 - 0.25 - rnd(q + r * 3 + c) * 0.25, fd = BL / 2 - 0.25 - rnd(q * 5 + r + c * 3) * 0.25;
      const ox = (q % 2 ? 1 : -1) * BL / 4, oz = (q < 2 ? -1 : 1) * BL / 4;
      const v = Math.floor(rnd(q * 11 + r * 7 + c * 5) * 3);
      const m = new THREE.Mesh(box, [sideMat(v, h, 0.78), sideMat(v, h, 0.78), topMat, botMat, sideMat(v, h, 1.0), sideMat(v, h, 1.0)]);
      m.scale.set(fw, h * (opts.hScale || 0.6), fd); m.position.set(cx + ox, (h * (opts.hScale || 0.6)) / 2, cz + oz);
      m.userData = { x: cx + ox, z: cz + oz, h: h * (opts.hScale || 0.6), s: 1 };
      scene.add(m); buildings.push(m);
    }
  }

  // ---- glow helpers -----------------------------------------------------------------------------
  const add = (o) => { scene.add(o); return o; };
  const glowMat = (color, op = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: op,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const gradTex = canvasTex(4, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.7, "rgba(255,255,255,0.45)");
    gr.addColorStop(1, "rgba(255,255,255,1)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });

  /** Flat neon ring on the ground (+ soft halo). set({ op, r }) */
  const ring = (x, z, color, r = 1) => {
    const g = new THREE.Group(); g.position.set(x, 0.06, z); g.rotation.x = -Math.PI / 2;
    const core = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 64), glowMat(color));
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.62, 1.22, 64), glowMat(color, 0.28));
    const fill = new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), glowMat(color, 0.12));
    g.add(core, halo, fill); add(g);
    const api = { g, set: ({ op = 1, r: rr = r, x: xx, z: zz } = {}) => {
      g.visible = op > 0.01; g.scale.set(rr, rr, rr);
      if (xx != null) g.position.x = xx; if (zz != null) g.position.z = zz;
      core.material.opacity = op; halo.material.opacity = 0.28 * op; fill.material.opacity = 0.12 * op; } };
    api.set({ op: 0 }); return api;
  };
  /** Vertical light beam. set({ op, h }) */
  const beam = (x, z, color, rad = 0.35) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 1, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color), map: gradTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    add(m);
    const api = { m, set: ({ op = 1, h = 9, x: xx = x, z: zz = z } = {}) => {
      m.visible = op > 0.01; m.material.opacity = op; m.scale.set(1, h, 1); m.position.set(xx, h / 2, zz); } };
    api.set({ op: 0 }); return api;
  };
  /** Glowing ribbon along a polyline [[x,z],…] on the ground. set({ f (0..1 drawn), op }) */
  const route = (pts, color, w = 0.32) => {
    const P = pts.map(([x, z]) => new THREE.Vector3(x, 0.08, z));
    const lens = [0]; for (let i = 1; i < P.length; i++) lens.push(lens[i - 1] + P[i].distanceTo(P[i - 1]));
    const L = lens[lens.length - 1];
    const ribbon = (width, mat) => {
      const pos = [], idx = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
        const d = new THREE.Vector3().subVectors(b, a).normalize(); const n = new THREE.Vector3(-d.z, 0, d.x).multiplyScalar(width / 2);
        pos.push(P[i].x + n.x, P[i].y, P[i].z + n.z, P[i].x - n.x, P[i].y, P[i].z - n.z);
        if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
      const m = new THREE.Mesh(geo, mat); add(m); return m;
    };
    const core = ribbon(w, glowMat(color)), halo = ribbon(w * 3, glowMat(color, 0.22));
    const at = (f) => {         // point at fraction f of the length
      const d = Math.max(0, Math.min(1, f)) * L; let i = 1; while (i < lens.length - 1 && lens[i] < d) i++;
      const k = (d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1); return new THREE.Vector3().lerpVectors(P[i - 1], P[i], k);
    };
    const ribs = [[core, w], [halo, w * 3]].map(([m, width]) => ({ m, width, base: m.geometry.attributes.position.array.slice() }));
    const api = { L, at, set: ({ f = 1, op = 1 } = {}) => {
      const d = Math.max(0, Math.min(1, f)) * L; let seg = 0; while (seg < lens.length - 2 && lens[seg + 1] <= d) seg++;
      const cnt = d <= 0 ? 0 : (seg + 1) * 6;
      const end = at(f), dir = new THREE.Vector3().subVectors(P[seg + 1], P[seg]).normalize();
      ribs.forEach(({ m, width, base }) => {
        const pos = m.geometry.attributes.position; pos.array.set(base);
        const n = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(width / 2), k = (seg + 1) * 2;
        pos.setXYZ(k, end.x + n.x, end.y, end.z + n.z); pos.setXYZ(k + 1, end.x - n.x, end.y, end.z - n.z); pos.needsUpdate = true;
        m.geometry.setDrawRange(0, cnt); m.visible = op > 0.01 && cnt > 0;
      });
      core.material.opacity = op; halo.material.opacity = 0.22 * op;
    } };
    api.set({ f: 0, op: 0 }); return api;
  };
  /** Glowing rectangular ground cell (x0,z0)-(x1,z1). set({ op, fill }) */
  const cell = (x0, z0, x1, z1, color) => {
    const g = new THREE.Group(); add(g);
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), glowMat(color, 0));
    fill.rotation.x = -Math.PI / 2; fill.position.set((x0 + x1) / 2, 0.03, (z0 + z1) / 2); g.add(fill);
    const edges = [];
    const e = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), glowMat(color)); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); g.add(m); edges.push(m); };
    const t = 0.1;
    e(x1 - x0, t, (x0 + x1) / 2, z0); e(x1 - x0, t, (x0 + x1) / 2, z1); e(t, z1 - z0, x0, (z0 + z1) / 2); e(t, z1 - z0, x1, (z0 + z1) / 2);
    const api = { set: ({ op = 1, fill: f = 0, w = 1 } = {}) => {
      g.visible = op > 0.01 || f > 0.01; fill.material.opacity = f;
      edges.forEach((m, i) => { m.material.opacity = op; m.scale.set(i < 2 ? 1 : w, i < 2 ? w : 1, 1); });
    } };
    api.set({ op: 0 }); return api;
  };
  /** Glowing dot (sphere) e.g. a GPS ping. set({ op, x, y, z, s }) */
  const dot = (color, r = 0.22) => {
    const m = add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), glowMat(color)));
    const h = new THREE.Mesh(new THREE.SphereGeometry(r * 2.2, 16, 12), glowMat(color, 0.25)); m.add(h);
    const api = { m, set: ({ op = 1, x = 0, y = 0.4, z = 0, s = 1 } = {}) => {
      m.visible = op > 0.01; m.position.set(x, y, z); m.scale.setScalar(s); m.material.opacity = op; h.material.opacity = 0.25 * op; } };
    api.set({ op: 0 }); return api;
  };

  /** Raise every building from the ground (k 0..1, staggered by distance from (cx,cz)). */
  const rise = (k, cx = 0, cz = 0) => buildings.forEach((b) => {
    const d = Math.hypot(b.userData.x - cx, b.userData.z - cz) / (half * 1.4);
    const kk = Math.max(0.001, Math.min(1, (k - d * 0.5) / 0.5));
    b.scale.y = b.userData.h * kk; b.position.y = (b.userData.h * kk) / 2;
  });

  const v = new THREE.Vector3();
  const cam = (pos, look, fov) => {
    camera.position.set(pos[0], pos[1], pos[2]); camera.lookAt(look[0], look[1], look[2]);
    if (fov && camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld();
  };
  /** Screen position (px) of a world point. */
  const project = (x, y, z) => { v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, front: v.z < 1 }; };
  /** Place a DOM element (absolute, translate(-50%,-50%) anchor) at a world point. */
  const pin = (el, x, y, z, dy = 0) => { const p = project(x, y, z); el.style.left = p.x + "px"; el.style.top = p.y + dy + "px"; return p; };
  /** Centre of block (c, r). */
  const blockAt = (c, r) => [-half + RD / 2 + c * STEP + BL / 2, -half + RD / 2 + r * STEP + BL / 2];
  /** Road intersection (i, j) – corners between blocks. */
  const cross = (i, j) => [-half + i * STEP, -half + j * STEP];

  return { renderer, scene, camera, cam, render: () => renderer.render(scene, camera), project, pin, ring, beam, route, cell, dot,
    rise, blockAt, cross, STEP, BL, RD, half, N };
};

/** Smooth camera path helper: keys [[t, [px,py,pz], [lx,ly,lz]], …] → {pos, look} at time t (eased between keys). */
window.CamPath = (keys) => (t) => {
  if (t <= keys[0][0]) return { pos: keys[0][1], look: keys[0][2] };
  for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) {
    const [a, pa, la] = keys[i - 1], [b, pb, lb] = keys[i];
    let k = (t - a) / (b - a); k = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    return { pos: pa.map((v, j) => v + (pb[j] - v) * k), look: la.map((v, j) => v + (lb[j] - v) * k) };
  }
  const l = keys[keys.length - 1]; return { pos: l[1], look: l[2] };
};

/** Background city for 2D scenes: slow aerial drift. bg = City3D.bg(canvas, seed); call bg(t) each frame. */
City3D.bg = (canvas, seed = 1, o = {}) => {
  const C = City3D(canvas, { seed, n: 9 });
  const a0 = o.angle || 0.3, R = o.r || 34, Y = o.y || 30;
  return (t) => {
    const a = a0 + t * 0.018;
    C.cam([Math.sin(a) * R, Y, Math.cos(a) * R], [0, 0, 0]);
    C.render();
  };
};
