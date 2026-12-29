/* 3D scene for LeetCode 1 Two Sum (1080x1920 reel).
   Ts(canvas).draw(state):
     appear  0..1        array blocks rise in
     cur     float|null  current index (pointer glides with Ts.track)
     stored  float       entries copied into the HashMap tray (i drops in as stored goes i -> i+1)
     need    0..1        "need X" tag above the current block (X = 10 - nums[cur])
     miss    0..1        red flash on the tag (complement not in map)
     found   0..1        complement found: block 2 in map + block 3 glow green, link beam
     orbit   radians                                                                 */
(function () {
  const N = [3, 6, 2, 8, 5], TARGET = 10, GAP = 1.65;
  function Ts(canvas) {
    const LC = window.LC;
    const ctx = LC.three(canvas, { fov: 34, portraitFov: 50, portraitShiftY: 330 });
    const { scene, camera } = ctx;
    const xOf = (i) => (i - 2) * GAP;
    const wideTex = (text, fg, font) => {
      const c = document.createElement("canvas"); c.width = 512; c.height = 256;
      const g = c.getContext("2d"); g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(text, 256, 138);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex;
    };
    const label = (text, fg, w, font = "800 120px Inter") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({
        map: wideTex(text, fg, font), transparent: true, depthWrite: false }));
      m.material.depthTest = false; m.renderOrder = 10; scene.add(m); return m;
    };
    const C = { blk: LC.color("#3d5396"), cur: LC.color("#38bdf8"), done: LC.color("#2a3358"), ok: LC.color("#22c55e"),
      map: LC.color("#7c3aed") };
    // array row
    const blocks = N.map((n, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: C.blk, roughness: 0.45, emissive: new THREE.Color(0) });
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), mat); scene.add(m);
      return { m, mat, num: label(String(n), "#ffffff", 1.3, "900 200px Inter"), idx: label("i=" + i, "#8c98be", 1.1, "700 110px Inter") };
    });
    // HashMap tray
    const tray = new THREE.Mesh(new THREE.BoxGeometry(5 * GAP + 0.6, 0.18, 1.7), new THREE.MeshStandardMaterial({
      color: 0x2e1065, emissive: 0x4c1d95, emissiveIntensity: 0.35, roughness: 0.6, transparent: true, opacity: 0.85 }));
    tray.position.set(0, -0.15, 1.6); scene.add(tray);
    const trayEdge = new THREE.LineSegments(new THREE.EdgesGeometry(tray.geometry), new THREE.LineBasicMaterial({ color: 0xa78bfa }));
    trayEdge.position.copy(tray.position); scene.add(trayEdge);
    const mapTag = label("HashMap", "#c4b5fd", 2.6, "800 110px Inter");
    const entries = N.map((n, i) => {
      const mat = new THREE.MeshStandardMaterial({ color: C.map, roughness: 0.4, emissive: C.map, emissiveIntensity: 0.25 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.6, 0.85), mat); scene.add(m);
      return { m, mat, kv: label(n + "→" + i, "#ffffff", 1.4, "800 120px Inter") };
    });
    const need = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false }));
    need.material.depthTest = false; need.renderOrder = 10; scene.add(need);
    const needTex = {}; const setNeed = (txt, col) => {
      const k = txt + col; if (!needTex[k]) { const c = document.createElement("canvas"); c.width = 1024; c.height = 256;
        const g = c.getContext("2d"); g.fillStyle = col; g.font = "900 120px Inter"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(txt, 512, 138); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; needTex[k] = tx; }
      need.material.map = needTex[k];
    };
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 10), new THREE.MeshBasicMaterial({ color: 0x22c55e, transparent: true }));
    beam.material.depthTest = false; beam.renderOrder = 15; scene.add(beam);
    const ptr = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 3), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    ptr.material.depthTest = false; ptr.renderOrder = 20; scene.add(ptr);

    const Y = 2.3;
    function draw(st) {
      const appear = st.appear ?? 1, a = st.orbit ?? 0, t = st.t ?? 0, found = st.found ?? 0;
      camera.position.set(Math.sin(a) * 21, 5.2, Math.cos(a) * 21);
      camera.lookAt(0, 1.0, 0.6);
      const ci = st.cur != null ? Math.round(st.cur) : -1;
      blocks.forEach((b, i) => {
        const k = LC.smooth(appear * 1.6 - i * 0.12);
        b.m.visible = k > 0.01; b.m.scale.setScalar(Math.max(0.01, k));
        b.m.position.set(xOf(i), Y - (1 - k) * 1.5, 0);
        let col = ci >= 0 && i < ci ? C.done : C.blk;
        if (i === ci) col = C.cur;
        if (found > 0 && (i === 2 || i === 3)) col = LC.mix ? LC.mix(col, C.ok, found) : C.ok;
        b.mat.color.copy(col);
        b.mat.emissive.copy(i === ci || (found > 0 && (i === 2 || i === 3)) ? col : new THREE.Color(0));
        b.mat.emissiveIntensity = 0.3 + (found > 0 && (i === 2 || i === 3) ? 0.2 * Math.sin(t * 6) : 0);
        b.num.visible = k > 0.6; b.num.position.set(xOf(i), Y, 0.75); b.num.quaternion.copy(camera.quaternion);
        b.idx.visible = k > 0.6; b.idx.position.set(xOf(i), Y + 1.0, 0); b.idx.quaternion.copy(camera.quaternion);
      });
      const tk = LC.clamp((appear - 0.4) / 0.6);
      tray.visible = trayEdge.visible = tk > 0.01; mapTag.visible = tk > 0.01 && st.cur == null && !found;
      tray.scale.x = trayEdge.scale.x = Math.max(0.01, tk);
      mapTag.position.set(-5 * GAP / 2 - 0.2, -0.2, 2.75); mapTag.quaternion.copy(camera.quaternion);
      mapTag.position.x = 0; mapTag.position.y = -0.85;
      const stored = st.stored ?? 0;
      entries.forEach((e, i) => {
        const k = LC.smooth(LC.clamp(stored - i));
        e.m.visible = e.kv.visible = k > 0.01;
        if (!e.m.visible) return;
        const x = xOf(i), y = Y + (0.3 - Y) * k + Math.sin(k * Math.PI) * 1.0, z = 1.6 * k;
        e.m.position.set(x, y, z);
        const hit = found > 0 && i === 2;
        e.mat.color.copy(hit ? C.ok : C.map); e.mat.emissive.copy(hit ? C.ok : C.map);
        e.mat.emissiveIntensity = hit ? 0.35 + 0.2 * Math.sin(t * 6) : 0.25;
        e.kv.position.set(x, y + 0.02, z + 0.5); e.kv.quaternion.copy(camera.quaternion);
        e.kv.visible = k > 0.85;
      });
      const nv = st.need ?? 0;
      need.visible = nv > 0.01 && ci >= 0;
      if (need.visible) {
        const miss = st.miss ?? 0;
        setNeed("need " + (TARGET - N[ci]) + (found > 0.5 ? ": found" : miss > 0.5 ? ": no" : "?"), found > 0.5 ? "#22c55e" : miss > 0.5 ? "#f87171" : "#facc15");
        need.material.opacity = nv; need.position.set(xOf(ci), Y + 1.75, 0); need.quaternion.copy(camera.quaternion);
      }
      beam.visible = found > 0.01;
      if (beam.visible) {
        const p0 = new THREE.Vector3(xOf(3), Y - 0.6, 0.2), p1 = new THREE.Vector3(xOf(2), 0.6, 1.6);
        const d = p1.clone().sub(p0), L = d.length() * LC.clamp(found * 1.4);
        beam.scale.y = Math.max(0.01, L);
        beam.position.copy(p0.clone().add(d.clone().normalize().multiplyScalar(L / 2)));
        beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
        beam.material.opacity = 0.9;
      }
      ptr.visible = false;
      if (ptr.visible) { ptr.position.set(xOf(st.cur), Y + 0.5 + 2.35 + 0.1 * Math.sin(t * 4), 0); ptr.rotation.set(Math.PI, 0, 0); }
      ctx.render();
    }
    return { draw };
  }
  Ts.track = function (t, steps) {
    let v = steps[0][1];
    for (let i = 1; i < steps.length; i++) if (t >= steps[i][0]) v = v + (steps[i][1] - v) * window.LC.prog(t, steps[i][0], 0.45);
    return v;
  };
  window.Ts = Ts;
})();
