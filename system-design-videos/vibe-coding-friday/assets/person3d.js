/* The Kridha-style person from city3d.js, usable in any scene: const person = Person3D(add). */
window.Person3D = (add) => {
  const person = (o = {}) => {
    const g = new THREE.Group(); add(g);
    const S = (c, e) => new THREE.MeshStandardMaterial({ color: c, emissive: e || 0x000000, flatShading: true, roughness: 0.85, metalness: 0 });
    const shirt = S(o.shirt || 0xe48f98), shirt2 = S(o.shirt2 || o.shirt || 0xcf7884), pants = S(o.pants || 0x2a2f55);
    const sk = S(o.skin || 0xf2b48f, 0x3a1a0c), hairM = S(o.hairColor || 0x2a2224), dark = S(0x1b1416), white = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const mesh = (geo, mat, x, y, z, parent = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
    // legs + shoes
    const legL = new THREE.Group(), legR = new THREE.Group(); legL.position.set(-0.055, 0.2, 0); legR.position.set(0.055, 0.2, 0); g.add(legL, legR);
    [legL, legR].forEach((lg) => { mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.17, 6), pants, 0, -0.085, 0, lg); mesh(new THREE.BoxGeometry(0.075, 0.04, 0.11), dark, 0, -0.18, 0.02, lg); });
    // torso: rounded box (two-tone cardigan / shirt) + collar
    const torso = mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 7), shirt, 0, 0.31, 0); torso.scale.set(1, 1, 0.78);
    mesh(new THREE.BoxGeometry(0.06, 0.2, 0.02), shirt2, 0, 0.31, 0.098);
    mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.04, 8), o.collar ? S(o.collar) : shirt2, 0, 0.43, 0);
    // arms (pivot at shoulder) with round hands
    const armL = new THREE.Group(), armR = new THREE.Group(); armL.position.set(-0.13, 0.4, 0); armR.position.set(0.13, 0.4, 0); g.add(armL, armR);
    [armL, armR].forEach((a, i) => { const m = mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.18, 6), shirt, 0, -0.09, 0, a); m.rotation.z = (i ? -1 : 1) * 0.12;
      mesh(new THREE.IcosahedronGeometry(0.034, 0), sk, (i ? 1 : -1) * 0.012, -0.19, 0, a); });
    // head: big faceted sphere
    const head = new THREE.Group(); head.position.set(0, 0.58, 0); g.add(head);
    mesh(new THREE.IcosahedronGeometry(0.155, 1), sk, 0, 0, 0, head).scale.set(1, 0.98, 0.95);
    [-1, 1].forEach((sd) => {
      const e = mesh(new THREE.SphereGeometry(0.022, 10, 8), dark, sd * 0.055, 0.005, 0.136, head); e.scale.set(0.8, 1.15, 0.5); e.userData.eye = 1;
      mesh(new THREE.SphereGeometry(0.007, 6, 4), white, sd * 0.055 + 0.007, 0.016, 0.148, head).userData.eye = 1;
      const b = mesh(new THREE.SphereGeometry(0.026, 8, 6), S(0xec8f8a), sd * 0.088, -0.045, 0.118, head); b.scale.set(1, 0.6, 0.35);
    });
    mesh(new THREE.ConeGeometry(0.014, 0.03, 4), sk, 0, -0.025, 0.152, head).rotation.x = Math.PI / 2;
    const smile = mesh(new THREE.TorusGeometry(0.03, 0.006, 4, 10, Math.PI), S(0x6e2a2a), 0, -0.058, 0.138, head); smile.rotation.z = Math.PI;
    if (o.bindi) mesh(new THREE.SphereGeometry(0.01, 6, 4), S(0xd61f3a, 0x550000), 0, 0.06, 0.152, head);
    if (o.glasses) {
      const gm = S(0x1c1a1e);
      [-1, 1].forEach((sd) => { mesh(new THREE.TorusGeometry(0.04, 0.005, 4, 14), gm, sd * 0.057, 0.005, 0.15, head);
        const arm = mesh(new THREE.BoxGeometry(0.006, 0.006, 0.13), gm, sd * 0.1, 0.01, 0.08, head); arm.rotation.y = sd * 0.15; });
      mesh(new THREE.BoxGeometry(0.03, 0.006, 0.006), gm, 0, 0.012, 0.155, head);
    }
    if (o.helmet) {
      const hm = mesh(new THREE.SphereGeometry(0.175, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), S(o.helmet), 0, 0.02, -0.01, head);
      mesh(new THREE.BoxGeometry(0.26, 0.03, 0.05), S(0x18203d), 0, 0.03, 0.15, head);
      void hm;
    } else {
      // hair cap with side-swept fringe
      const cap = mesh(new THREE.SphereGeometry(0.168, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), hairM, 0, 0.012, -0.012, head); cap.rotation.x = -0.35;
      const fr = mesh(new THREE.BoxGeometry(0.17, 0.035, 0.05), hairM, -0.03, 0.105, 0.112, head); fr.rotation.z = 0.28; fr.rotation.x = -0.4;
      [-1, 1].forEach((sd) => { const st = mesh(new THREE.BoxGeometry(0.03, o.hair === "short" ? 0.08 : 0.17, 0.04), hairM, sd * 0.142, o.hair === "short" ? 0.03 : -0.02, 0.06, head); st.rotation.z = sd * 0.08; });
      if ((o.hair || "long") === "long") { const back = mesh(new THREE.IcosahedronGeometry(0.15, 1), hairM, 0, -0.1, -0.07, head); back.scale.set(1.0, 1.35, 0.55); }
      if (o.hair === "bun") { mesh(new THREE.IcosahedronGeometry(0.07, 0), hairM, 0.02, 0.17, -0.04, head);
        [-1, 1].forEach((sd) => { const lp = mesh(new THREE.TorusGeometry(0.03, 0.009, 4, 8), hairM, sd * 0.05, 0.2, -0.03, head); lp.rotation.y = sd * 0.8; }); }
    }
    let phone = null, screenTex = null;
    if (o.phone !== false) {
      const ps = o.phoneScale || 1;
      phone = new THREE.Group(); phone.position.set(0.01, -0.2, 0.04); phone.scale.setScalar(ps); armR.add(phone);
      mesh(new THREE.BoxGeometry(0.066, 0.122, 0.012), S(0x111111), 0, 0, 0, phone);
      if (o.screenCanvas) { screenTex = new THREE.CanvasTexture(o.screenCanvas); screenTex.colorSpace = THREE.SRGBColorSpace; }
      mesh(new THREE.PlaneGeometry(0.058, 0.108), new THREE.MeshBasicMaterial(screenTex ? { map: screenTex } : { color: 0x9fd8ff }), 0, 0, 0.0065, phone);
    }
    const eyes = []; head.traverse((m) => { if (m.userData.eye) eyes.push(m); });
    const api = { g, head, phone, screenTex, set: ({ x = 0, y = 0, z = 0, ry = 0, s = 1, walk = 0, armUp = 0, sit = 0, reach = 0, vis = true, blink = 0, talk = 0, tilt = 0, tap = 0, shake = 0 } = {}) => {
      g.visible = vis; g.position.set(x, y + 0.06, z); g.rotation.y = ry; g.scale.setScalar(s);
      const sw = Math.sin(walk * Math.PI * 2) * 0.5;
      legL.rotation.x = sw - 1.45 * sit; legR.rotation.x = -sw - 1.45 * sit; armL.rotation.x = -sw * 0.8 - 1.0 * reach;
      armR.rotation.x = armUp ? -1.35 * armUp : sw * 0.8 - 1.0 * reach; armR.rotation.z = armUp ? 0.35 * armUp : 0;
      if (phone) { phone.visible = armUp > 0.3; phone.rotation.x = 1.35 * armUp - 0.2; }
      if (tap) { armL.rotation.x = -1.45 * tap; armL.rotation.z = 0.75 * tap; armL.rotation.y = 0; armR.rotation.z = (armUp ? 0.35 * armUp : 0) - 0.75 * tap; armR.rotation.x = -1.35 * Math.max(armUp, tap); } else { armL.rotation.z = 0; armL.rotation.y = 0; }
      if (phone && armUp > 0.3) phone.rotation.y = -0.35 * armUp;
      eyes.forEach((e) => { e.scale.y = blink ? 0.15 : 1; });
      smile.scale.set(1, 1 + talk * 0.8, 1); head.rotation.z = tilt; head.rotation.x = -0.05; head.rotation.y = shake;
    } };
    api.set(); return api;
  };
  return person;
};
