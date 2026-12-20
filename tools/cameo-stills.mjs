// Takes the still pictures of the small mascot drawings (assets/js/cameo.js), so a page without WebGL shows the same thing standing still.
// Needs the site served on :4180 and Playwright from the raid tool. From a worktree, set BY_HOME. Then: node tools/cameo-stills.mjs [name,name]
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const home = process.env.BY_HOME || path.resolve(import.meta.dirname, '../..'), out = path.resolve(import.meta.dirname, '../assets/scenes');
const SIZE = { photo: [960, 575], join: [960, 575], ready: [960, 539], lost: [560, 542] }, only = (process.argv[2] || Object.keys(SIZE).join(',')).split(',');
const { chromium } = createRequire(pathToFileURL(path.join(home, 'raid/package.json')))('playwright');
const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : [] });
for (const n of only) {
  const [w, h] = SIZE[n], p = await b.newPage({ viewport: { width: w, height: h } });
  await p.route('**/cameo-still', r => r.fulfill({ contentType: 'text/html', body: `<body style="margin:0"><script>window.BYSite={motionOK:true,ambient(){},pop(){}}</script><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><script src="/assets/js/puppet.js"></script><script src="/assets/js/mascots.js"></script><script>BYMascots.show=()=>({play(){},busy(){},quiet(){}})</script><div data-cameo="${n}" style="position:relative;width:${w}px;height:${h}px"></div><style>.cameo-live{position:absolute;inset:0}.cameo-live canvas{position:absolute}.cameo-flash,button{display:none}</style><script src="/assets/js/cameo.js"></script>` }));
  await p.goto('http://localhost:4180/cameo-still'); await p.waitForSelector('.cameo-live'); await p.waitForTimeout(1600);
  const url = await p.evaluate(([w, h]) => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; document.querySelectorAll('.cameo-live canvas').forEach(v => { const r = v.getBoundingClientRect(); x.drawImage(v, r.x, r.y, r.width, r.height); }); return c.toDataURL('image/webp', 0.9); }, [w, h]);
  fs.writeFileSync(path.join(out, `cameo-${n}.webp`), Buffer.from(url.split(',')[1], 'base64')); console.log('cameo-' + n + '.webp', Math.round(url.length * 0.75 / 1024) + ' KB'); await p.close();
}
await b.close();
