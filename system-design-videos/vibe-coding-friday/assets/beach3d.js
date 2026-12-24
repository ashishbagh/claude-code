/* Goa beach at golden hour: shader sky with sun, animated sea with sun glitter and shoreline foam, sand, palms, lounger, umbrella.
   const B = Beach3D(canvas); B.render(t, { cam:{pos,look,fov}, rohan:{...}, lift })  – deterministic from t. */
window.Beach3D = function (canvas) {
  const W = 1080, H = 1920, PI = Math.PI, rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0xffa25c, 1);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(42, W / H, 0.05, 400); scene.fog = new THREE.Fog(0xff9a62, 30, 150);
  const add = (m, p = scene) => { p.add(m); return m; };
  const std = (c, r = 0.8, x = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0, flatShading: true }, x));
  const SUN = new THREE.Vector3(1.4, 5.2, -60);
  add(new THREE.HemisphereLight(0xffc9a0, 0x8a5a78, 0.95)); const key = add(new THREE.DirectionalLight(0xffa860, 2.3)); key.position.set(5, 7, -5);
  const fill = add(new THREE.DirectionalLight(0xffe0d0, 1.1)); fill.position.set(-3, 5, 9);
  const sky = add(new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { sun: { value: SUN.clone().normalize() }, t: { value: 0 } },
    vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `uniform vec3 sun; uniform float t; varying vec3 d;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.98,78.23))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec3 v = normalize(d); float y = clamp(v.y, 0.0, 1.0);
        vec3 c = mix(vec3(1.0,0.42,0.13), vec3(0.85,0.22,0.24), smoothstep(0.02,0.2,y)); c = mix(c, vec3(0.24,0.12,0.38), smoothstep(0.16,0.5,y)); c = mix(c, vec3(0.05,0.05,0.2), smoothstep(0.45,0.95,y));
        float s = max(dot(v, sun), 0.0); c += vec3(1.0,0.55,0.2) * pow(s, 40.0) * 0.8; c = mix(c, vec3(2.0,1.6,1.0), smoothstep(0.9982,0.9988,s));
        float cl = n(vec2(v.x / (y + 0.12) * 1.6 + t * 0.03, y * 16.0)); cl = smoothstep(0.55, 0.85, cl) * smoothstep(0.05,0.14,y) * (1.0 - smoothstep(0.3,0.55,y)); c = mix(c, vec3(1.0,0.5,0.36) * (0.9 + s * s), cl * 0.55);
        gl_FragColor = vec4(pow(c, vec3(1.7)) * 0.8, 1.0); }` })));
  const seaM = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, eye: { value: new THREE.Vector3() } },
    vertexShader: `uniform float t; varying vec3 w; varying float hh; void main(){ vec3 p = position; vec4 m = modelMatrix * vec4(p,1.0); float a = smoothstep(-2.4, -8.0, m.z);
      hh = (sin(m.x*0.7 + t*1.1) * 0.5 + sin(m.z*1.1 + t*1.5 + m.x*0.3)) * 0.09 * a; m.y += hh; w = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }`,
    fragmentShader: `uniform float t; uniform vec3 eye; varying vec3 w; varying float hh;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.98,78.23))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      void main(){ float shore = -2.55 + 0.35 * sin(t * 0.9) + 0.22 * sin(w.x * 0.9 + t * 0.4) + 0.1 * n(vec2(w.x * 3.0, t)); if (w.z > shore) discard;
        float dep = clamp((shore - w.z) / 9.0, 0.0, 1.0), far = clamp((-w.z - 6.0) / 60.0, 0.0, 1.0);
        vec3 c = mix(vec3(0.10,0.42,0.44), vec3(0.03,0.13,0.27), dep); c = mix(c, vec3(0.75,0.27,0.16), pow(far, 0.6) * 0.75); c += vec3(0.25,0.12,0.08) * smoothstep(0.02, 0.13, hh);
        float rip = n(vec2(w.x * 2.2 + t * 0.5, w.z * 5.0 + t * 1.4)) * n(vec2(w.x * 4.1 - t * 0.6, w.z * 2.4 - t)); float gx = (w.x - 1.4 * clamp(-w.z / 60.0, 0.0, 1.0) * 1.0) / (0.5 + 0.09 * -w.z);
        c += vec3(2.4,1.25,0.5) * smoothstep(0.28, 0.5, rip) * exp(-gx * gx * 0.8);
        float f1 = smoothstep(0.34, 0.0, shore - w.z), f2 = smoothstep(0.12, 0.0, abs(shore - w.z - 1.5 - 0.5 * sin(t * 0.9 + 1.0) - 0.2 * sin(w.x))) * n(vec2(w.x * 6.0, t * 0.6)); c = mix(c, vec3(1.0,0.93,0.86), clamp(f1 * 0.95 + f2 * 0.8, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0); }` });
  const sea = add(new THREE.Mesh(new THREE.PlaneGeometry(260, 160, 120, 160), seaM)); sea.rotation.x = -PI / 2; sea.position.set(0, 0.05, -81);
  const sg = new THREE.PlaneGeometry(60, 26, 70, 40); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.05 * Math.sin(x * 1.3) * Math.cos(y * 1.1) + 0.05 * rnd(i)); } sg.computeVertexNormals(); }
  const sand = add(new THREE.Mesh(sg, std(0xd9a27a, 1))); sand.rotation.x = -PI / 2; sand.position.set(0, -0.04, 6);
  // palms
  const palm = (x, z, h, lean, s = 1) => { const g = add(new THREE.Group()); g.position.set(x, 0, z); g.scale.setScalar(s); const N = 11; let px = 0;
    for (let i = 0; i < N; i++) { const f = i / N; px = lean * f * f; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1 - 0.045 * f, 0.13 - 0.05 * f, h / N * 1.06, 8), std(i % 2 ? 0x7a4a2a : 0x8f5a34)); m.position.set(px, h * (f + 0.5 / N), 0); m.rotation.z = -Math.atan(2 * lean * f / h); g.add(m); }
    const top = new THREE.Group(); top.position.set(lean, h, 0); g.add(top); const leaves = [];
    for (let i = 0; i < 9; i++) { const L = new THREE.Group(); L.rotation.y = i / 9 * PI * 2; top.add(L); let par = L; for (let k = 0; k < 6; k++) { const seg = new THREE.Group(); seg.position.x = k ? 0.33 : 0.02; seg.rotation.z = k ? -0.27 : 0.45; par.add(seg); par = seg;
        const w = 0.34 * Math.sin((k + 0.9) / 6.6 * PI) + 0.05; const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, w), std(k % 2 ? 0x1f8a55 : 0x27a066, 0.7)); m.position.x = 0.17; seg.add(m); } leaves.push(L); }
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11, 1), std(0x5a3418)); c.position.set(0.12 * Math.sin(i * 2.1), -0.1, 0.12 * Math.cos(i * 2.1)); top.add(c); } return { top, leaves }; };
  const palms = [palm(-2.6, -1.0, 4.3, 0.9), palm(3.3, -1.3, 3.7, -0.5, 0.95), palm(-4.3, -1.6, 3.4, 0.4, 0.9)];
  // lounger, umbrella, coconut drink
  const box = (w, h, d, c, x, y, z, rx = 0, p = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c)); m.position.set(x, y, z); m.rotation.x = rx; p.add(m); return m; };
  box(0.95, 0.09, 1.15, 0xffffff, 0, 0.36, 0.15); box(0.95, 0.09, 1.25, 0xffffff, 0, 0.75, -0.72, 0.95); [-0.3, 0, 0.3].forEach((x) => { box(0.13, 0.1, 1.15, 0x21a6b8, x, 0.365, 0.15); box(0.13, 0.1, 1.25, 0x21a6b8, x, 0.755, -0.715, 0.95); });
  [[-0.4, 0.6], [0.4, 0.6], [-0.4, -0.35], [0.4, -0.35]].forEach(([x, z]) => box(0.07, 0.36, 0.07, 0x8f5a34, x, 0.18, z));
  const um = add(new THREE.Group()); um.position.set(1.15, 0, -0.75); um.rotation.z = 0.12; { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8), std(0xffffff)); pole.position.y = 1.3; um.add(pole);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.55, 2, 1, true, i / 12 * PI * 2, PI / 6), std(i % 2 ? 0xffffff : 0xff5a4a, 0.8, { side: THREE.DoubleSide })); m.position.y = 2.5; um.add(m); } }
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 14), std(0x8f5a34)); tb.position.set(-0.95, 0.45, 0.35); add(tb); const tl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), std(0x7a4a2a)); tl.position.set(-0.95, 0.22, 0.35); add(tl);
  const co = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), std(0x3fae5a)); co.position.set(-0.95, 0.6, 0.35); add(co); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6), std(0xff5a4a)); st.position.set(-0.9, 0.82, 0.35); st.rotation.z = -0.3; add(st);
  const rohan = Person3D(add)({ shirt: 0xffc83d, shirt2: 0xf59a3c, pants: 0x2b6fd6, hair: "short", phoneScale: 1.3 });
  const shades = new THREE.Group(); rohan.head.add(shades); [-1, 1].forEach((sd) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.05, 0.012), std(0x08080c, 0.2)); m.position.set(sd * 0.057, 0.008, 0.16); shades.add(m); });
  const C = { renderer, scene, camera, key };
  const fx = FX3D(C, { bloom: 0.28, threshold: 1.1, vignette: 0.42, grain: 0.03, sat: 1.1, contrast: 1.04, dof: 0.35, tone: 1 });
  return { C, rohan, render: (t, s) => { const c = s.cam; camera.fov = c.fov; camera.setViewOffset(W, H, 0, s.lift || 0, W, H); camera.position.set(...c.pos); camera.lookAt(...c.look); camera.updateMatrixWorld(); sky.material.uniforms.t.value = seaM.uniforms.t.value = t; seaM.uniforms.eye.value.copy(camera.position);
    palms.forEach((p, i) => { p.top.rotation.z = 0.04 * Math.sin(t * 1.1 + i); p.leaves.forEach((l, k) => (l.rotation.z = 0.06 * Math.sin(t * 1.7 + k + i))); });
    rohan.set(Object.assign({ s: 1.62, blink: (t % 3.1) < 0.12 ? 1 : 0 }, s.rohan)); shades.visible = !!s.shades; fx.render(t, { focusAt: [0, 1, 0.3] }); } };
};
