/* HUD – "hologram HUD" toolkit (needs THREE + LC). Everything is a pure function of time.
   const S = HUD.stage(canvas, { cam:[x,y,z], look:[x,y,z], fov, centerY })   // centerY: screen px of `look`
   HUD.wire(geo, opts) / HUD.platform(r) / HUD.stadium() / HUD.node(kind) / HUD.reveal(group, k, y0, y1)
   HUD.px(S, vec3) -> {x, y} in frame px   ·   HUD.scramble(text, p, t) -> partly-resolved glyph string
   HUD.lock(el, cx, cy, w, h, k)           ·   HUD.text(el, str)                                            */
(function () {
  const HUD = {};
  const CY = 0x5fe3ff, AMB = 0xf3b860;
  HUD.CY = CY; HUD.AMB = AMB;
  /** One colour per component type, used for the 3D part, its card, the lock box and the chunks it emits. */
  HUD.PAL = { stands: [0x00d9ff, 0x3d7bff, 0x8b5cf6, 0xc026d3, 0xff3ea5, 0xff5470], field: 0x22ff88, pitch: 0xffaa00, flood: 0xffd23f, server: 0x22ff88, serverNew: 0x9b5cff, camera: 0x22ff88, ladder: 0x9b5cff, packager: 0xffaa00, cdn: 0x00d9ff, phones: 0xff3ea5, phone: 0xff3ea5, rack: 0x22ff88 };
  HUD.css = (hex) => "#" + hex.toString(16).padStart(6, "0");

  HUD.stage = function (canvas, { cam = [0, 2.2, 9], look = [0, 0.6, 0], fov = 32, centerY = 960 } = {}) {
    const W = window.LC_W || 1080, H = window.LC_H || 1920;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
    renderer.localClippingEnabled = true;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200);
    camera.setViewOffset(W, H, 0, H / 2 - centerY, W, H);
    const S = { renderer, scene, camera, W, H, look: new THREE.Vector3(...look) };
    S.setCam = (p, l) => { camera.position.set(p[0], p[1], p[2]); S.look.set(l[0], l[1], l[2]); camera.lookAt(S.look); camera.updateMatrixWorld(); };
    S.setCam(cam, look);
    S.render = () => renderer.render(scene, camera);
    return S;
  };

  /** Wireframe of a geometry: bright edges + a very faint glass face. */
  HUD.wire = function (geo, { color = CY, opacity = 1, face = 0.05, angle = 20 } = {}) {
    const g = new THREE.Group();
    const lm = new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, angle), lm));
    if (face > 0) {
      const fm = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: face, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
      g.add(new THREE.Mesh(geo, fm));
    }
    return g;
  };
  HUD.loop = function (pts, { color = CY, opacity = 0.9 } = {}) {
    return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  };
  HUD.lines = function (pts, { color = CY, opacity = 0.9 } = {}) {
    return new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts),
      new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  };
  const ell = (rx, rz, y, n = 96) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * rx, y, Math.sin(a) * rz); });

  /** Projector platform: concentric rings + tick ring on the floor. */
  HUD.platform = function (r = 3) {
    const g = new THREE.Group();
    [1, 0.82, 0.55].forEach((k, i) => g.add(HUD.loop(ell(r * k, r * k, 0, 128), { opacity: [0.55, 0.3, 0.22][i] })));
    const ticks = [];
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2, l = i % 10 === 0 ? 0.22 : 0.1;
      ticks.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r), new THREE.Vector3(Math.cos(a) * (r + l), 0, Math.sin(a) * (r + l)));
    }
    g.add(HUD.lines(ticks, { opacity: 0.5 }));
    return g;
  };

  /** Cricket stadium hologram: tiered elliptical stands, field, pitch and floodlight towers. */
  HUD.stadium = function () {
    const g = new THREE.Group();
    for (let i = 0; i < 6; i++) g.add(HUD.loop(ell(2.0 + 0.26 * i, 1.45 + 0.22 * i, 0.06 + 0.2 * i), { opacity: 0.9 - i * 0.08, color: HUD.PAL.stands[i] }));
    const rad = [];
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      rad.push(new THREE.Vector3(Math.cos(a) * 2.0, 0.06, Math.sin(a) * 1.45), new THREE.Vector3(Math.cos(a) * 3.3, 1.06, Math.sin(a) * 2.55));
    }
    g.add(HUD.lines(rad, { opacity: 0.4, color: 0x3d7bff }));
    g.add(HUD.loop(ell(1.75, 1.25, 0.02), { opacity: 0.7, color: HUD.PAL.field }));
    g.add(HUD.loop(ell(0.6, 0.45, 0.02, 64), { opacity: 0.5, color: HUD.PAL.field }));
    const pitch = HUD.wire(new THREE.BoxGeometry(0.22, 0.02, 0.8), { face: 0.35, color: HUD.PAL.pitch }); pitch.position.y = 0.03; g.add(pitch);
    [[2.9, 2.2], [-2.9, 2.2], [2.9, -2.2], [-2.9, -2.2]].forEach(([x, z]) => {
      const t = HUD.wire(new THREE.BoxGeometry(0.06, 1.4, 0.06), { face: 0, color: 0x3d7bff }); t.position.set(x, 0.7, z); g.add(t);
      const h = HUD.wire(new THREE.BoxGeometry(0.42, 0.22, 0.08), { face: 0.45, color: HUD.PAL.flood }); h.position.set(x, 1.45, z); h.lookAt(0, 1.45, 0); g.add(h);
    });
    return g;
  };

  /** Pipeline parts. kind: camera | ladder | packager | cdn | phones | phone | rack */
  HUD.node = function (kind) {
    const g = new THREE.Group();
    if (kind === "camera") {
      g.add(HUD.wire(new THREE.BoxGeometry(1.0, 0.6, 0.6)));
      const lens = HUD.wire(new THREE.CylinderGeometry(0.22, 0.26, 0.4, 16), { face: 0.1 }); lens.rotation.z = Math.PI / 2; lens.position.x = 0.68; g.add(lens);
      const leg = HUD.wire(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), { face: 0 }); leg.position.y = -0.55; g.add(leg);
    } else if (kind === "ladder") {
      [1.3, 1.05, 0.8, 0.55].forEach((w, i) => { const s = HUD.wire(new THREE.BoxGeometry(w, 0.13, 0.5), { face: 0.12 }); s.position.y = 0.3 - i * 0.2; g.add(s); });
    } else if (kind === "packager") {
      for (let i = 0; i < 4; i++) { const c = HUD.wire(new THREE.BoxGeometry(0.28, 0.28, 0.28), { face: 0.15 }); c.position.x = -0.48 + i * 0.32; g.add(c); }
    } else if (kind === "cdn") {
      g.add(HUD.wire(new THREE.IcosahedronGeometry(0.5, 1), { face: 0.04, angle: 1 }));
    } else if (kind === "phones") {
      [-0.5, 0, 0.5].forEach((x) => { const p = HUD.wire(new THREE.BoxGeometry(0.3, 0.56, 0.05), { face: 0.1 }); p.position.x = x; g.add(p); });
    } else if (kind === "phone") {
      g.add(HUD.wire(new THREE.BoxGeometry(1.2, 2.3, 0.12), { face: 0.04 }));
      const scr = HUD.wire(new THREE.PlaneGeometry(1.02, 1.95), { face: 0.06 }); scr.position.z = 0.07; g.add(scr);
      const notch = HUD.wire(new THREE.BoxGeometry(0.3, 0.05, 0.02), { face: 0 }); notch.position.set(0, 1.06, 0.07); g.add(notch);
    } else if (kind === "rack") {
      g.add(HUD.wire(new THREE.BoxGeometry(0.5, 0.9, 0.5), { face: 0.06 }));
      const sl = []; for (let i = 0; i < 4; i++) { const y = -0.32 + i * 0.2; sl.push(new THREE.Vector3(-0.2, y, 0.26), new THREE.Vector3(0.2, y, 0.26)); }
      g.add(HUD.lines(sl, { opacity: 0.8 }));
    }
    if (HUD.PAL[kind] != null) HUD.tint(g, HUD.PAL[kind]);
    g.traverse((o) => { if (o.isMesh) o.material.opacity = Math.min(0.35, o.material.opacity * 2.5 + 0.06); });   // tinted fill so the colour reads
    return g;
  };

  /** Scan reveal: show the part of `group` below a rising horizontal plane (k 0..1 from y0 to y1). */
  HUD.reveal = function (group, k, y0, y1) {
    if (!group.userData.plane) {
      const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
      group.traverse((o) => { if (o.material) o.material.clippingPlanes = [plane]; });
      group.userData.plane = plane;
    }
    group.updateMatrixWorld();
    const y = y0 + (y1 - y0) * k;
    group.userData.plane.constant = y;   // plane: -y + c >= 0  ->  visible where world y <= c
    group.visible = k > 0.001;
  };
  HUD.alpha = function (group, a) {
    group.traverse((o) => { if (o.material) { if (o.material.userData.base == null) o.material.userData.base = o.material.opacity; o.material.opacity = o.material.userData.base * a; } });
    group.visible = a > 0.01;
  };
  HUD.tint = function (group, hex) { group.traverse((o) => { if (o.material) o.material.color.setHex(hex); }); };

  HUD.px = function (S, v) {
    const p = (v.isVector3 ? v.clone() : new THREE.Vector3(...v)).project(S.camera);
    return { x: (p.x + 1) / 2 * S.W, y: (1 - p.y) / 2 * S.H };
  };

  const GLY = "#%&@$*+=<>/\\|01789ABXZ";
  HUD.scramble = function (text, p, t) {
    let out = "";
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === " " || c === "." || c === ",") { out += c; continue; }
      const resolveAt = (i + 1) / (text.length + 1);
      out += p >= resolveAt ? c : GLY[(Math.floor(t * 24) * 7 + i * 13) % GLY.length];
    }
    return out;
  };
  HUD.text = function (el, s) { if (el && el.textContent !== s) el.textContent = s; };

  /** Lock box: corners close in from 1.9x to 1x around (cx, cy), w x h. */
  HUD.lock = function (el, cx, cy, w, h, k) {
    const s = 1 + 0.9 * (1 - LC.smooth(k));
    el.style.left = (cx - (w * s) / 2) + "px"; el.style.top = (cy - (h * s) / 2) + "px";
    el.style.width = w * s + "px"; el.style.height = h * s + "px";
    el.style.opacity = LC.clamp(k * 2.5);
    el.classList.toggle("below", cy < 620);   // near the title: tag goes under the box
  };
  window.HUD = HUD;
})();
