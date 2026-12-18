// Checks every Big Yikes surface against the design rules a script can read (DESIGN.md has the rest).
//
//   node tools/design-check.mjs            the website, plus HQ, the raid tool and the addon when they sit beside this repo
//   node tools/design-check.mjs --list     also print what was allowed, and why
//
// What it fails on:
//   a raw colour outside design/tokens.json                (rule: values live in one place)
//   text under 14px                                         (rule 5)
//   uppercase labels, gradients on a control, side stripes  (rule 3)
//   in HQ and the raid tool: a duration that isn't a token  (rule 12)
//   in the addon: a colour that isn't one of the tokens or a game colour
// A line that has to break a rule says so on the line: add "design-ok: <why>" in a comment there.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const home = path.resolve(root, '..');
const list = process.argv.includes('--list');
const tokens = JSON.parse(fs.readFileSync(path.join(root, 'design', 'tokens.json'), 'utf8'));
const hexes = new Set(tokens.groups.flatMap(([, v]) => Object.values(v)).filter((v) => /^#[0-9a-f]{6}$/i.test(v)).map((v) => v.slice(1).toUpperCase()));

const walk = (dir, keep, skip = /node_modules|[\\/]\.git|[\\/]dist[\\/]|[\\/]Libs[\\/]|[\\/]libs[\\/]/) => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
  const p = path.join(dir, d.name);
  return skip.test(p) ? [] : d.isDirectory() ? walk(p, keep, skip) : keep.test(d.name) ? [p] : [];
});
const generated = /(^|[\\/])(tokens|brand|shell|shared-tokens|shared-brand|shared-shell)\.css$|Tokens\.lua$/;

const problems = [], allowed = [];
const say = (file, n, what, line) => {
  const where = `${path.relative(home, file).replace(/\\/g, '/')}:${n}`;
  if (/design-ok:/.test(line)) { allowed.push(`${where}: ${line.match(/design-ok:\s*([^*]*)/)[1].trim()}`); return; }
  problems.push(`${where}: ${what}\n    ${line.trim().slice(0, 150)}`);
};

function css(file, { timings }) {
  const text = fs.readFileSync(file, 'utf8');
  let inComment = false;
  text.split(/\r?\n/).forEach((raw, i) => {
    // Comments may explain a colour; only the rules themselves are checked. A "design-ok:" note is read from the whole line.
    let line = raw;
    if (inComment) { const end = line.indexOf('*/'); if (end < 0) return; line = line.slice(end + 2); inComment = false; }
    line = line.replace(/\/\*.*?\*\//g, '');
    const open = line.indexOf('/*'); if (open >= 0) { line = line.slice(0, open); inComment = true; }
    if (!line.trim()) return;
    const at = (what) => say(file, i + 1, what, raw);
    // A mask only reads how opaque a colour is, so black in one is not a colour choice.
    const paint = line.replace(/url\([^)]*\)/g, '').replace(/mask(-image)?:[^;]*;?/g, '');
    if (/#[0-9a-f]{3,8}\b/i.test(paint) || /\brgba?\(/.test(paint)) at('a raw colour: use a token, or add one to design/tokens.json');
    for (const m of [...line.matchAll(/font-size:\s*(\.\d+|\d+(?:\.\d+)?)(rem|px)\b/g), ...line.matchAll(/font:\s*[^;]*?\s(\.\d+|\d+(?:\.\d+)?)(rem|px)(?=\/|\s)/g)]) {
      const px = m[2] === 'rem' ? parseFloat(m[1]) * 16 : parseFloat(m[1]);
      if (px < 14) at(`text at ${px}px: 14px is the smallest (rule 5)`);
    }
    if (/text-transform:\s*uppercase/.test(line)) at('uppercase text (rule 3)');
    if (/border-(left|right|inline-start|inline-end):\s*([2-9]|\d\d)px/.test(line) && !/transparent/.test(line)) at('a side stripe (rule 3)');
    if (/box-shadow:[^;]*inset\s+-?[2-9]px\s+0(px)?\s+0(px)?\s/.test(line)) at('a side stripe drawn with a shadow (rule 3)');
    if (timings) for (const m of line.matchAll(/(?:transition|animation)[^;]*?(?<![\w.-])(\d+(?:\.\d+)?)(ms|s)\b/g)) at(`a duration of ${m[1]}${m[2]}: use --t-control, --t-sheet or --t-reveal (rule 12)`);
  });
}

// The addon: colours appear as |cffRRGGBB text codes, "RRGGBB" strings and 0-1 triples. Triples are too easy to confuse with
// sizes, so the addon keeps every colour in Tokens.lua and Style.lua; only hex is searched for elsewhere.
function lua(file) {
  const text = fs.readFileSync(file, 'utf8');
  text.split(/\r?\n/).forEach((raw, i) => {
    const code = raw.replace(/--(?!\[\[).*$/, '');
    for (const m of code.matchAll(/\|c[fF]{2}([0-9a-fA-F]{6})|["']#?([0-9a-fA-F]{6})["']/g)) {
      const hex = (m[1] || m[2]).toUpperCase();
      if (!hexes.has(hex)) say(file, i + 1, `the colour ${hex} is not in design/tokens.json`, raw);
    }
  });
}

const sets = [
  ['website', walk(path.join(root, 'assets', 'css'), /\.css$/), { timings: false }],
  ['HQ', walk(path.join(home, 'hq', 'longhouse', 'static'), /\.css$/), { timings: true }],
  ['raid tool', walk(path.join(home, 'raid', 'src', 'web'), /\.css$/), { timings: true }],
];
const seen = [];
for (const [name, files, opts] of sets) {
  const mine = files.filter((f) => !generated.test(f));
  if (!mine.length) continue;
  mine.forEach((f) => css(f, opts)); seen.push(`${name} ${mine.length} stylesheets`);
}
css(path.join(root, 'assets', 'css', 'brand.css'), { timings: true });
css(path.join(root, 'design', 'shell.css'), { timings: true });
const addon = walk(path.join(home, 'addon'), /\.lua$/).filter((f) => !generated.test(f) && !/[\\/](tests|bridge|server|node_modules)[\\/]|Data\.lua$|RaidsData\.lua$/.test(f));
// An addon checkout from before it drew with the design system (no Style.lua) is not read: every colour in it would fail.
if (addon.length && fs.existsSync(path.join(home, 'addon', 'BigYikesCore', 'Style.lua'))) { addon.forEach(lua); seen.push(`addon ${addon.length} Lua files`); }
else if (addon.length) seen.push('addon skipped (it is not on the design system yet)');

if (list && allowed.length) console.log('allowed:\n  ' + allowed.join('\n  '));
if (problems.length) { console.error(problems.join('\n')); console.error(`\ndesign-check: ${problems.length} to fix`); process.exit(1); }
console.log(`design-check: ${seen.join(', ')}, the shared base styles and the menu follow the rules (${allowed.length} allowed by a note)`);
