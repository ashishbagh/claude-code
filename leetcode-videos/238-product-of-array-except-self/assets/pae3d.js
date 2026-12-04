/* 3D rows for LeetCode 238 Product of Array Except Self (1080x1920 reel).
   Pae(canvas).draw(state):
     appear 0..1     rows rise
     cur    float|null   pointer over nums (glides)
     side   "left" | "right" | "both" | null   glow strip under nums left of cur / right of cur
     ans    [[text, stage]] per index (stage 0 pending ?, 1 prefix (blue), 2 final (green)); pop via popAt[i]
     win    0..1     final pop
     orbit  radians                                                                         */
(function () {
  const NUMS = [1, 2, 3, 4], GAP = 1.7;
  function Pae(canvas) {
    const LC = window.LC;
    const ctx = LC.three(canvas, { fov: 34, portraitFov: 52, portraitShiftY: 430 });
    const { scene, camera } = ctx;
    const xOf = (i) => (i - 1.5) * GAP;
    const C = { num: LC.color("#3d5396"), pend: LC.color("#39425e"), pre: LC.color("#38bdf8"), fin: LC.color("#22c55e"),
      gold: LC.color("#facc15") };
    const ground = new THREE.Mesh(new THREE.BoxGeometry(4 * GAP + 1.2, 0.1, 4.6), new THREE.MeshStandardMaterial({ color: 0x151b33, roughness: 0.85 }));
    ground.position.set(0, -0.05, 1.0); scene.add(ground);
    const texCache = {};
    const tex = (t) => (texCache[t] = texCache[t] || LC.textTexture(t, { font: t.length > 1 ? "800 120px Inter" : "800 150px Inter" }));
    function label(text, fg, w, font = "800 120px Inter") {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({
        map: LC.textTexture(text, { bg: "rgba(0,0,0,0)", fg, font, size: 256 }), transparent: true, depthWrite: false }));
      m.material.depthTest = false; m.renderOrder = 10; scene.add(m); return m;
    }
    const box = (z, col) => {
      const side = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55 });
      const face = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 1.15), [side, side, face, side, face, side]);
      m.position.z = z; scene.add(m); return { m, side, face };
    };
    const nums = NUMS.map((v) => { const b = box(0, C.num); b.face.map = tex(String(v)); b.face.needsUpdate = true; return b; });
    const ans = NUMS.map(() => { const b = box(2.4, C.pend); b.face.map = tex("?"); b.face.needsUpdate = true; return b; });
    const idx = NUMS.map((_, i) => label(String(i), "#8c98be", 0.9));
    const lNums = label("nums", "#8c98be", 1.6, "700 90px Inter"), lAns = label("ans", "#facc15", 1.6, "700 90px Inter");
    const strip = (hex) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 1.5),
      new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 0.4, roughness: 0.4 })); scene.add(m); return m; };
    const sL = strip(0x38bdf8), sR = strip(0xf472b6);
    const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 3), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    ptr.rotation.x = Math.PI; scene.add(ptr);
    const ptrL = label("i", "#facc15", 0.9, "900 140px Inter");

    function draw(st) {
      const appear = st.appear ?? 1, a = st.orbit ?? 0, t = st.t ?? 0;
      camera.position.set(Math.sin(a) * 13.5, 9.5, Math.cos(a) * 13.5 + 1.2);
      camera.lookAt(0, 0.2, 1.2);
      ground.visible = appear > 0.02;
      NUMS.forEach((_, i) => {
        const k = LC.smooth(appear * 1.6 - i * 0.12), isCur = st.cur != null && Math.abs(st.cur - i) < 0.5;
        const n = nums[i]; n.m.visible = k > 0.01; n.m.scale.setScalar(0.6 + 0.4 * k);
        n.m.position.set(xOf(i), 0.58 + (isCur ? 0.3 : 0) - (1 - k) * 1.4, 0);
        const A = ans[i], [txt, stage] = (st.ans && st.ans[i]) || ["?", 0];
        A.m.visible = k > 0.01; if (A.face.map !== tex(txt)) A.face.map = tex(txt);
        const col = stage === 2 ? C.fin : stage === 1 ? C.pre : C.pend;
        const pop = st.popAt && st.popAt[i] != null ? Math.sin(Math.PI * LC.clamp((t - st.popAt[i]) / 0.5)) : 0;
        const win = st.win ? 0.14 * Math.sin(Math.PI * LC.clamp(st.win - i * 0.08)) : 0;
        A.side.color.copy(col); A.face.color.copy(stage === 0 ? C.pend : LC.mix(col, LC.color("#ffffff"), 0.35));
        A.m.scale.setScalar((0.6 + 0.4 * k) * (1 + 0.18 * Math.max(0, pop) + win));
        A.m.position.set(xOf(i), 0.58 + 0.35 * Math.max(0, pop) - (1 - k) * 1.4, 2.4);
        idx[i].visible = k > 0.5; idx[i].position.set(xOf(i), -0.05, 3.7); idx[i].quaternion.copy(camera.quaternion);
      });
      [lNums, lAns].forEach((l) => { l.visible = false; });
      lNums.position.set(xOf(0) - 1.6, 0.6, 0); lAns.position.set(xOf(0) - 1.6, 0.6, 2.4);
      const c = st.cur, show = c != null;
      ptr.visible = ptrL.visible = show;
      const setS = (m, l, r, on) => { m.visible = on && r >= l - 0.01; if (m.visible) { m.scale.set((r - l) * GAP + 1.25, 1, 1); m.position.set((xOf(l) + xOf(r)) / 2, 0.0, 0); } };
      if (show) {
        ptr.position.set(xOf(c), 1.75, 0); ptrL.position.set(xOf(c), 2.3, 0); ptrL.quaternion.copy(camera.quaternion);
        const ci = Math.round(c);
        setS(sL, 0, ci - 1, st.side === "left" || st.side === "both");
        setS(sR, ci + 1, 3, st.side === "right" || st.side === "both");
      } else { sL.visible = sR.visible = false; }
      ctx.render();
    }
    return { draw };
  }
  Pae.track = function (t, steps) {
    let v = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) v = v + (steps[i][1] - v) * window.LC.prog(t, steps[i][0], 0.5);
    return v;
  };
  /** value box starting on `prev`, popping through [[text, sec]] */
  Pae.vals = function (tl, sel, prev, items) {
    const box = document.querySelector(sel);
    const mk = (txt, op) => { const s = document.createElement("span"); s.textContent = txt; s.style.opacity = op; box.appendChild(s); return s; };
    const first = prev != null ? mk(prev, 1) : null;
    const spans = items.map(([txt]) => mk(txt, 0));
    if (first && items.length) tl.to(first, { opacity: 0, duration: 0.12 }, items[0][1]);
    window.LC.values(tl, spans.map((s, i) => [s, items[i][1]]));
  };
  /** ans state at time t from events [[sec, index, text, stage]] */
  Pae.ansAt = function (t, init, events) {
    const a = init.map((x) => x.slice()), pop = [null, null, null, null];
    events.forEach(([s, i, txt, stg]) => { if (t >= s) { a[i] = [txt, stg]; pop[i] = s; } });
    return { ans: a, popAt: pop };
  };
  window.Pae = Pae;
})();
