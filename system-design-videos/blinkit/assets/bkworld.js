/* The Blinkit reel's one shared world (same layout in every scene): Priya's house, the main dark store,
   five more dark stores, the delivery route, riders. Each scene builds its own copy on its own canvas.
     const Wd = BKWorld(canvas);  Wd.C is the City3D; Wd.X(i)/Wd.Z(j) road centre lines; Wd.bx(c)/Wd.bz(r) block centres. */
window.BKWorld = function (canvas, o = {}) {
  const STORES = [[1, 1], [8, 1], [4, 4], [8, 7], [1, 7], [7, 4]];       // index 2 = main store (nearest)
  const HOME = [5, 2];
  const C = City3D(canvas, Object.assign({ seed: 3, reserve: STORES.concat([HOME]), plaza: [[4, 5]], clearFronts: [[4, 4]], cars: 16 }, o));
  const X = (i) => C.cross(i, 0)[0], Z = (j) => C.cross(0, j)[1];
  const bx = (c) => C.blockAt(c, 0)[0], bz = (r) => C.blockAt(0, r)[1];
  const stores = STORES.map(([c, r], i) => {
    const s = C.store(bx(c), bz(r), { w: i === 2 ? 2.4 : 2.0 });
    return { i, c, r, x: bx(c), z: bz(r), front: [bx(c), bz(r) + C.BL / 2 + 0.5], s };
  });
  const house = C.house(bx(HOME[0]), bz(HOME[1]), { h: 2.2 });
  const home = { x: bx(HOME[0]), z: bz(HOME[1]), front: [bx(HOME[0]), bz(HOME[1]) + C.BL / 2 + 0.5] };
  const main = stores[2];
  // delivery route along the roads: store front → x road 5 → up to road 3 → Priya's door
  const routePts = [[main.x, Z(5)], [X(5), Z(5)], [X(5), Z(3)], [home.x, Z(3)]];
  const priya = C.person({ shirt: 0xe64d8a, shirt2: 0xc93c74, collar: 0xf3e6cc, hair: "long", bindi: true });
  const rahul = C.person({ shirt: 0x4d7fff, shirt2: 0x2f5fd0, pants: 0x2b2b3a, hair: "short", glasses: true, skin: 0xd99a6c });
  priya.set({ vis: false }); rahul.set({ vis: false });
  return { C, X, Z, bx, bz, stores, main, home, house, routePts, priya, rahul };
};
