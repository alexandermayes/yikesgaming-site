// WoW game icons for the guild's WoW pages. One source, one folder, so every page uses the same art.
// Source: Wowhead's icon set (https://www.wowhead.com/forever), files at wow.zamimg.com/images/wow/icons/large/<name>.jpg
// Saved in: assets/wow/icons/<name>.jpg (56 x 56). Pages name an icon by its Wowhead name in double quotes.
//
//   node tools/wow-icons.mjs                     fetch every icon a page names that the repo lacks; list files no page uses
//   node tools/wow-icons.mjs --check             no network: exit 1 if a page names an icon that is not in the repo
//   node tools/wow-icons.mjs --find "Starfall"   search Wowhead's Forever database and print the icon name of each hit
//   node tools/wow-icons.mjs --add spell_nature_starfall inv_misc_note_01     fetch icons by name
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'assets', 'wow', 'icons');
const CDN = 'https://wow.zamimg.com/images/wow/icons/large/';
const SEARCH = 'https://www.wowhead.com/forever/search/suggestions-template?q=';
const skipDirs = new Set(['.git', 'node_modules', 'src', 'tools', '.github', '.claude', '.21st']);
// Every WoW icon name starts with one of these words. A quoted string of that shape in a page is an icon.
export const ICON_NAME = /"((?:inv|spell|ability|classicon|achievement|trade|ui|artifactability)_[a-z0-9_-]+)"/g;
const ICON_PATH = /\/assets\/wow\/icons\/([a-z0-9_-]+)\.jpg/g; // an icon written out as a file path in plain HTML

export const iconDir = dir;
export function namedIcons() {
  const names = new Map();
  for (const file of walk(root).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(file, 'utf8');
    if (!html.includes('/assets/wow/icons/')) continue;
    for (const re of [ICON_NAME, ICON_PATH]) for (const m of html.matchAll(re)) names.set(m[1], path.relative(root, file).replace(/\\/g, '/'));
  }
  return names;
}
const have = () => new Set(fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.jpg')).map((f) => f.slice(0, -4)) : []);

async function fetchIcon(name) {
  if (!/^[a-z0-9_-]+$/.test(name)) throw new Error(`not an icon name: ${name}`);
  const res = await fetch(CDN + name + '.jpg');
  const type = res.headers.get('content-type') || '';
  if (!res.ok || !type.startsWith('image/jpeg')) throw new Error(`${name}: Wowhead answered ${res.status} ${type}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 200 || buf[0] !== 0xff || buf[1] !== 0xd8) throw new Error(`${name}: not a JPEG`);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, name + '.jpg'), buf);
  return buf.length;
}

async function main() {
  const [mode, ...rest] = process.argv.slice(2);
  if (mode === '--find') {
    const res = await fetch(SEARCH + encodeURIComponent(rest.join(' ')), { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) throw new Error(`Wowhead search answered ${res.status}`);
    const hits = ((await res.json()).results || []).filter((x) => x.icon);
    if (!hits.length) console.log('No hits with an icon.');
    for (const x of hits) console.log(`${x.icon.padEnd(44)} ${x.typeName} ${x.id}: ${x.name}`);
    return;
  }
  const names = namedIcons(), got = have();
  const missing = mode === '--add' ? rest : [...names.keys()].filter((n) => !got.has(n));
  if (mode === '--check') {
    missing.forEach((n) => console.error(`${names.get(n)}: icon ${n} is not in assets/wow/icons (run node tools/wow-icons.mjs)`));
    if (missing.length) process.exit(1);
    console.log(`wow-icons: ${names.size} icons named, all in the repo`);
    return;
  }
  let failed = 0;
  for (const n of missing) {
    try { console.log(`fetched ${n} (${await fetchIcon(n)} bytes)`); } catch (e) { failed++; console.error(String(e.message || e)); }
    await new Promise((r) => setTimeout(r, 120));
  }
  const unused = [...have()].filter((n) => !names.has(n) && !(mode === '--add' && rest.includes(n)));
  if (unused.length) console.log(`not named by any page: ${unused.join(', ')}`);
  console.log(`wow-icons: ${names.size} named, ${missing.length - failed} fetched, ${failed} failed`);
  if (failed) process.exit(1);
}

function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    if (skipDirs.has(e.name)) return [];
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
