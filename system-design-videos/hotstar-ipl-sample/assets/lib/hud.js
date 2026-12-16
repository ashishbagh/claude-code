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
  HUD.PAL = { stands: [0x00d9ff, 0x3d7bff, 0x8b5cf6, 0xc026d3, 0xff3ea5, 0xff5470], field: 0x22ff88, pitch: 0xffaa00, flood: 0xffd23f, server: 0x22ff88, serverNew: 0x9b5cff, camera: 0x22ff88, ladder: 0x9b5cff, packager: 0xffaa00, cdn: 0x00d9ff, phones: 0xff3ea5, phone: 0xff3ea5, phoneL: 0xff3ea5, rack: 0x22ff88 };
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
    } else if (kind === "phoneL") {
      g.add(HUD.wire(new THREE.BoxGeometry(2.3, 1.2, 0.1), { face: 0.04 }));
      const cam = HUD.wire(new THREE.BoxGeometry(0.04, 0.22, 0.02), { face: 0 }); cam.position.set(-1.1, 0, 0.06); g.add(cam);
    } else if (kind === "rack") {
      g.add(HUD.wire(new THREE.BoxGeometry(0.5, 0.9, 0.5), { face: 0.06 }));
      const sl = []; for (let i = 0; i < 4; i++) { const y = -0.32 + i * 0.2; sl.push(new THREE.Vector3(-0.2, y, 0.26), new THREE.Vector3(0.2, y, 0.26)); }
      g.add(HUD.lines(sl, { opacity: 0.8 }));
    }
    if (HUD.PAL[kind] != null) HUD.tint(g, HUD.PAL[kind]);
    g.traverse((o) => { if (o.isMesh) o.material.opacity = Math.min(0.35, o.material.opacity * 2.5 + 0.06); });   // tinted fill so the colour reads
    // app-screen mockups drawn onto the phone glass (flat UI inside the hologram)
    if (kind === "phoneL") {
      const scr = HUD.screen(2.12, 1.06, 1024, 512); scr.mesh.position.z = 0.075; g.add(scr.mesh); g.userData.screen = scr;
    } else if (kind === "phone") {
      const scr = HUD.screen(1.0, 1.92, 512, 984); scr.mesh.position.z = 0.075; g.add(scr.mesh); g.userData.screen = scr;
    } else if (kind === "phones") {
      if (!HUD._mini) { HUD._mini = HUD.screen(0.26, 0.5, 128, 246); HUD.player(HUD._mini.ctx, 128, 246, { t: 0, mini: true }); HUD._mini.tex.needsUpdate = true; }
      [-0.5, 0, 0.5].forEach((x) => { const m = new THREE.Mesh(HUD._mini.mesh.geometry, HUD._mini.mesh.material.clone()); m.position.set(x, 0, 0.03); g.add(m); });
    }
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

  /** A flat screen in the hologram: plane + canvas texture you can draw into every frame. */
  HUD.screen = function (w, h, cw, ch) {
    const cv = document.createElement("canvas"); cv.width = cw; cv.height = ch;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace || tex.colorSpace;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.94, depthWrite: false }));
    return { mesh, tex, ctx: cv.getContext("2d"), W: cw, H: ch };
  };

  // --- app-screen mockup: a generic live-cricket player (no real brand) -------------------------
  const F = (w, px) => w + " " + px + 'px "HUD Sans", "Rajdhani", sans-serif';
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  function pitchScene(c, w, h, t) {
    const sky = c.createLinearGradient(0, 0, 0, h * 0.42); sky.addColorStop(0, "#0b1a3a"); sky.addColorStop(1, "#1d3b6e");
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {                       // crowd dots
      const x = ((i * 53) % 97) / 97 * w, y = h * (0.12 + ((i * 29) % 23) / 23 * 0.26);
      c.fillStyle = ["#ff3ea5", "#ffd23f", "#00d9ff", "#ffffff", "#ff5470"][i % 5]; c.globalAlpha = 0.55; c.fillRect(x, y, w / 90, w / 90);
    }
    c.globalAlpha = 1;
    const fg = c.createLinearGradient(0, h * 0.4, 0, h); fg.addColorStop(0, "#1f7a3a"); fg.addColorStop(1, "#2fae55");
    c.fillStyle = fg; c.beginPath(); c.ellipse(w / 2, h * 1.05, w * 0.9, h * 0.66, 0, Math.PI, 2 * Math.PI); c.fill();
    for (let k = 0; k < 6; k++) { c.fillStyle = k % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"; c.fillRect(0, h * (0.45 + k * 0.1), w, h * 0.05); }
    c.fillStyle = "#d9c08a"; c.beginPath(); c.moveTo(w * 0.46, h * 0.5); c.lineTo(w * 0.54, h * 0.5); c.lineTo(w * 0.6, h); c.lineTo(w * 0.4, h); c.closePath(); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = Math.max(1, w / 260);
    [[0.48, 0.52, 0.5], [0.45, 0.55, 0.88]].forEach(([a, b, y]) => { for (let s = 0; s < 3; s++) { const x = w * (a + (b - a) * (s / 2) * 0.35 + (b - a) * 0.32); c.beginPath(); c.moveTo(x, h * y); c.lineTo(x, h * (y - 0.07)); c.stroke(); } });
    // batter
    const bx = w * 0.53, by = h * 0.86;
    c.fillStyle = "#1e88ff"; c.fillRect(bx - w * 0.018, by - h * 0.2, w * 0.036, h * 0.14);
    c.fillStyle = "#f2c49b"; c.beginPath(); c.arc(bx, by - h * 0.23, w * 0.017, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e8d7b0"; c.lineWidth = w / 90; const sw = Math.sin(t * 3.9) * 0.9;
    c.beginPath(); c.moveTo(bx + w * 0.02, by - h * 0.15); c.lineTo(bx + w * 0.02 + Math.cos(1.2 + sw) * w * 0.07, by - h * 0.15 + Math.sin(1.2 + sw) * h * 0.12); c.stroke();
    // ball travelling down the pitch
    const ph = (t * 0.62) % 1; c.fillStyle = "#fff"; c.beginPath(); c.arc(w * (0.5 + ph * 0.02), h * (0.52 + ph * 0.34), w * (0.006 + ph * 0.01), 0, Math.PI * 2); c.fill();
  }
  let _off = null;
  /** st: { t, q ("1080p"|"480p"), pix (1 crisp .. 8 blocky), bars 0..4, toast 0..1, mini } */
  HUD.player = function (c, W, H, st) {
    const t = st.t || 0;
    c.clearRect(0, 0, W, H);
    c.fillStyle = "#070b14"; rr(c, 0, 0, W, H, W * 0.07); c.fill();
    const vw = W, vh = Math.round(W * 9 / 16), vy = st.mini ? H * 0.18 : H * 0.075;
    if (st.mini) {
      c.save(); c.translate(0, vy); pitchScene(c, vw, vh, t); c.restore();
      c.fillStyle = "#ff2d55"; rr(c, 6, vy + vh + 10, 44, 18, 4); c.fill();
      c.fillStyle = "#fff"; c.font = F(700, 13); c.fillText("LIVE", 13, vy + vh + 24);
      c.fillStyle = "#cfe8ff"; c.font = F(700, 16); c.fillText("MI 186/4", 8, vy + vh + 52);
      c.fillStyle = "rgba(255,255,255,0.25)"; for (let i = 0; i < 3; i++) c.fillRect(8, vy + vh + 66 + i * 14, W - 16 - i * 22, 6);
      return;
    }
    // status bar
    c.fillStyle = "#dfe8ff"; c.font = F(700, 26); c.fillText("9:41", 34, 44);
    const bars = st.bars == null ? 4 : st.bars;
    for (let i = 0; i < 4; i++) { c.fillStyle = i < bars ? "#dfe8ff" : "rgba(223,232,255,0.25)"; c.fillRect(W - 150 + i * 14, 44 - (i + 1) * 7, 9, (i + 1) * 7); }
    c.fillStyle = bars <= 1 ? "#ff5470" : "#dfe8ff"; c.font = F(700, 20); c.fillText(bars <= 1 ? "3G" : "4G", W - 92, 44);
    c.strokeStyle = "#dfe8ff"; c.lineWidth = 2; rr(c, W - 60, 28, 34, 17, 4); c.stroke(); c.fillStyle = "#5ff0b0"; c.fillRect(W - 57, 31, 22, 11);
    // video: draw small then scale up for low quality (visible blockiness)
    const pix = Math.max(1, st.pix || 1);
    if (!_off) _off = document.createElement("canvas");
    _off.width = Math.max(8, Math.round(vw / pix)); _off.height = Math.max(5, Math.round(vh / pix));
    const oc = _off.getContext("2d"); oc.save(); oc.scale(_off.width / vw, _off.height / vh); pitchScene(oc, vw, vh, t); oc.restore();
    c.imageSmoothingEnabled = pix < 1.5; c.drawImage(_off, 0, vy, vw, vh); c.imageSmoothingEnabled = true;
    // overlays on the video
    c.fillStyle = "#ff2d55"; rr(c, 18, vy + 16, 82, 32, 6); c.fill();
    c.fillStyle = "#fff"; c.font = F(700, 22); c.fillText("● LIVE", 26, vy + 40);
    const q = st.q || "1080p", hd = q === "1080p";
    c.fillStyle = "rgba(0,0,0,0.55)"; rr(c, W - 170, vy + 16, 152, 32, 6); c.fill();
    c.fillStyle = hd ? "#00d9ff" : "#ffaa00"; c.font = F(700, 22); c.fillText("AUTO · " + q, W - 160, vy + 40);
    c.fillStyle = "rgba(0,0,0,0.6)"; rr(c, 18, vy + vh - 54, 250, 38, 6); c.fill();
    c.fillStyle = "#fff"; c.font = F(700, 24); c.fillText("MI 186/4  (18.2)", 30, vy + vh - 27);
    // progress bar (live edge)
    c.fillStyle = "rgba(255,255,255,0.2)"; c.fillRect(0, vy + vh - 6, vw, 6); c.fillStyle = "#ff2d55"; c.fillRect(0, vy + vh - 6, vw, 6);
    // match info
    let y = vy + vh + 56;
    c.fillStyle = "#ffffff"; c.font = F(700, 38); c.fillText("MI vs CSK", 30, y);
    c.fillStyle = "#8fa3c7"; c.font = F(600, 24); c.fillText("T20 · Match 42 · Live", 30, y + 34);
    c.fillStyle = "#ff3ea5"; c.font = F(700, 26); c.fillText("◉ 6.5 Cr watching", 30, y + 76);
    // score card
    y += 100; c.fillStyle = "#101827"; rr(c, 24, y, W - 48, 140, 14); c.fill();
    c.fillStyle = "#fff"; c.font = F(700, 34); c.fillText("MI   186/4", 48, y + 50);
    c.fillStyle = "#8fa3c7"; c.font = F(600, 24); c.fillText("18.2 ov · CRR 10.1", 48, y + 86);
    c.fillText("CSK need 187 to win", 48, y + 122);
    // quality menu
    y += 172; c.fillStyle = "#8fa3c7"; c.font = F(700, 22); c.fillText("VIDEO QUALITY", 30, y);
    ["Auto", "1080p", "720p", "480p", "240p"].forEach((r, i) => {
      const yy = y + 14 + i * 50, sel = (r === "Auto") || r === q;
      c.fillStyle = sel ? "rgba(0,217,255,0.10)" : "#0d1422"; rr(c, 24, yy, W - 48, 44, 10); c.fill();
      c.fillStyle = r === q ? (hd ? "#00d9ff" : "#ffaa00") : sel ? "#ffffff" : "#8fa3c7"; c.font = F(700, 26);
      c.fillText(r === "Auto" ? "Auto (" + q + ")" : r, 44, yy + 31);
      c.strokeStyle = c.fillStyle; c.lineWidth = 3; c.beginPath(); c.arc(W - 60, yy + 22, 11, 0, Math.PI * 2); c.stroke();
      if (r === q) { c.beginPath(); c.arc(W - 60, yy + 22, 5, 0, Math.PI * 2); c.fill(); }
    });
    // toast: quality switched, no buffering
    const k = st.toast || 0;
    if (k > 0.01) {
      c.globalAlpha = k; c.fillStyle = "#1c2433"; rr(c, 40, vy + vh * 0.38, W - 80, 66, 33); c.fill();
      c.fillStyle = "#ffaa00"; c.font = F(700, 25); c.fillText("Weak network · switched to 480p", 66, vy + vh * 0.38 + 42); c.globalAlpha = 1;
    }
  };

  /** Landscape full-screen player, big type for a phone screen. st: { t, q, pix, bars, toast } */
  HUD.playerL = function (c, W, H, st) {
    const t = st.t || 0, q = st.q || "1080p", hd = q === "1080p", acc = hd ? "#00d9ff" : "#ffaa00";
    c.clearRect(0, 0, W, H);
    c.save(); rr(c, 0, 0, W, H, 34); c.clip();
    const pix = Math.max(1, st.pix || 1);
    if (!_off) _off = document.createElement("canvas");
    _off.width = Math.max(8, Math.round(W / pix)); _off.height = Math.max(5, Math.round(H / pix));
    const oc = _off.getContext("2d"); oc.save(); oc.scale(_off.width / W, _off.height / H); pitchScene(oc, W, H, t); oc.restore();
    c.imageSmoothingEnabled = pix < 1.5; c.drawImage(_off, 0, 0, W, H); c.imageSmoothingEnabled = true;
    const tg = c.createLinearGradient(0, 0, 0, 120); tg.addColorStop(0, "rgba(0,0,0,0.75)"); tg.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = tg; c.fillRect(0, 0, W, 120);
    // top-left: LIVE + match
    c.fillStyle = "#ff2d55"; rr(c, 28, 24, 120, 50, 10); c.fill();
    c.fillStyle = "#fff"; c.font = F(700, 34); c.fillText("● LIVE", 40, 61);
    c.font = F(700, 36); c.fillText("MI vs CSK", 166, 62);
    // top-right: signal + network
    const bars = st.bars == null ? 4 : st.bars;
    for (let i = 0; i < 4; i++) { c.fillStyle = i < bars ? "#ffffff" : "rgba(255,255,255,0.28)"; c.fillRect(W - 200 + i * 20, 66 - (i + 1) * 10, 13, (i + 1) * 10); }
    c.fillStyle = bars <= 1 ? "#ff5470" : "#ffffff"; c.font = F(700, 32); c.fillText(bars <= 1 ? "3G" : "4G", W - 106, 64);
    // quality badge under it
    c.fillStyle = "rgba(0,0,0,0.65)"; rr(c, W - 268, 88, 240, 52, 10); c.fill();
    c.strokeStyle = acc; c.lineWidth = 3; rr(c, W - 268, 88, 240, 52, 10); c.stroke();
    c.fillStyle = acc; c.font = F(700, 34); c.fillText("AUTO · " + q, W - 252, 126);
    // bottom-left: score bug
    c.fillStyle = "rgba(0,0,0,0.7)"; rr(c, 28, H - 104, 380, 64, 10); c.fill();
    c.fillStyle = "#fff"; c.font = F(700, 40); c.fillText("MI 186/4", 46, H - 58);
    c.fillStyle = "#cfd8ea"; c.font = F(600, 30); c.fillText("18.2 ov", 260, H - 60);
    // bottom-right: viewers
    c.fillStyle = "rgba(0,0,0,0.7)"; rr(c, W - 330, H - 104, 302, 64, 10); c.fill();
    c.fillStyle = "#ff3ea5"; c.font = F(700, 34); c.fillText("◉ 6.5 Cr live", W - 312, H - 60);
    // live edge bar
    c.fillStyle = "#ff2d55"; c.fillRect(0, H - 14, W, 14);
    // toast: switched, no buffering
    const k = st.toast || 0;
    if (k > 0.01) {
      c.globalAlpha = k; c.fillStyle = "rgba(16,22,34,0.92)"; rr(c, W / 2 - 330, H / 2 - 48, 660, 96, 48); c.fill();
      c.strokeStyle = "#ffaa00"; c.lineWidth = 3; rr(c, W / 2 - 330, H / 2 - 48, 660, 96, 48); c.stroke();
      c.fillStyle = "#ffaa00"; c.font = F(700, 38); c.textAlign = "center"; c.fillText("Weak network → 480p", W / 2, H / 2 + 13); c.textAlign = "left"; c.globalAlpha = 1;
    }
    c.restore();
  };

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
