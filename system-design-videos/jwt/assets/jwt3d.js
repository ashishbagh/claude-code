/* JWT – "blueprint glow" stage. JWT3D(canvas).draw(state), every value derived from scene time:
     t        scene time (s)
     strip    { appear, status:[...] }        CLIENT · AUTH · API · REDIS · DB (0 idle, 1 active, 2 done, 3 error)
     view     [top, height]                   main-stage band in px
     nodes    { id: { x, z, k, glow, dim, err } }   wireframe service boxes (ids in CAT), k = appear 0..1
     packets  [[from, to, at, dur, label, color], ...]  glowing cube flying from node to node on an arc
     token    { k, y, lit:[h,p,s], vals:[h,p,s], bad, sigBad, x }   the 3-part JWT bar (HEADER . PAYLOAD . SIGNATURE)
     key      { k, x, y, label }              glowing yellow SECRET cube (moves into the signature to seal it)   */
(function () {
  const STAGES = [{ name: "CLIENT", color: "#34d399" }, { name: "AUTH", color: "#ff9f2e" }, { name: "API", color: "#22d3ee" },
    { name: "REDIS", color: "#f472b6" }, { name: "DB", color: "#a78bfa" }];
  const CAT = {
    priya: ["PRIYA", "#34d399"], s1: ["SRV 1", "#22d3ee"], s2: ["SRV 2", "#22d3ee"], s3: ["SRV 3", "#22d3ee"],
    server: ["SERVER", "#22d3ee"], redis: ["REDIS", "#f472b6"], auth: ["AUTH", "#ff9f2e"], api: ["API 1", "#22d3ee"],
    api2: ["API 2", "#22d3ee"], api3: ["API 3", "#22d3ee"], db: ["DB", "#a78bfa"],
    orders: ["ORDERS", "#22d3ee"], pay: ["PAYMENTS", "#f472b6"], cart: ["CART", "#34d399"],
  };
  const PARTS = [{ name: "HEADER", color: "#fb7185", w: 1.75 }, { name: "PAYLOAD", color: "#c084fc", w: 2.45 }, { name: "SIGNATURE", color: "#22d3ee", w: 2.0 }];
  const GAP = 0.22, TH = 1.0;
  const TW = PARTS.reduce((a, p) => a + p.w, 0) + GAP * 2;
  const partX = PARTS.map((p, i) => -TW / 2 + PARTS.slice(0, i).reduce((a, q) => a + q.w + GAP, 0) + p.w / 2);

  function JWT3D(canvas) {
    const LC = window.LC, SD = window.SD;
    const R = SD.renderer(canvas);
    const strip = SD.strip(STAGES);
    const scene = new THREE.Scene(); SD.lights(scene);
    const camera = new THREE.PerspectiveCamera(30, 2, 0.1, 100);
    const C = (h) => new THREE.Color(h);
    const red = C("#f87171"), MONO = "800 72px 'JetBrains Mono', monospace";
    const floor = SD.grid(26, 8, 0.6, 0x3b2a14); floor.position.y = -0.02; scene.add(floor);
    const cache = {};
    const lab = (txt, col, width) => SD.label(txt, col, width, { font: MONO });
    const setTex = (m, txt, col, font = MONO) => {
      const k = txt + "|" + col + "|" + font;
      if (!cache[k]) cache[k] = SD.textTex(txt, { fg: col, font });
      if (m.material.map !== cache[k]) { m.material.map = cache[k]; m.material.needsUpdate = true; }
    };

    // service boxes
    const NODE = {};
    Object.keys(CAT).forEach((id) => {
      const [name, col] = CAT[id], c = C(col);
      const box = SD.wireBox(1.2, 0.85, 0.85, c); scene.add(box);
      const core = SD.glowCube(0.32, c); scene.add(core);
      const l = lab(name, col, 1.75); scene.add(l);
      NODE[id] = { box, core, l, c, x: 0, z: 0 };
    });

    // packets
    const PK = Array.from({ length: 18 }, () => {
      const m = SD.glowCube(0.26, C("#ffffff")); scene.add(m);
      const l = SD.label(" ", "#ffffff", 2.1, { font: "800 64px 'JetBrains Mono', monospace" }); scene.add(l);
      return { m, l };
    });

    // token bar
    const TOK = new THREE.Group(); scene.add(TOK);
    const parts = PARTS.map((p, i) => {
      const c = C(p.color);
      const box = SD.wireBox(p.w, TH, 0.55, c); box.position.set(partX[i], 0, 0); TOK.add(box);
      const name = lab(p.name, p.color, Math.min(1.9, p.w * 0.85)); name.position.set(partX[i], 0.2, 0.32); TOK.add(name);
      const val = SD.label(" ", "#f4f4f5", p.w * 0.95, { font: "700 60px 'JetBrains Mono', monospace" }); val.position.set(partX[i], -0.2, 0.32); TOK.add(val);
      return { box, name, val, c };
    });
    const dots = [0, 1].map((i) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: 0xf4f4f5 }));
      d.position.set(partX[i] + PARTS[i].w / 2 + GAP / 2, -TH / 2 + 0.1, 0.1); TOK.add(d); return d;
    });

    // secret key
    const key = SD.glowCube(0.4, C("#facc15")); scene.add(key);
    const keyL = lab("SECRET", "#facc15", 1.6); scene.add(keyL);

    function draw(st) {
      const t = st.t ?? 0;
      R.clear();
      if (st.strip) { strip.draw({ ...st.strip, t }); R.view(strip.scene, strip.camera, 290, 340); }
      if (!st.view) return;
      camera.position.set(0, 1.7, 5.5); camera.lookAt(0, 0.6, 0); camera.fov = 30;
      const q = camera.quaternion;
      floor.visible = true;

      // nodes
      const ns = st.nodes || {};
      Object.keys(NODE).forEach((id) => {
        const n = NODE[id], s = ns[id], k = s ? (s.k ?? 1) : 0;
        const vis = k > 0.01;
        [n.box, n.core, n.l].forEach((o) => { o.visible = vis; });
        if (!vis) return;
        n.x = s.x * 0.8; n.z = s.z ?? 0;
        const y = 0.43 + (1 - k) * -0.4;
        n.box.position.set(n.x, y, n.z); n.box.scale.setScalar(0.6 + 0.4 * k);
        const col = s.err ? red : n.c; n.box.tint(col);
        const glow = s.err ? 0.5 + 0.2 * Math.sin(t * 9) : (s.glow ?? 0);
        n.box.fill(glow); n.box.alpha(k * (1 - 0.7 * (s.dim ?? 0)));
        n.core.visible = vis && glow > 0.05; n.core.position.set(n.x, y, n.z);
        n.core.material.color.copy(col); n.core.material.emissive.copy(col); n.core.scale.setScalar(1 + 0.12 * Math.sin(t * 5));
        n.l.position.set(n.x, -0.22, n.z + 0.62); n.l.quaternion.copy(q); n.l.material.opacity = k * (1 - 0.6 * (s.dim ?? 0));
      });

      // packets
      const pk = st.packets || [];
      PK.forEach((p, i) => {
        const h = pk[i], on = h && t >= h[2] && t <= h[2] + h[3] && NODE[h[0]] && NODE[h[1]];
        p.m.visible = !!on; p.l.visible = !!on && !!h[4];
        if (!on) return;
        const a = NODE[h[0]], b = NODE[h[1]], k = LC.smooth((t - h[2]) / h[3]);
        const x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k, y = 0.5 + Math.sin(Math.PI * k) * 0.75;
        const c = C(h[5] || "#ffffff");
        p.m.position.set(x, y, z); p.m.rotation.set(t * 2, t * 3, 0);
        p.m.material.color.copy(c); p.m.material.emissive.copy(c);
        if (h[4]) { setTex(p.l, h[4], h[5] || "#ffffff", "800 64px 'JetBrains Mono', monospace"); p.l.position.set(x, y + 0.36, z); p.l.quaternion.copy(q); }
      });

      // token
      const tk = st.token || { k: 0 }, tkk = tk.k ?? 0;
      TOK.visible = tkk > 0.01;
      if (TOK.visible) {
        TOK.position.set(tk.x ?? 0, (tk.y ?? 0.62) + (1 - tkk) * -0.5, 0);
        TOK.scale.setScalar((tk.s ?? 1) * (0.7 + 0.3 * tkk));
        const lit = tk.lit || [1, 1, 1], vals = tk.vals || ["", "", ""];
        parts.forEach((p, i) => {
          const bad = i === 1 ? (tk.bad ?? 0) : i === 2 ? (tk.sigBad ?? 0) : 0;
          const col = bad > 0.5 ? red : p.c;
          p.box.tint(col); p.box.fill(0.12 + 0.45 * lit[i] + (bad > 0.5 ? 0.2 * Math.sin(t * 9) : 0));
          p.box.alpha(tkk * (0.35 + 0.65 * lit[i]));
          p.name.material.opacity = tkk * (0.4 + 0.6 * lit[i]);
          setTex(p.val, vals[i] || " ", bad > 0.5 ? "#fca5a5" : "#f4f4f5", "700 60px 'JetBrains Mono', monospace");
          p.val.material.opacity = tkk * (0.4 + 0.6 * lit[i]);
        });
        dots.forEach((d) => { d.material.opacity = tkk; });
      }

      // secret key
      const ky = st.key || { k: 0 }, kk = ky.k ?? 0;
      key.visible = keyL.visible = kk > 0.01;
      if (key.visible) {
        key.position.set(ky.x ?? 0, ky.y ?? 1.9, ky.z ?? 0.2); key.rotation.set(t * 0.8, t * 1.2, 0);
        key.scale.setScalar(kk); key.material.opacity = kk;
        keyL.position.set(ky.x ?? 0, (ky.y ?? 1.9) + 0.42, (ky.z ?? 0.2) + 0.2); keyL.quaternion.copy(q); keyL.material.opacity = kk; setTex(keyL, ky.label || "SECRET", "#facc15");
      }

      R.view(scene, camera, st.view[0], st.view[1]);
    }
    return { draw };
  }
  JWT3D.TW = TW; JWT3D.partX = partX;
  window.JWT3D = JWT3D;
})();
