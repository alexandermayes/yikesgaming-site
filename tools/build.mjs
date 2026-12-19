// Builds the site's pages from src/ into the repo root, where GitHub Pages serves them as plain files.
//
//   node tools/build.mjs          write every page
//   node tools/build.mjs --check  build in memory and fail if any committed page differs from its source
//
// Sources: src/pages/<path>.html becomes <path>.html at the root. Inside a source:
//   <!--@include name-->   pastes src/partials/name.html (partials may use the same placeholders)
//   {{guild.key}}          a fact from content/guild.json
//   {{site.key}}           a value from src/site.json (for example the assets cache version)
//   <!--@each guild.list-->...{{item.key}}...<!--@end-->   repeats for each item; inside it, <!--@item.key-->...<!--@/item-->
//                          is kept only when that item has the key. <!--@if guild.key--> and <!--@unless guild.key--> work on facts.
//   {{page.path}}          this page's URL path, such as /valheim/
// The header partial's nav gets aria-current="page" on the link whose href equals the page path.
//
// The build also writes two files for search engines and AI assistants:
//   sitemap.xml   every page that isn't noindex, each with the date it last changed. src/lastmod.json remembers a
//                 fingerprint of each built page and the day that fingerprint changed, so a date only moves when the
//                 page does, and building twice gives the same files.
//   llms.txt      the guild's facts as plain text, from src/llms.txt (same placeholders as a page; {{page.updated}} is
//                 the day the home page last changed).
//   <key>.txt     the IndexNow key from src/site.json. Bing reads it to confirm tools/indexnow.mjs speaks for this site.
// Never edit the generated root pages by hand: the mod-pin workflow fails when they drift from their sources.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = path.join(root, 'src');
const guild = JSON.parse(fs.readFileSync(path.join(root, 'content', 'guild.json'), 'utf8'));
const site = JSON.parse(fs.readFileSync(path.join(src, 'site.json'), 'utf8'));
const check = process.argv.includes('--check');

// Pages are written with plain \n line endings. On Windows, git checks the sources out with \r\n, and a page built
// from them would carry \r\n into the next commit, so every file is read through this.
function read(file) { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); }

const pages = walk(path.join(src, 'pages')).filter((f) => f.endsWith('.html'));
const partials = new Map();
function partial(name) {
  if (!partials.has(name)) {
    const file = path.join(src, 'partials', name + '.html');
    if (!fs.existsSync(file)) throw new Error(`unknown partial "${name}" (${file})`);
    partials.set(name, read(file).replace(/\n$/, ''));
  }
  return partials.get(name);
}

// escape: how a list item's value is written. Pages get HTML escaping; llms.txt is plain text and gets the value as is.
function render(text, vars, depth = 0, escape = esc) {
  if (depth > 10) throw new Error('include nesting too deep');
  text = text.replace(/<!--@include ([a-z0-9-]+)-->/g, (_, name) => render(partial(name), vars, depth + 1, escape));
  const has = (scope, key) => { const v = vars[scope][key]; return Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== '' && v !== false; };
  text = text.replace(/<!--@each (guild|site)\.([A-Za-z0-9_]+)-->([\s\S]*?)<!--@end-->/g, (m, scope, key, body) => {
    const list = vars[scope][key];
    if (!Array.isArray(list)) throw new Error(`${scope}.${key} is not a list`);
    return list.map((item) => body.replace(/<!--@item\.([A-Za-z0-9_]+)-->([\s\S]*?)<!--@\/item-->/g, (mm, f, part) => (item[f] ? part : '')).replace(/\{\{item\.([A-Za-z0-9_]+)\}\}/g, (mm, f) => {
      if (item[f] === undefined) throw new Error(`no ${f} on an item of ${scope}.${key}`);
      return escape(item[f]);
    })).join('');
  });
  text = text.replace(/<!--@(if|unless) (guild|site)\.([A-Za-z0-9_]+)-->([\s\S]*?)<!--@end-->/g, (m, kind, scope, key, body) => (has(scope, key) === (kind === 'if') ? body : ''));
  return text.replace(/\{\{(guild|site|page)\.([A-Za-z0-9_]+)\}\}/g, (m, scope, key) => {
    const v = vars[scope][key];
    if (v === undefined) throw new Error(`no value for ${m}`);
    return String(v);
  });
}

