// node render.js <page.html> <out.mp4|stills-dir> [--stills t1,t2,...] [--fps 24]
// Loads the page in headless Chromium, calls renderFrame(t) for every frame and pipes JPEGs to ffmpeg.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path');

(async () => {
  const [page_, outp, ...rest] = process.argv.slice(2);
  const opt = {}; for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = rest[i + 1];
  const fps = +(opt.fps || 24);
  const timing = JSON.parse(fs.readFileSync(path.join(__dirname, 'timing.json')));
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.goto('file://' + path.resolve(page_));
  await page.evaluate(async j => { window.setTiming(j); await window.ready; }, timing);
  const grab = async t => {
    const b64 = await page.evaluate(t => { window.renderFrame(t); return document.getElementById('out').toDataURL('image/jpeg', 0.95).split(',')[1]; }, t);
    return Buffer.from(b64, 'base64');
  };
  if (opt.stills) {
    fs.mkdirSync(outp, { recursive: true });
    for (const t of opt.stills.split(',').map(Number)) fs.writeFileSync(path.join(outp, `f_${t.toFixed(2)}.jpg`), await grab(t));
  } else {
    const n = Math.round(timing.duration * fps);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', outp + '.part.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      const buf = await grab(i / fps);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 120 === 0) console.log(`frame ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg ' + c))));
    fs.renameSync(outp + '.part.mp4', outp);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
