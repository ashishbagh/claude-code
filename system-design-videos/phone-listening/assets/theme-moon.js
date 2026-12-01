/* Moonlight theme: black sky, big glowing moon + beam, stars, silhouette city with moon rim-light, low mist.
   Loaded after pl.js; replaces PL.bg and flags <html class="moon"> for theme-moon.css. */
(function () {
  document.documentElement.classList.add("moon");
  const PL = window.PL;

  PL.moonCity = function (seed) {
    const r = PL.rand(seed);
    let s = '<svg class="city" viewBox="0 0 1080 900" preserveAspectRatio="none"><defs>' +
      '<linearGradient id="mrim" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#cfdcf5" stop-opacity="0.55"/><stop offset="0.18" stop-color="#cfdcf5" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="mfog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c8e6" stop-opacity="0"/><stop offset="1" stop-color="#b9c8e6" stop-opacity="0.14"/></linearGradient></defs>';
    const layer = (hMin, hMax, col, win, rim) => {
      let x = -20;
      while (x < 1100) {
        const w = 70 + r() * 100, h = hMin + r() * (hMax - hMin), top = 900 - h;
        const spire = r() > 0.7 ? `${x + w * 0.5},${top - 40 - r() * 50} ` : "";
        const pts = `${x},900 ${x},${top} ${spire}${x + w},${top} ${x + w},900`;
        s += `<polygon points="${pts}" fill="${col}"/>`;
        if (rim) s += `<polygon points="${pts}" fill="url(#mrim)"/><line x1="${x + w}" y1="${top}" x2="${x + w}" y2="900" stroke="#dbe6fb" stroke-opacity="0.35" stroke-width="2"/>`;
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
    for (let i = 0; i < 140; i++) {
      const x = r() * 1080, y = r() * 1250, big = r() > 0.92;
      s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${big ? 2.6 : 1.2 + r()}" fill="#e9f0ff" opacity="${(0.2 + r() * 0.7).toFixed(2)}"/>`;
    }
    return s + "</svg>";
  };

  PL.bg = function (el, seed) {
    el.innerHTML = `${PL.stars(seed)}<div class="beam"></div>
      <div class="mhalo"></div><div class="mdisk"><b style="left:40px;top:58px;width:120px;height:80px;transform:rotate(-20deg)"></b><b style="left:120px;top:140px;width:90px;height:70px;transform:rotate(15deg)"></b><b style="left:70px;top:160px;width:50px;height:36px"></b><i style="left:168px;top:70px;width:16px;height:16px"></i><i style="left:60px;top:132px;width:12px;height:12px"></i><i style="left:190px;top:190px;width:22px;height:22px"></i><i style="left:112px;top:40px;width:10px;height:10px"></i><i style="left:140px;top:110px;width:8px;height:8px"></i></div>
      ${PL.moonCity(seed)}`;
  };
})();
