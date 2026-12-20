// Writes the shared Big Yikes design files from one source.
//
//   node tools/tokens.mjs           write this repo's files, plus HQ's and Raid's copies when those repos sit beside this one
//   node tools/tokens.mjs --check   fail if any file that exists differs from what this would write
//
// design/tokens.json   -> assets/css/tokens.css (here), hq/longhouse/static/tokens.css, raid/src/web/styles/shared-tokens.css,
//                         addon/BigYikesCore/Tokens.lua
// assets/css/brand.css -> hq/longhouse/static/brand.css, raid/src/web/styles/shared-brand.css (the website's copy is the original)
// design/shell.css     -> hq/longhouse/static/shell.css, raid/src/web/styles/shared-shell.css (the menu; the website has none)
// assets/fonts/*       -> hq/longhouse/static/fonts/, raid/src/web/public/fonts/
// logo-wordmark-small  -> hq/longhouse/static/, raid/src/web/public/brand/
//
// Every generated text file opens with a hash of its own body, so each repo can prove its copy is untouched without this one.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const home = path.resolve(root, '..');
const check = process.argv.includes('--check');
const tokens = JSON.parse(fs.readFileSync(path.join(root, 'design', 'tokens.json'), 'utf8'));

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';
const FONTS = ['archivo-wide-latin.woff2', 'archivo-wide-latin-ext.woff2', 'source-sans-3-latin.woff2', 'source-sans-3-latin-ext.woff2', 'OFL-Archivo.txt', 'OFL-SourceSans3.txt'];

const CHEVRON = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23${tokens.groups.flatMap(([, v]) => Object.entries(v)).find(([k]) => k === 'muted')[1].slice(1)}' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

// The tick on a pressed toggle. It is a mask, so it takes the text's colour.
const TICK = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 12l5 5l10 -10'/%3E%3C/svg%3E")`;

const face = (family, weight, file, range, dir) =>
  `@font-face { font-family: "${family}"; font-style: normal; font-weight: ${weight}; font-display: swap; src: url("${dir}${file}") format("woff2"); unicode-range: ${range}; }`;

function css(fontDir) {
  const out = [
    '/* Fonts: SIL Open Font License, texts beside the files. The latin-ext files load only when a name needs them. */',
    face('Archivo Wide', '600 900', 'archivo-wide-latin.woff2', LATIN, fontDir),
    face('Archivo Wide', '600 900', 'archivo-wide-latin-ext.woff2', EXT, fontDir),
    face('Source Sans 3', '200 900', 'source-sans-3-latin.woff2', LATIN, fontDir),
    face('Source Sans 3', '200 900', 'source-sans-3-latin-ext.woff2', EXT, fontDir),
    '/* Local stand-ins, sized to match, so text does not jump when the fonts arrive. */',
    '@font-face { font-family: "Archivo Wide Fallback"; src: local("Arial Bold"), local("Arial-BoldMT"); size-adjust: 127.8%; ascent-override: 68.7%; descent-override: 16.4%; line-gap-override: 0%; }',
    '@font-face { font-family: "Source Sans Fallback"; src: local("Arial"), local("ArialMT"); size-adjust: 92.8%; ascent-override: 110.3%; descent-override: 43.1%; line-gap-override: 0%; }',
    '',
    ':root {',
    '  color-scheme: dark;',
  ];
  for (const [note, values] of tokens.groups) {
    out.push(`  /* ${note} */`);
    for (const [k, v] of Object.entries(values)) out.push(`  --${k}: ${v};`);
  }
  out.push('  /* The arrow on a select and on a row that opens, in --muted */', `  --icon-chevron: ${CHEVRON};`);
  out.push('  /* The tick on a pressed toggle, as a mask */', `  --icon-tick: ${TICK};`);
  out.push('}', '');
  return out.join('\n');
}

