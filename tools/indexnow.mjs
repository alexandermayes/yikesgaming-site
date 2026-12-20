// Tells Bing and the other IndexNow search engines which pages changed, so they fetch them now and not on their next
// crawl. Google doesn't take part in IndexNow; it reads sitemap.xml.
//
//   node tools/indexnow.mjs                    send every page in sitemap.xml
//   node tools/indexnow.mjs <url> <url>        send these pages
//   node tools/indexnow.mjs --since <commit>   send the pages that changed since that commit (none: nothing sent). It compares the
//                                              page fingerprints in src/lastmod.json, not the sitemap: the sitemap only has
//                                              the day, so a second change on the same day doesn't show in it
//   --wait   first wait, up to ten minutes, until the live copies of those pages match this build (GitHub Pages has published)
//   --dry    print what would be sent
//
// The key is indexNowKey in src/site.json. The build writes it to <key>.txt at the site's root, which is how a search
// engine checks that the ping came from the site. It is public on purpose.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const origin = 'https://yikesgaming.com';
const key = JSON.parse(fs.readFileSync(path.join(root, 'src', 'site.json'), 'utf8')).indexNowKey;
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const sinceAt = args.indexOf('--since');
const since = sinceAt >= 0 ? args[sinceAt + 1] : null;
const given = args.filter((a, i) => a.startsWith('https://') && i !== sinceAt + 1);

const locs = (text) => [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').replace(/\r\n/g, '\n');
const all = locs(sitemap);
const pages = JSON.parse(fs.readFileSync(path.join(root, 'src', 'lastmod.json'), 'utf8'));   // page path -> { hash, date }

let urls = given.length ? given : all;
if (!given.length && since) {
  try {
    const was = JSON.parse(execFileSync('git', ['show', `${since}:src/lastmod.json`], { cwd: root, encoding: 'utf8' }));
    urls = Object.keys(pages).filter((p) => !was[p] || was[p].hash !== pages[p].hash).map((p) => origin + p);
  } catch { console.log(`couldn't compare with ${since}, so every page is sent`); }
}
const strangers = urls.filter((u) => !all.includes(u));
if (strangers.length) { console.error(`not in sitemap.xml: ${strangers.join(', ')}`); process.exit(1); }
if (!urls.length) { console.log('no page changed, nothing to send'); process.exit(0); }

if (flag('--wait')) {
  const until = Date.now() + 10 * 60 * 1000;
  let live = false;
  while (!live && Date.now() < until) {
    try {
      const get = (url) => fetch(`${url}?t=${Date.now()}`, { cache: 'no-store' }).then((r) => (r.ok ? r.text() : ''));
      const [keyFile, ...html] = await Promise.all([`${origin}/${key}.txt`, ...urls].map(get));
      // The same fingerprint tools/build.mjs takes of each page.
      const hashes = html.map((t) => crypto.createHash('sha256').update(t.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16));
      live = keyFile.trim() === key && urls.every((u, i) => hashes[i] === pages[u.slice(origin.length)].hash);
    } catch { /* the site was unreachable for a moment: try again */ }
    if (!live) await new Promise((r) => setTimeout(r, 15000));
  }
  console.log(live ? 'the live site matches this build' : 'the live site still differs after ten minutes; sending anyway');
}

console.log(`${flag('--dry') ? 'would send' : 'sending'} ${urls.length} page${urls.length === 1 ? '' : 's'}:\n  ${urls.join('\n  ')}`);
if (flag('--dry')) process.exit(0);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(origin).host, key, keyLocation: `${origin}/${key}.txt`, urlList: urls }),
});
// 200: accepted. 202: accepted, the key file is still being checked. Anything else is a refusal.
if (res.status !== 200 && res.status !== 202) { console.error(`IndexNow answered ${res.status}: ${(await res.text()).slice(0, 300)}`); process.exit(1); }
console.log(`IndexNow answered ${res.status}${res.status === 202 ? ' (accepted; it is still checking the key file)' : ''}`);
