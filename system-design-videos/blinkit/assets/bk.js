/* Design Blinkit – small deterministic 2D motion kit (SVG + DOM), driven from LC.drive(t). */
window.BK = (function () {
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  const div = (cls, html, parent, style = {}) => {
    const d = document.createElement("div");
    if (cls) d.className = cls;
    if (html != null) d.innerHTML = html;
    Object.assign(d.style, style);
    if (parent) parent.appendChild(d);
    return d;
  };
  const svg = (host, w, h) => el("svg", { width: w, height: h, viewBox: `0 0 ${w} ${h}` }, host);
  const ptAt = (path, f) => { const L = path.getTotalLength(); return path.getPointAtLength(L * Math.max(0, Math.min(1, f))); };
  // draw a path progressively (0..1)
  const reveal = (path, f) => { const L = path.getTotalLength(); path.style.strokeDasharray = `${L} ${L}`; path.style.strokeDashoffset = L * (1 - Math.max(0, Math.min(1, f))); };
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // deterministic

  /** City map: rounded blocks separated by roads; returns {svg, w, h}. */
  const city = (host, w, h, { cols = 6, rows = 6, road = 22, seed = 1 } = {}) => {
    const s = svg(host, w, h);
    el("rect", { x: 0, y: 0, width: w, height: h, rx: 30, fill: "#1b2340" }, s);
    const cw = (w - road) / cols, ch = (h - road) / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = rnd(seed * 100 + r * cols + c);
      const fill = k < 0.12 ? "#183d2c" : k < 0.18 ? "#17304d" : "#252e52";   // park / water / buildings
      el("rect", { x: road + c * cw, y: road + r * ch, width: cw - road, height: ch - road, rx: 12, fill }, s);
    }
    return { svg: s, w, h, cw, ch, road };
  };

  /** Fireworks burst: n particles from (x,y), progress k in 0..1. */
  const burst = (host, x, y, color, n = 18) => {
    const d = div("bk-fw", null, host, { left: x + "px", top: y + "px" });
    const ps = [];
    for (let i = 0; i < n; i++) { const p = document.createElement("i"); p.style.background = color; p.style.color = color; d.appendChild(p); ps.push(p); }
    return (k) => {
      ps.forEach((p, i) => {
        const a = (i / n) * Math.PI * 2, r = 220 * Math.sin(Math.min(1, k) * Math.PI / 2);
        p.style.transform = `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r + 60 * k * k}px)`;
        p.style.opacity = k <= 0 || k >= 1 ? 0 : (1 - k);
      });
    };
  };

  const mmss = (sec) => { sec = Math.max(0, Math.round(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`; };
  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };

  return { el, div, svg, ptAt, reveal, rnd, city, burst, mmss, set };
})();
