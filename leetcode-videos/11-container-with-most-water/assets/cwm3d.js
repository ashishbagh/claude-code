/* 3D walls + water for LeetCode 11 Container With Most Water (1080x1920 reel).
   Cw(canvas).draw(state), all from time:
     appear  0..1           walls rise
     l, r    floats          pointer positions (glide with Cw.track)
     waterK  0..1           water between round(l) and round(r) fills to the shorter wall
     best    [l, r] | null  gold outline around the best container, bestK 0..1
     win     0..1           final glow on the best container
     orbit   radians                                                                    */
(function () {
  const H = [1, 8, 6, 2, 5, 4, 8, 3, 7], GAP = 0.86, UNIT = 0.4;
  function Cw(canvas) {
    const LC = window.LC;
    const ctx = LC.three(canvas, { fov: 34, portraitFov: 50, portraitShiftY: 445 });
    const { scene, camera } = ctx;
    const xOf = (i) => (i - 4) * GAP;
    const C = { wall: LC.color("#3d5396"), l: LC.color("#38bdf8"), r: LC.color("#f472b6"), gold: LC.color("#facc15") };
    const ground = new THREE.Mesh(new THREE.BoxGeometry(9 * GAP + 0.8, 0.1, 2.4), new THREE.MeshStandardMaterial({ color: 0x151b33, roughness: 0.85 }));
    ground.position.set(0, -0.05, 0.3); scene.add(ground);
    function label(text, fg, w, font = "800 130px Inter") {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({
        map: LC.textTexture(text, { bg: "rgba(0,0,0,0)", fg, font, size: 256 }), transparent: true, depthWrite: false }));
      m.material.depthTest = false; m.renderOrder = 10; scene.add(m); return m;
    }
    const walls = H.map((h, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: C.wall, roughness: 0.5 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.46, h * UNIT, 0.9), mat); scene.add(m);
      const top = label(String(h), "#ebf0ff", 0.8), idx = label(String(i), "#8c98be", 0.7, "700 110px Inter");
      return { m, mat, h, top, idx };
    });
    const water = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.8), new THREE.MeshStandardMaterial({
      color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35, transparent: true, opacity: 0.5, roughness: 0.2, depthWrite: false }));
    scene.add(water);
    const bestBox = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true }));
    scene.add(bestBox);
    const ptr = (txt, col) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.38, 3), new THREE.MeshBasicMaterial({ color: col }));
      c.rotation.x = -Math.PI / 2; c.material.depthTest = false; c.renderOrder = 20; scene.add(c); return { c, lbl: label(txt, "#" + col.toString(16).padStart(6, "0"), 0.9, "900 120px Inter") }; };
    const PL = ptr("L", 0x38bdf8), PR = ptr("R", 0xf472b6);

    function draw(st) {
      const appear = st.appear ?? 1, a = st.orbit ?? 0;
      camera.position.set(Math.sin(a) * 17, 3.6, Math.cos(a) * 17);
      camera.lookAt(0, 1.7, 0);
      ground.visible = appear > 0.02;
      const li = st.l != null ? Math.round(st.l) : -1, ri = st.r != null ? Math.round(st.r) : -1;
      const wl = st.win && st.best ? st.best[0] : li, wr = st.win && st.best ? st.best[1] : ri;
      walls.forEach((w, i) => {
        const k = LC.smooth(appear * 1.6 - i * 0.07), hh = w.h * UNIT;
        w.m.visible = k > 0.01; w.m.scale.y = Math.max(0.01, k);
        w.m.position.set(xOf(i), hh * k / 2, 0);
        const col = i === li ? C.l : i === ri ? C.r : C.wall;
        w.mat.color.copy(col); w.mat.emissive = w.mat.emissive || new THREE.Color(); w.mat.emissive.copy(i === li || i === ri ? col : new THREE.Color(0));
        w.mat.emissiveIntensity = 0.3;
        w.top.visible = k > 0.6; w.top.position.set(xOf(i), hh + 0.35, 0); w.top.quaternion.copy(camera.quaternion);
        w.idx.visible = k > 0.6; w.idx.position.set(xOf(i), -0.25, 1.1); w.idx.quaternion.copy(camera.quaternion);
      });
      // water between the two walls, up to the shorter one
      const wk = st.waterK ?? 0;
      water.visible = wk > 0.01 && wl >= 0 && wr > wl;
      if (water.visible) {
        const hh = Math.min(H[wl], H[wr]) * UNIT * wk, w = xOf(wr) - xOf(wl) - 0.5;
        water.scale.set(w, Math.max(0.01, hh), 1); water.position.set((xOf(wl) + xOf(wr)) / 2, hh / 2, 0);
        water.material.color.set(st.win ? 0x22c55e : 0x38bdf8);
      }
      const bk = st.best ? (st.bestK ?? 1) : 0;
      bestBox.visible = bk > 0.01;
      if (st.best) {
        const [bl, br] = st.best, hh = Math.min(H[bl], H[br]) * UNIT, w = xOf(br) - xOf(bl) + 0.55;
        bestBox.scale.set(w, hh, 1.05); bestBox.position.set((xOf(bl) + xOf(br)) / 2, hh / 2, 0);
        bestBox.material.opacity = bk * (st.win ? 0.7 + 0.3 * Math.sin((st.t ?? 0) * 6) : 1);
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
  Cw.track = function (t, steps) {
    let v = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) v = v + (steps[i][1] - v) * window.LC.prog(t, steps[i][0], 0.5);
    return v;
  };
  Cw.vals = function (tl, sel, prev, items) {
    const box = document.querySelector(sel);
    const mk = (txt, op) => { const s = document.createElement("span"); s.textContent = txt; s.style.opacity = op; box.appendChild(s); return s; };
    const first = prev != null ? mk(prev, 1) : null;
    const spans = items.map(([txt]) => mk(txt, 0));
    if (first && items.length) tl.to(first, { opacity: 0, duration: 0.12 }, items[0][1]);
    window.LC.values(tl, spans.map((s, i) => [s, items[i][1]]));
  };
  Cw.H = H;
  window.Cw = Cw;
})();
