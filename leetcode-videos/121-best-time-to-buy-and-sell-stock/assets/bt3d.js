/* 3D stock chart for LeetCode 121 Best Time to Buy and Sell Stock (1080x1920 reel).
   Bt(canvas).draw(state):
     appear   0..1           bars rise
     cur      float | null   today's pointer (glides with Bt.track)
     minDay   int | null     cheapest day so far (green, BUY tag)
     profitK  0..1           gold profit column on today's bar, from min price up to today's price
     best     [buy, sell]    best trade so far (SELL tag on sell day)
     win      0..1           final glow on the best trade                                          */
(function () {
  const P = [7, 1, 5, 3, 6, 4], GAP = 1.3, UNIT = 0.45;
  function Bt(canvas) {
    const LC = window.LC;
    const ctx = LC.three(canvas, { fov: 34, portraitFov: 50, portraitShiftY: 420 });
    const { scene, camera } = ctx;
    const xOf = (i) => (i - 2.5) * GAP;
    const C = { bar: LC.color("#3d5396"), past: LC.color("#2a3358"), cur: LC.color("#38bdf8"), min: LC.color("#22c55e"),
      sell: LC.color("#facc15") };
    const ground = new THREE.Mesh(new THREE.BoxGeometry(6 * GAP + 0.8, 0.1, 2.4), new THREE.MeshStandardMaterial({ color: 0x151b33, roughness: 0.85 }));
    ground.position.set(0, -0.05, 0.3); scene.add(ground);
    const label = (text, fg, w, font = "800 120px Inter") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({
        map: LC.textTexture(text, { bg: "rgba(0,0,0,0)", fg, font, size: 256 }), transparent: true, depthWrite: false }));
      m.material.depthTest = false; m.renderOrder = 10; scene.add(m); return m;
    };
    const bars = P.map((p, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: C.bar, roughness: 0.5, emissive: new THREE.Color(0) });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, p * UNIT, 0.9), mat); scene.add(m);
      return { m, mat, p, top: label("₹" + p, "#ebf0ff", 1.0, "800 110px Inter"), day: label("D" + i, "#8c98be", 0.9, "700 100px Inter") };
    });
    // price line across the bar tops
    const lineGeo = new THREE.BufferGeometry().setFromPoints(P.map((p, i) => new THREE.Vector3(xOf(i), p * UNIT + 0.02, 0.46)));
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.9 }));
    scene.add(line);
    const profit = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1, 1.0), new THREE.MeshStandardMaterial({
      color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45, transparent: true, opacity: 0.55, depthWrite: false }));
    scene.add(profit);
    const minLine = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.05), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    scene.add(minLine);
    const buy = label("BUY", "#22c55e", 1.1, "900 110px Inter"), sell = label("SELL", "#facc15", 1.2, "900 100px Inter");
    const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    ptr.rotation.x = -Math.PI / 2; ptr.material.depthTest = false; ptr.renderOrder = 20; scene.add(ptr);

    function draw(st) {
      const appear = st.appear ?? 1, a = st.orbit ?? 0, t = st.t ?? 0;
      camera.position.set(Math.sin(a) * 19.5, 4.6, Math.cos(a) * 19.5);
      camera.lookAt(0, 1.5, 0);
      ground.visible = line.visible = appear > 0.3;
      line.material.opacity = 0.9 * LC.clamp((appear - 0.3) / 0.7);
      const ci = st.cur != null ? Math.round(st.cur) : -1, md = st.minDay, best = st.best;
      bars.forEach((b, i) => {
        const k = LC.smooth(appear * 1.6 - i * 0.1), hh = b.p * UNIT;
        b.m.visible = k > 0.01; b.m.scale.y = Math.max(0.01, k); b.m.position.set(xOf(i), hh * k / 2, 0);
        let col = ci >= 0 && i < ci ? C.past : C.bar;
        if (i === md) col = C.min;
        if (best && i === best[1] && st.win) col = C.sell;
        if (i === ci) col = C.cur;
        b.mat.color.copy(col);
        b.mat.emissive.copy(i === ci || i === md || (best && st.win && (i === best[0] || i === best[1])) ? col : new THREE.Color(0));
        b.mat.emissiveIntensity = 0.3 + (st.win && best && (i === best[0] || i === best[1]) ? 0.25 * Math.sin(t * 5) : 0);
        b.top.visible = k > 0.6; b.top.position.set(xOf(i), hh + 0.35, 0); b.top.quaternion.copy(camera.quaternion);
        b.day.visible = k > 0.6; b.day.position.set(xOf(i), -0.3, 1.2); b.day.quaternion.copy(camera.quaternion);
      });
      // min level line from the min day to today, and the gold profit column on today's bar
      const pk = st.profitK ?? 0, pc = st.win && best ? best[1] : ci, pm = st.win && best ? best[0] : md;
      minLine.visible = pm != null && pc > pm && appear > 0.5;
      if (minLine.visible) {
        const y = P[pm] * UNIT, x0 = xOf(pm), x1 = xOf(pc);
        minLine.scale.x = x1 - x0; minLine.position.set((x0 + x1) / 2, y, 0.5);
      }
      profit.visible = pk > 0.01 && pm != null && pc > pm && P[pc] > P[pm];
      if (profit.visible) {
        const y0 = P[pm] * UNIT, h = (P[pc] - P[pm]) * UNIT * pk;
        profit.scale.y = Math.max(0.01, h); profit.position.set(xOf(pc), y0 + h / 2, 0);
      }
      buy.visible = md != null && appear > 0.5; if (buy.visible) { buy.position.set(xOf(md), P[md] * UNIT + 0.95, 0); buy.quaternion.copy(camera.quaternion); }
      sell.visible = !!(best && st.win); if (sell.visible) { sell.position.set(xOf(best[1]), P[best[1]] * UNIT + 0.95, 0); sell.quaternion.copy(camera.quaternion); }
      ptr.visible = st.cur != null && appear > 0.5;
      if (ptr.visible) ptr.position.set(xOf(st.cur), 0.3, 1.9);
      ctx.render();
    }
    return { draw };
  }
  Bt.track = function (t, steps) {
    let v = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) v = v + (steps[i][1] - v) * window.LC.prog(t, steps[i][0], 0.45);
    return v;
  };
  window.Bt = Bt;
})();
