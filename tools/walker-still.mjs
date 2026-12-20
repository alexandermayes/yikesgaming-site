// Takes Bing's still for the climb (assets/scenes/climb-bing.webp) from his puppet, standing with his staff and his lantern, so the page
// shows the same Bing before the puppets arrive and where there is no WebGL. Beti's still still comes from the master (climb-scene.mjs).
// Needs the site served on :4180 and Playwright from the raid tool. From a worktree, set BY_HOME. Then: node tools/walker-still.mjs
import path from 'node:path'; import fs from 'node:fs'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const home = process.env.BY_HOME || path.resolve(import.meta.dirname, '../..'), out = path.resolve(import.meta.dirname, '../assets/scenes');
// The still's box in the puppet's own units: climb.js puts the still's (330, 838) where the puppet's feet are (290, 900).
const BOX = [-40, 62, 700, 880], W = 445, H = 560, BIG = 1400;
const { chromium } = createRequire(pathToFileURL(path.join(home, 'raid/package.json')))('playwright');
const b = await chromium.launch({ args: process.platform === 'win32' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : [] });
const p = await b.newPage({ viewport: { width: BIG, height: Math.round(BIG * BOX[3] / BOX[2]) } });
await p.route('**/walker-still', r => r.fulfill({ contentType: 'text/html', body: `<body style="margin:0"><script>window.BYSite={motionOK:true,ambient(){},pop(){}}</script><script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><script src="/assets/js/puppet.js"></script><script src="/assets/js/mascots.js"></script><div id="s" style="position:relative;width:${BIG}px"></div>` }));
await p.goto('http://localhost:4180/walker-still');
const url = await p.evaluate(async ([BOX, W, H, BIG]) => {
  const s = document.getElementById('s'), m = await BYMascots.make('bing', 'stand', { scene: s, box: BOX }); m.idle = false;
  s.append(m.canvas); m.canvas.style.width = BIG + 'px'; m.size(BIG);
  await new Promise(r => setTimeout(r, 1600));
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; x.imageSmoothingQuality = 'high'; x.drawImage(m.canvas, 0, 0, W, H);
  return c.toDataURL('image/webp', 0.86);
}, [BOX, W, H, BIG]);
fs.writeFileSync(path.join(out, 'climb-bing.webp'), Buffer.from(url.split(',')[1], 'base64')); console.log('climb-bing.webp', Math.round(url.length * 0.75 / 1024) + ' KB');
await b.close();
