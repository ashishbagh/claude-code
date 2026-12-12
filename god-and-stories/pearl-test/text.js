// Renders the on-screen text as transparent 1080x1920 PNG layers (Hindi font: Tiro Devanagari Hindi, OFL).
const { chromium } = require('playwright');
const layers = {
  brand: `<div class="brand">✦ God and Stories ✦</div>`,
  line1: `<div class="l1">माँ सीता का दिया हार…</div>`,
  line2: `<div class="l2">तोड़ क्यों दिया?</div>`,
};
const css = `
@font-face{font-family:Tiro;src:url(tiro-devanagari-hindi-devanagari-400-normal.woff2)}
@font-face{font-family:Tiro;src:url(tiro-devanagari-hindi-latin-400-normal.woff2)}
html,body{margin:0;width:1080px;height:1920px;background:transparent;font-family:Tiro,serif}
div{position:absolute;left:0;right:0;text-align:center}
.brand{top:150px;font-size:40px;letter-spacing:6px;color:#f1d9a0;text-shadow:0 2px 12px rgba(0,0,0,.9)}
.l1{top:1060px;font-size:66px;color:#fff3dc;text-shadow:0 0 18px rgba(0,0,0,.95),0 0 40px rgba(0,0,0,.8)}
.l2{top:1150px;font-size:96px;color:#ffd27a;text-shadow:0 0 16px rgba(0,0,0,.95),0 0 46px rgba(0,0,0,.85),0 0 30px rgba(255,190,90,.35)}`;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [name, html] of Object.entries(layers)) {
    require('fs').writeFileSync('_t.html', `<html><head><style>${css}</style></head><body>${html}</body></html>`);
    await p.goto('file://' + process.cwd() + '/_t.html'); await p.evaluate(() => document.fonts.ready);
    await p.screenshot({ path: `text_${name}.png`, omitBackground: true });
  }
  await b.close(); require('fs').unlinkSync('_t.html');
})();
