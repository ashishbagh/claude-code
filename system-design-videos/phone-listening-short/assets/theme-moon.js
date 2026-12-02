/* Moonlight theme: black sky, big glowing moon + beam, stars, silhouette city with moon rim-light, low mist.
   Loaded after pl.js; replaces PL.bg and flags <html class="moon"> for theme-moon.css. */
(function () {
  document.documentElement.classList.add("moon");
  const PL = window.PL;

  PL.moonCity = function (seed) {
    const r = PL.rand(seed);
    let s = '<svg class="city" viewBox="0 0 1080 900" preserveAspectRatio="none"><defs>' +
      '<linearGradient id="mrim" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#cfdcf5" stop-opacity="0.18"/><stop offset="0.18" stop-color="#cfdcf5" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="mfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c8e6" stop-opacity="0"/><stop offset="1" stop-color="#b9c8e6" stop-opacity="0.14"/></linearGradient></defs>';
    const layer = (hMin, hMax, col, win, rim) => {
      let x = -20;
      while (x < 1100) {
        const w = 70 + r() * 100, h = hMin + r() * (hMax - hMin), top = 900 - h;
        const spire = r() > 0.7 ? `${x + w * 0.5},${top - 40 - r() * 50} ` : "";
        const pts = `${x},900 ${x},${top} ${spire}${x + w},${top} ${x + w},900`;
        s += `<polygon points="${pts}" fill="${col}"/>`;
        if (rim) s += `<polygon points="${pts}" fill="url(#mrim)"/><line x1="${x + w}" y1="${top}" x2="${x + w}" y2="900" stroke="#dbe6fb" stroke-opacity="0.12" stroke-width="2"/>`;
        if (win) for (let wy = top + 30; wy < 880; wy += 38) for (let wx = x + 14; wx < x + w - 16; wx += 28)
          if (r() > 0.86) s += `<rect x="${wx}" y="${wy}" width="10" height="14" fill="#ffd79a" opacity="${0.25 + r() * 0.45}"/>`;
        x += w + 3;
      }
    };
    layer(300, 560, "#07090f", false, true);
    layer(160, 400, "#020306", true, true);
    s += '<rect x="0" y="560" width="1080" height="340" fill="url(#mfog)"/></svg>';
    return s;
  };

  PL.stars = function (seed) {
    const r = PL.rand(seed + 101);
    let s = '<svg class="stars" viewBox="0 0 1080 1920">';
    for (let i = 0; i < 80; i++) {
      const x = r() * 1080, y = r() * 1250, big = r() > 0.92;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 2.6 : 1.2 + r()}" fill="#e9f0ff" opacity="${(0.12 + r() * 0.4).toFixed(2)}"/>`;
    }
    return s + "</svg>";
  };

  PL.bg = function (el, seed) {
    el.innerHTML = `${PL.stars(seed)}<div class="beam"></div>
      <div class="mhalo"></div><div class="mdisk"><b style="left:24px;top:35px;width:72px;height:48px;transform:rotate(-20deg)"></b><b style="left:72px;top:84px;width:54px;height:42px;transform:rotate(15deg)"></b><b style="left:42px;top:96px;width:30px;height:22px"></b><i style="left:101px;top:42px;width:10px;height:10px"></i><i style="left:36px;top:79px;width:7px;height:7px"></i><i style="left:114px;top:114px;width:13px;height:13px"></i><i style="left:67px;top:24px;width:6px;height:6px"></i><i style="left:84px;top:66px;width:5px;height:5px"></i></div>
      ${PL.moonCity(seed)}`;
  };
})();