// The addon's copy: colours as WoW wants them (0 to 1, and the bare hex for text codes), and spaces and sizes as numbers.
function lua() {
  const out = ['-- A global, so both guild addons read the one table: Style.lua in Big Yikes Core, and Big Yikes Essentials, which needs Core.', 'BigYikesTokens = {', '  -- r, g, b, hex'];
  const numbers = [];
  for (const [, values] of tokens.groups) for (const [k, v] of Object.entries(values)) {
    const name = /^[a-z][a-z0-9]*$/.test(k) ? k : `["${k}"]`;
    const hex = /^#([0-9A-F]{6})$/i.exec(v)?.[1].toUpperCase(), px = /^(\d+)px$/.exec(v)?.[1];
    if (hex) out.push(`  ${name} = { ${[0, 2, 4].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(', ')}, "${hex}" },`);
    else if (px && !k.startsWith('rail')) numbers.push(`  ${name} = ${px},`);
  }
  return [...out, '  -- pixels', ...numbers, '}', ''].join('\n');
}

const stamp = (what, body, [open, close] = ['/*', ' */']) => {
  const hash = crypto.createHash('sha256').update(body).digest('hex').slice(0, 16);
  return `${open} Big Yikes shared ${what} v${tokens.version}. Generated by tools/tokens.mjs in yikesgaming-site. Don't edit a copy. body:${hash}${close}\n${body}`;
};

const read = (...p) => fs.readFileSync(path.join(root, ...p));
const jobs = [];
const add = (file, data, repo) => { if (fs.existsSync(repo)) jobs.push({ file, data: Buffer.from(data) }); };
const text = (...p) => read(...p).toString().replace(/\r\n/g, '\n');
const hq = path.join(home, 'hq'), raid = path.join(home, 'raid'), addon = path.join(home, 'addon');

add(path.join(root, 'assets/css/tokens.css'), stamp('tokens', css('/assets/fonts/')), root);
add(path.join(hq, 'longhouse/static/tokens.css'), stamp('tokens', css('/static/fonts/')), path.join(hq, 'longhouse/static'));
add(path.join(raid, 'src/web/styles/shared-tokens.css'), stamp('tokens', css('/fonts/')), path.join(raid, 'src/web/styles'));
for (const [what, from, name] of [['base styles', 'assets/css/brand.css', 'brand'], ['menu', 'design/shell.css', 'shell']]) {
  add(path.join(hq, `longhouse/static/${name}.css`), stamp(what, text(from)), path.join(hq, 'longhouse/static'));
  add(path.join(raid, `src/web/styles/shared-${name}.css`), stamp(what, text(from)), path.join(raid, 'src/web/styles'));
}
add(path.join(hq, 'longhouse/static/logo-wordmark-small.webp'), read('assets/brand/logo-wordmark-small.webp'), path.join(hq, 'longhouse/static'));
add(path.join(raid, 'src/web/public/brand/logo-wordmark-small.webp'), read('assets/brand/logo-wordmark-small.webp'), path.join(raid, 'src/web/public/brand'));
// The addon takes its copy once it draws with the design system (it has Style.lua). An older checkout is left alone.
add(path.join(addon, 'BigYikesCore/Tokens.lua'), stamp('tokens', lua(), ['--', '']), path.join(addon, 'BigYikesCore/Style.lua'));
for (const f of FONTS) {
  add(path.join(hq, 'longhouse/static/fonts', f), read('assets/fonts', f), path.join(hq, 'longhouse/static'));
  add(path.join(raid, 'src/web/public/fonts', f), read('assets/fonts', f), path.join(raid, 'src/web/public'));
}

let drift = 0;
for (const { file, data } of jobs) {
  const name = path.relative(home, file).replace(/\\/g, '/');
  const now = fs.existsSync(file) ? fs.readFileSync(file) : null;
  const same = now && (/\.(css|txt|lua)$/.test(file) ? now.toString().replace(/\r\n/g, '\n') === data.toString().replace(/\r\n/g, '\n') : now.equals(data));
  if (same) continue;
  if (check) { drift++; console.error(`drift: ${name} (run node tools/tokens.mjs)`); continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
  console.log(`wrote ${name}`);
}
if (drift) process.exit(1);
if (check) console.log(`tokens: ${jobs.length} files match design/tokens.json`);