function esc(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// aria-current on the nav link for this page. The header partial writes the links without it. A page inside a section
// (the Hall of Fame under /valheim/) marks the section's link with aria-current="true", which looks the same.
function markCurrent(html, pagePath) {
  if (pagePath === '/') return html;
  const needle = `<a href="${pagePath}">`;   // the header partial writes plain links, so this must stay an exact match
  const navStart = html.indexOf('<nav class="site-nav"');
  const navEnd = html.indexOf('</nav>', navStart);
  if (navStart < 0 || navEnd < 0) return html;
  const nav = html.slice(navStart, navEnd);
  if (nav.includes(needle)) return html.slice(0, navStart) + nav.replace(needle, `<a href="${pagePath}" aria-current="page">`) + html.slice(navEnd);
  const parent = [...nav.matchAll(/<a href="(\/[a-z0-9-]+\/)">/g)].map(m => m[1]).find(h => pagePath.startsWith(h));
  if (!parent) return html;
  return html.slice(0, navStart) + nav.replace(`<a href="${parent}">`, `<a href="${parent}" aria-current="true">`) + html.slice(navEnd);
}

const origin = 'https://yikesgaming.com';
const stateFile = path.join(src, 'lastmod.json');
const before = fs.existsSync(stateFile) ? JSON.parse(read(stateFile)) : {};
// The day in Pacific time, the guild's clock, as YYYY-MM-DD (the en-CA date format).
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
const lastmod = {};   // page path -> { hash, date }, for the pages search engines may list

let drift = 0;
function emit(rel, text) {
  const out = path.join(root, rel);
  if (check) {
    const current = fs.existsSync(out) ? read(out) : null;
    if (current !== text) { drift++; console.error(`drift: ${rel} differs from its source (run node tools/build.mjs)`); }
  } else {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, text);
    console.log(`wrote ${rel}`);
  }
}

for (const file of pages) {
  const rel = path.relative(path.join(src, 'pages'), file);
  const pagePath = '/' + rel.replace(/\\/g, '/').replace(/index\.html$/, '');
  const vars = { guild, site, page: { path: pagePath } };
  const html = markCurrent(render(read(file), vars), pagePath);
  emit(rel, html);
  if (/name="robots" content="[^"]*noindex/.test(html)) continue;
  const hash = crypto.createHash('sha256').update(html).digest('hex').slice(0, 16);
  const was = before[pagePath];
  if (was && was.hash === hash) lastmod[pagePath] = was;
  else if (check) { drift++; console.error(`drift: ${rel} changed since its sitemap date was set (run node tools/build.mjs)`); lastmod[pagePath] = was || { hash, date: today }; }
  else lastmod[pagePath] = { hash, date: today };
}

const listed = Object.keys(lastmod).sort();
emit('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + listed.map((p) => `  <url><loc>${origin}${p}</loc><lastmod>${lastmod[p].date}</lastmod></url>\n`).join('') + '</urlset>\n');
emit('llms.txt', render(read(path.join(src, 'llms.txt')), { guild, site, page: { path: '/llms.txt', updated: lastmod['/'].date } }, 0, String));
emit(site.indexNowKey + '.txt', site.indexNowKey);
emit('src/lastmod.json', JSON.stringify(Object.fromEntries(listed.map((p) => [p, lastmod[p]])), null, 2) + '\n');

if (check) {
  if (drift) process.exit(1);
  console.log(`check: ${pages.length} pages, sitemap.xml and llms.txt match their sources`);
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });
}
