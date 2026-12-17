/* 3D walls + per-column water for LeetCode 42 Trapping Rain Water (1080x1920 reel).
   Tw(canvas).draw(state):
     appear 0..1            walls rise
     l, r   floats | null   pointers (glide with Tw.track)
     lmax   number | null   dashed level line at left-max height over the left part
     fill   [k0..k5]        0..1 how far each column's water has filled
     win    0..1            final pulse                                                      */
(function () {
  const H = [4, 2, 0, 3, 2, 5], W = [0, 2, 4, 1, 2, 0], GAP = 1.25, UNIT = 0.55;
  function Tw(canvas) {
    const LC = window.LC;
    const ctx = LC.three(canvas, { fov: 34, portraitFov: 50, portraitShiftY: 445 });
    const { scene, camera } = ctx;
    const xOf = (i) => (i - 2.5) * GAP;
    const C = { wall: LC.color("#3d5396"), l: LC.color("#38bdf8"), r: LC.color("#f472b6") };
    const ground = new THREE.Mesh(new THREE.BoxGeometry(6 * GAP + 0.8, 0.1, 2.4), new THREE.MeshStandardMaterial({ color: 0x151b33, roughness: 0.85 }));
    ground.position.set(0, -0.05, 0.3); scene.add(ground);
    function label(text, fg, w, font = "800 130px Inter") {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({
        map: LC.textTexture(text, { bg: "rgba(0,0,0,0)", fg, font, size: 256 }), transparent: true, depthWrite: false }));
      m.material.depthTest = false; m.renderOrder = 10; scene.add(m); return m;
    }
    const walls = H.map((h, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: C.wall, roughness: 0.5, emissive: new THREE.Color(0) });
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.0, Math.max(0.04, h * UNIT), 1.0), mat); scene.add(m);
      const top = label(String(h), "#ebf0ff", 0.9), idx = label(String(i), "#8c98be", 0.8, "700 110px Inter");
      const wmat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.4, transparent: true, opacity: 0.6, depthWrite: false });
      const water = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1, 0.98), wmat); scene.add(water);
      const wl = label("+" + W[i], "#7dd3fc", 0.9, "900 130px Inter");
      return { m, mat, h, top, idx, water, wmat, wl };
    });
    const lvl = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 1.1), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 }));
    scene.add(lvl);
    const lvlL = label("leftMax", "#38bdf8", 1.6, "800 100px Inter");
    const ptr = (txt, col) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 3), new THREE.MeshBasicMaterial({ color: col }));
      c.rotation.x = -Math.PI / 2; c.material.depthTest = false; c.renderOrder = 20; scene.add(c); return { c, lbl: label(txt, "#" + col.toString(16).padStart(6, "0"), 0.9, "900 120px Inter") }; };
    const PL = ptr("L", 0x38bdf8), PR = ptr("R", 0xf472b6);

    function draw(st) {
      const appear = st.appear ?? 1, a = st.orbit ?? 0, t = st.t ?? 0;
      camera.position.set(Math.sin(a) * 16.5, 4.0, Math.cos(a) * 16.5);
      camera.lookAt(0, 1.4, 0);
      ground.visible = appear > 0.02;
      const li = st.l != null ? Math.round(st.l) : -1, ri = st.r != null ? Math.round(st.r) : -1;
      walls.forEach((w, i) => {
        const k = LC.smooth(appear * 1.6 - i * 0.1), hh = Math.max(0.04, w.h * UNIT);
        w.m.visible = k > 0.01; w.m.scale.y = Math.max(0.01, k); w.m.position.set(xOf(i), hh * k / 2, 0);
        const col = i === li ? C.l : i === ri ? C.r : C.wall;
        w.mat.color.copy(col); w.mat.emissive.copy(i === li || i === ri ? col : new THREE.Color(0)); w.mat.emissiveIntensity = 0.3;
        w.top.visible = k > 0.6; w.top.position.set(xOf(i), hh + 0.4, 0); w.top.quaternion.copy(camera.quaternion);
        w.idx.visible = k > 0.6; w.idx.position.set(xOf(i), -0.3, 1.2); w.idx.quaternion.copy(camera.quaternion);
        const f = (st.fill && st.fill[i]) || 0, wh = W[i] * UNIT * f;
        w.water.visible = f > 0.01 && W[i] > 0;
        if (w.water.visible) {
          w.water.scale.y = Math.max(0.01, wh); w.water.position.set(xOf(i), w.h * UNIT + wh / 2, 0);
          w.wmat.color.set(st.win ? 0x22c55e : 0x38bdf8); w.wmat.emissive.set(st.win ? 0x16a34a : 0x0ea5e9);
          w.wmat.opacity = 0.55 + (st.win ? 0.2 * Math.sin(t * 5) : 0);
        }
        w.wl.visible = f > 0.95 && W[i] > 0 && !st.win;
        w.wl.position.set(xOf(i), (w.h + W[i]) * UNIT + 0.45, 0); w.wl.quaternion.copy(camera.quaternion);
      });
      const lm = st.lmax;
      lvl.visible = lm != null && li >= 0; lvlL.visible = false;
      if (lvl.visible) {
        const x0 = xOf(0) - 0.5, x1 = xOf(Math.min(5, li)) + 0.5;
        lvl.scale.x = x1 - x0; lvl.position.set((x0 + x1) / 2, lm * UNIT, 0.15);
        lvlL.position.set(x0 + 1.2, lm * UNIT + 0.3, 0.6); lvlL.quaternion.copy(camera.quaternion);
      }
      [[PL, st.l], [PR, st.r]].forEach(([p, v]) => {
        p.c.visible = p.lbl.visible = v != null && appear > 0.5;
        if (v == null) return;
        p.c.position.set(xOf(v), 0.3, 1.95); p.lbl.position.set(xOf(v) + 0.42, 0.42, 1.95); p.lbl.quaternion.copy(camera.quaternion);
      });
      ctx.render();
    }
    return { draw };
  }
  Tw.track = function (t, steps) {
    let v = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) v = v + (steps[i][1] - v) * window.LC.prog(t, steps[i][0], 0.5);
    return v;
  };
  Tw.vals = function (tl, sel, prev, items) {
    const box = document.querySelector(sel);
    const mk = (txt, op) => { const s = document.createElement("span"); s.textContent = txt; s.style.opacity = op; box.appendChild(s); return s; };
    const first = prev != null ? mk(prev, 1) : null;
    const spans = items.map(([txt]) => mk(txt, 0));
    if (first && items.length) tl.to(first, { opacity: 0, duration: 0.12 }, items[0][1]);
    window.LC.values(tl, spans.map((s, i) => [s, items[i][1]]));
  };
  window.Tw = Tw;
})();
