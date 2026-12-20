/* 3D bracket tiles + stack for LeetCode 20 Valid Parentheses (1080x1920 reel).
   Vp(canvas, s).draw(state):
     appear 0..1             tiles rise
     cur    float | null      cursor over the string
     events [[sec, "push"|"pop"|"fail", i]]   i = index in s; pop/fail use the current stack top
     done   0..1             final glow (green when stack empty, red on fail)                    */
(function () {
  const COL = { "(": "#fb923c", ")": "#fb923c", "[": "#22d3ee", "]": "#22d3ee", "{": "#a78bfa", "}": "#a78bfa" };
  const FLY = 0.6;
  function Vp(canvas, s) {
    const LC = window.LC;
    const ctx = LC.three(canvas, { fov: 34, portraitFov: 50, portraitShiftY: 400 });
    const { scene, camera } = ctx;
    const n = s.length, GAP = 1.05;
    const xOf = (i) => -3.6 + i * GAP, ROWY = 3.35;
    const SX = 3.3, slotY = (k) => 0.5 + k * 0.95;
    const ground = new THREE.Mesh(new THREE.BoxGeometry(10, 0.1, 2.4), new THREE.MeshStandardMaterial({ color: 0x151b33, roughness: 0.85 }));
    ground.position.set(0, -0.05, 0); scene.add(ground);
    // stack container (glass tube)
    const tube = new THREE.Group();
    const tgeo = new THREE.BoxGeometry(1.2, 3.1, 1.2);
    tube.add(new THREE.LineSegments(new THREE.EdgesGeometry(tgeo), new THREE.LineBasicMaterial({ color: 0x8c98be })));
    tube.add(new THREE.Mesh(tgeo, new THREE.MeshStandardMaterial({ color: 0x8c98be, transparent: true, opacity: 0.08, depthWrite: false })));
    tube.position.set(SX, 1.55, 0); scene.add(tube);
    const label = (text, fg, w, font = "800 110px Inter") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({
        map: LC.textTexture(text, { bg: "rgba(0,0,0,0)", fg, font, size: 256 }), transparent: true, depthWrite: false }));
      m.material.depthTest = false; m.renderOrder = 10; scene.add(m); return m;
    };
    const lStack = label("stack", "#8c98be", 1.6, "800 80px Inter"); lStack.position.set(SX, -0.45, 0.9);
    const tiles = s.split("").map((ch, i) => {
      const c = LC.color(COL[ch]);
      const side = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, transparent: true });
      const face = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, transparent: true,
        map: LC.textTexture(ch, { fg: "rgba(10,10,30,0.85)", font: "900 170px 'JetBrains Mono', monospace" }) });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), [side, side, face, side, face, side]);
      scene.add(m); return { m, side, face, c, ch };
    });
    const cursor = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 3), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    cursor.rotation.x = Math.PI; cursor.material.depthTest = false; cursor.renderOrder = 20; scene.add(cursor);
    const green = LC.color("#22c55e"), red = LC.color("#ef4444");

    function draw(st) {
      const appear = st.appear ?? 1, t = st.t ?? 0, a = st.orbit ?? 0;
      camera.position.set(0.15 + Math.sin(a) * 17.5, 4.2, Math.cos(a) * 17.5);
      camera.lookAt(0.15, 1.7, 0);
      ground.visible = tube.visible = lStack.visible = appear > 0.02;
      lStack.quaternion.copy(camera.quaternion);
      // replay the events up to t
      const stack = [], pose = tiles.map((_, i) => ({ x: xOf(i), y: ROWY, op: 1, col: null, sc: 1, rot: 0 }));
      (st.events || []).forEach(([ts, kind, i]) => {
        if (t < ts) return;
        const p = LC.prog(t, ts, FLY);
        if (kind === "push") {
          const k = stack.length; stack.push(i);
          const to = { x: SX, y: slotY(k) };
          pose[i].x = xOf(i) + (to.x - xOf(i)) * p; pose[i].y = ROWY + (to.y - ROWY) * p + Math.sin(Math.PI * p) * 0.8;
        } else {
          const top = stack[stack.length - 1], k = stack.length;
          const to = { x: SX, y: slotY(k) };
          pose[i].x = xOf(i) + (to.x - xOf(i)) * p; pose[i].y = ROWY + (to.y - ROWY) * p + Math.sin(Math.PI * p) * 0.8;
          if (kind === "pop") {
            const g = LC.prog(t, ts + FLY, 0.5);
            [i, top].forEach((j) => { pose[j].col = green; pose[j].op = 1 - LC.prog(t, ts + FLY + 0.4, 0.4); pose[j].sc = 1 + 0.2 * Math.sin(Math.PI * g); });
            if (t >= ts + FLY + 0.8) stack.pop();
          } else {
            [i, top].forEach((j) => { pose[j].col = t >= ts + FLY ? red : null; pose[j].rot = t >= ts + FLY ? 0.15 * Math.sin((t - ts) * 25) * (1 - LC.prog(t, ts + FLY, 1.2)) : 0; });
          }
        }
      });
      tiles.forEach((tile, i) => {
        const k = LC.smooth(appear * 1.6 - i * 0.1), P = pose[i];
        tile.m.visible = k > 0.01 && P.op > 0.02;
        tile.m.position.set(P.x, P.y - (1 - k) * 1.2, 0); tile.m.scale.setScalar((0.6 + 0.4 * k) * P.sc);
        tile.m.rotation.z = P.rot;
        const col = P.col ? LC.mix(tile.c, P.col, 0.85) : tile.c;
        tile.side.color.copy(col); tile.face.color.copy(LC.mix(col, LC.color("#ffffff"), 0.25));
        tile.side.opacity = tile.face.opacity = P.op;
      });
      const d = st.done || 0;
      tube.children[1].material.color.copy(d > 0 ? LC.mix(LC.color("#8c98be"), st.fail ? red : green, d) : LC.color("#8c98be"));
      tube.children[1].material.opacity = 0.08 + 0.25 * d;
      cursor.visible = st.cur != null && appear > 0.5;
      if (cursor.visible) cursor.position.set(-3.6 + st.cur * GAP, ROWY + 0.7, 0);
      ctx.render();
    }
    return { draw };
  }
  Vp.track = function (t, steps) {
    let v = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) v = v + (steps[i][1] - v) * window.LC.prog(t, steps[i][0], 0.4);
    return v;
  };
  window.Vp = Vp;
})();
