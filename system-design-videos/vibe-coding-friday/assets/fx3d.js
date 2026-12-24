/* Cinematic finish for the City3D/VCWorld canvas: bloom, depth of field, colour grade, vignette, film grain, soft shadows.
   Hand-written passes (no EffectComposer in the bundled three r159). Fully deterministic: everything derives from t.
     const fx = FX3D(C, { bloom: 0.9 });  fx.render(t);  */
window.FX3D = function (C, o = {}) {
  const { renderer, scene, camera } = C, W = 1080, H = 1920;
  const P = Object.assign({ bloom: 0.85, threshold: 0.72, dof: 1, vignette: 0.55, grain: 0.035, sat: 1.12, contrast: 1.08 }, o);
  // ---- soft shadows from one extra key light around the office ----
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (C.key) { const k = C.key; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 5; k.shadow.bias = -0.0006; k.shadow.normalBias = 0.02;
    Object.assign(k.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); k.shadow.camera.updateProjectionMatrix(); }
  const tag = () => scene.traverse((m) => { if (!m.isMesh || m.userData.fxTag) return; m.userData.fxTag = 1;
    const mat = Array.isArray(m.material) ? m.material[0] : m.material; const lit = mat.isMeshStandardMaterial || mat.isMeshLambertMaterial;
    m.castShadow = lit && !mat.transparent; m.receiveShadow = lit || mat.isShadowMaterial; });
  tag();
  // ---- targets + fullscreen quad ----
  const rt = (w, h, x = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, x));
  const main = rt(W, H, { samples: 4 }); main.depthTexture = new THREE.DepthTexture(W, H);
  const hA = rt(W / 2, H / 2), hB = rt(W / 2, H / 2), qA = rt(W / 4, H / 4), qB = rt(W / 4, H / 4), eA = rt(W / 8, H / 8), eB = rt(W / 8, H / 8);
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sc2 = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; sc2.add(quad);
  const vs = "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const mat = (uniforms, fs) => new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: "varying vec2 v;\n" + fs, depthTest: false, depthWrite: false });
  const pass = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(sc2, cam2); };
  const bright = mat({ s: { value: null }, th: { value: P.threshold } },
    "uniform sampler2D s; uniform float th; void main(){ vec3 c = min(texture2D(s, v).rgb, vec3(8.0)); float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(th, th + 0.35, l), 1.0); }");
  const blur = mat({ s: { value: null }, d: { value: new THREE.Vector2() } },
    `uniform sampler2D s; uniform vec2 d; void main(){ vec3 c = texture2D(s, v).rgb * 0.227027;
      c += (texture2D(s, v + d * 1.3846).rgb + texture2D(s, v - d * 1.3846).rgb) * 0.316216; c += (texture2D(s, v + d * 3.2308).rgb + texture2D(s, v - d * 3.2308).rgb) * 0.070270; gl_FragColor = vec4(c, 1.0); }`);
  const copy = mat({ s: { value: null } }, "uniform sampler2D s; void main(){ gl_FragColor = vec4(texture2D(s, v).rgb, 1.0); }");
  const doBlur = (a, b, n) => { const w = a.width, h = a.height; for (let i = 0; i < n; i++) {
    blur.uniforms.s.value = a.texture; blur.uniforms.d.value.set((1 + i * 0.6) / w, 0); pass(blur, b); blur.uniforms.s.value = b.texture; blur.uniforms.d.value.set(0, (1 + i * 0.6) / h); pass(blur, a); } };
  const final = mat({ s: { value: main.texture }, b1: { value: qA.texture }, b2: { value: eA.texture }, soft: { value: hA.texture }, dep: { value: main.depthTexture },
    near: { value: 0.05 }, far: { value: 300 }, focus: { value: 5 }, t: { value: 0 }, bloom: { value: P.bloom }, dof: { value: P.dof }, vig: { value: P.vignette }, grain: { value: P.grain }, sat: { value: P.sat }, con: { value: P.contrast }, flash: { value: 0 }, ca: { value: 0 }, tone: { value: P.tone || 0 } },
    `uniform sampler2D s, b1, b2, soft, dep; uniform float near, far, focus, t, bloom, dof, vig, grain, sat, con, flash, ca, tone;
     float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
     float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + t * 43.17) * 43758.5453); }
     void main(){ vec2 off = (v - 0.5) * ca; float z = lin(texture2D(dep, v).r);
       float coc = clamp((z - focus * 1.45) / (focus * 1.8), 0.0, 1.0) * dof;
       vec3 c = vec3(texture2D(s, v + off).r, texture2D(s, v).g, texture2D(s, v - off).b); c = mix(c, texture2D(soft, v).rgb, coc);
       c += (texture2D(b1, v).rgb * 0.6 + texture2D(b2, v).rgb * 0.9) * bloom; c += vec3(1.0, 0.45, 0.3) * flash;
       if (tone > 0.0) c = mix(c, clamp((c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14), 0.0, 1.0), tone);
       float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(l), c, sat);
       c = mix(c, c * vec3(0.92, 1.0, 1.12), 1.0 - smoothstep(0.0, 0.35, l)); c = mix(c, c * vec3(1.06, 1.0, 0.93), smoothstep(0.35, 1.0, l));
       c = max((c - 0.18) * con + 0.18, 0.0); float r = length((v - vec2(0.5, 0.52)) * vec2(0.9, 1.0)); c *= 1.0 - vig * smoothstep(0.35, 0.85, r);
       c += (h(floor(v * vec2(1080.0, 1920.0))) - 0.5) * grain * (0.35 + l); gl_FragColor = vec4(max(c, 0.0), 1.0);
       #include <colorspace_fragment>
     }`);
  const dir = new THREE.Vector3(), v3 = new THREE.Vector3();
  return { P, final, render: (t, { focusAt, flash = 0, ca = 0, bloom } = {}) => {
    tag();
    if (focusAt) { camera.getWorldDirection(dir); final.uniforms.focus.value = Math.max(1, v3.set(focusAt[0], focusAt[1], focusAt[2]).sub(camera.position).dot(dir)); }
    renderer.setRenderTarget(main); renderer.clear(); renderer.render(scene, camera);
    copy.uniforms.s.value = main.texture; pass(copy, hA); doBlur(hA, hB, 3);
    bright.uniforms.s.value = main.texture; pass(bright, qA); doBlur(qA, qB, 3); copy.uniforms.s.value = qA.texture; pass(copy, eA); doBlur(eA, eB, 4);
    const u = final.uniforms; u.t.value = Math.round(t * 30) % 997; u.flash.value = flash; u.ca.value = ca; u.bloom.value = bloom == null ? P.bloom : bloom;
    pass(final, null);
  } };
};
