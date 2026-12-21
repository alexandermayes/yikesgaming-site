// Checks the built site: every local link, script, stylesheet, image and anchor target exists; every page has a
// lang, a viewport and (unless noindex) a canonical URL and an og:image that exists; every WoW icon a page names is in
// assets/wow/icons. For search: every page that isn't noindex has its own title, a description, a canonical URL that
// is its own address, structured data that parses, and a line in sitemap.xml. No network. Exit 1 on any miss.
//   node tools/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { namedIcons, iconDir } from './wow-icons.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skipDirs = new Set(['.git', 'node_modules', 'src', 'tools', '.github', '.claude', '.21st']);
const pages = walk(root).filter((f) => f.endsWith('.html'));
const problems = [];
const origin = 'https://yikesgaming.com';
const sitemap = new Set([...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const titles = new Map();   // title -> the first page that used it
const indexable = new Set();

for (const file of pages) {
  const rel = '/' + path.relative(root, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const noindex = /name="robots" content="[^"]*noindex/.test(html);
  if (!/<html[^>]*\blang="/.test(html)) problems.push(`${rel}: no lang on <html>`);
  if (!/name="viewport"/.test(html)) problems.push(`${rel}: no viewport meta`);
  if (!noindex && !/rel="canonical"/.test(html)) problems.push(`${rel}: no canonical link`);
  if (!noindex) {
    const url = origin + rel.replace(/index\.html$/, '');
    indexable.add(url);
    const canonical = (html.match(/rel="canonical" href="([^"]+)"/) || [])[1];
    if (canonical && canonical !== url) problems.push(`${rel}: canonical is ${canonical}, expected ${url}`);
    if (!sitemap.has(url)) problems.push(`${rel}: not in sitemap.xml (run node tools/build.mjs)`);
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    if (!title.trim()) problems.push(`${rel}: no title`);
    else if (titles.has(title)) problems.push(`${rel}: same title as ${titles.get(title)}`);
    else titles.set(title, rel);
    if (title.length > 65) problems.push(`${rel}: title is ${title.length} characters, and search results cut it near 60`);
    const description = (html.match(/name="description" content="([^"]*)"/) || [])[1] || '';
    if (!description.trim()) problems.push(`${rel}: no meta description`);
    else if (description.length > 200) problems.push(`${rel}: meta description is ${description.length} characters, and search results cut it near 160`);
  }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { problems.push(`${rel}: structured data does not parse (${e.message})`); }
  }
  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|data:|javascript:|\/\/)/.test(url) || /['+]/.test(url)) continue;
    if (url.startsWith('#')) { if (url.length > 1 && !ids.has(url.slice(1))) problems.push(`${rel}: anchor ${url} has no target`); continue; }
    const clean = url.replace(/[?#].*$/, '');
    if (!clean) continue;
    const target = clean.startsWith('/') ? path.join(root, clean) : path.resolve(path.dirname(file), clean);
    const candidates = clean.endsWith('/') ? [path.join(target, 'index.html')] : [target, path.join(target, 'index.html')];
    if (!candidates.some((c) => fs.existsSync(c))) problems.push(`${rel}: ${url} does not exist`);
  }
  for (const m of html.matchAll(/property="og:image" content="https:\/\/yikesgaming\.com([^"]+)"/g)) {
    if (!fs.existsSync(path.join(root, m[1]))) problems.push(`${rel}: og:image ${m[1]} does not exist`);
  }
}
for (const url of sitemap) if (!indexable.has(url)) problems.push(`sitemap.xml: ${url} is not a page search engines may list`);
for (const sheet of fs.readdirSync(path.join(root, 'assets/css')).filter((f) => f.endsWith('.css'))) {
  const css = fs.readFileSync(path.join(root, 'assets/css', sheet), 'utf8');
  for (const m of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
    const u = m[1]; if (/^(https?:|data:)/.test(u)) continue;
    if (!fs.existsSync(path.join(root, u.replace(/[?#].*$/, '')))) problems.push(`${sheet}: ${u} does not exist`);
  }
}
// Scripts name their own files too: the pieces must be where the scenes and the puppets look for them.
for (const piece of ['scenes/sets.json', ...['camp', 'lake', 'climb-wide', 'climb-tall'].flatMap((n) => [`scenes/set-${n}.webp`, `scenes/set-${n}-s.webp`]), 'scenes/camp-hearth.webp', 'scenes/climb-bing.webp', 'scenes/climb-beti.webp', 'scenes/lake-sail.webp', 'scenes/lake-hull.webp', 'puppets/bing.webp', 'puppets/bing-turn.webp', 'puppets/beti.webp', 'puppets/parts.json']) {
  if (!fs.existsSync(path.join(root, 'assets', piece))) problems.push(`assets/${piece} does not exist, and a scene's script loads it`);
}
for (const [name, page] of namedIcons()) {
  if (!fs.existsSync(path.join(iconDir, name + '.jpg'))) problems.push(`/${page}: WoW icon ${name} is not in assets/wow/icons (run node tools/wow-icons.mjs)`);
}
if (problems.length) { problems.forEach((p) => console.error(p)); process.exit(1); }
console.log(`check: ${pages.length} pages, all links, anchors, assets and og images resolve; ${indexable.size} pages are ready for search`);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    if (skipDirs.has(d.name)) return [];
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}
