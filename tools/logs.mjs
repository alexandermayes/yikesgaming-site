// Reads the guild's public logs on Warcraft Logs and writes the raid facts in content/guild.json: which bosses are down, how
// close the others are, and which specs were in the newest raid. Boss names, dates and spec counts only, never a player's name.
//
//   node tools/logs.mjs          read the logs and update content/guild.json (then run node tools/build.mjs)
//   node tools/logs.mjs --dry    print what would change
//
// Needs WCL_CLIENT_ID and WCL_CLIENT_SECRET in the environment (a free API client from the Warcraft Logs profile page).
// This repo is public: never write either value in a file here.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'https://forever.warcraftlogs.com', GUILD = 841572, ZONE = 3002, TZ = 'America/Los_Angeles';
const CLASSES = ['Druid', 'Hunter', 'Mage', 'Paladin', 'Priest', 'Rogue', 'Shaman', 'Warlock', 'Warrior'];
const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/guild.json');
const { WCL_CLIENT_ID: id, WCL_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) { console.error('Set WCL_CLIENT_ID and WCL_CLIENT_SECRET first.'); process.exit(1); }

const auth = await fetch('https://www.warcraftlogs.com/oauth/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'client_credentials' }), headers: { Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') } });
if (!auth.ok) { console.error(`Warcraft Logs refused the API client (HTTP ${auth.status}).`); process.exit(1); }
const token = (await auth.json()).access_token;
async function ask(query, variables) {
  const r = await fetch(HOST + '/api/v2/client', { method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Warcraft Logs: HTTP ${r.status} ${JSON.stringify(j.errors || '').slice(0, 300)}`);
  return j.data;
}

const day = ms => new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'long', day: 'numeric' }).format(ms);
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const spaced = s => s.replace(/([a-z])([A-Z])/g, '$1 $2');

const base = await ask(`query($g:Int!,$z:Int!){ worldData { zone(id:$z) { name encounters { id name } } } gameData { classes { name specs { name } } } guildData { guild(id:$g) { name } } }`, { g: GUILD, z: ZONE });
// Every guild log, not only the ones filed under this raid: Warcraft Logs files a whole night under one raid, so a night with
// Onyxia and Hyjal in it can be filed under Onyxia's Lair. Pulls are kept by boss below. HQ's raidfacts.py reads the same way.
const reports = [];
for (let page = 1, more = true; more && page < 20; page++) {
  const r = (await ask(`query($g:Int!,$p:Int!){ reportData { reports(guildID:$g, limit:25, page:$p) { has_more_pages data { code startTime fights { id encounterID kill startTime bossPercentage } } } } }`, { g: GUILD, p: page })).reportData.reports;
  reports.push(...r.data); more = r.has_more_pages;
}
const { zone } = base.worldData, pulls = new Map(), ours = new Set(zone.encounters.map(e => e.id));
let newest = null;
for (const r of reports) for (const x of r.fights || []) {
  if (!ours.has(x.encounterID)) continue;      // trash, and bosses from another raid on the same night
  const at = r.startTime + x.startTime, b = pulls.get(x.encounterID) || { best: 100 };
  if (x.kill) b.down = Math.min(b.down ?? Infinity, at); else b.best = Math.min(b.best, x.bossPercentage ?? 100);
  pulls.set(x.encounterID, b);
  if (x.kill && (!newest || at > newest.at)) newest = { at, code: r.code, fight: x.id };
}
if (!newest) { console.error(`No kills in ${zone.name} yet. Nothing changed.`); process.exit(1); }

const bosses = zone.encounters.map((e, i) => {
  const b = pulls.get(e.id);
  return { n: String(i + 1), name: e.name, state: b?.down ? 'Down' : b ? 'In progress' : 'Not yet', note: b?.down ? day(b.down) : b ? `Best pull, ${Math.max(1, Math.round(b.best))}% left` : '' };
});
// A pull that ends at 100% isn't close to anything, so that boss is never named as the closest kill.
const close = zone.encounters.filter(e => pulls.get(e.id) && !pulls.get(e.id).down && Math.round(pulls.get(e.id).best) < 100).sort((a, b) => pulls.get(a.id).best - pulls.get(b.id).best)[0];

// Specs in the newest kill, by class. Counts only: the names in the answer are dropped here.
const d = await ask('query($c:String!,$f:[Int]){ reportData { report(code:$c) { playerDetails(fightIDs:$f) } } }', { c: newest.code, f: [newest.fight] });
const had = {}, seen = d.reportData.report.playerDetails.data.playerDetails; let size = 0;
for (const group of Object.values(seen)) for (const p of group) {
  const spec = spaced(p.specs?.[0]?.spec || ''); if (!spec) continue;
  had[p.type] ??= {}; had[p.type][spec] = (had[p.type][spec] || 0) + 1; size++;
}
const classes = CLASSES.map(name => {
  const all = base.gameData.classes.find(c => c.name === name).specs.map(s => spaced(s.name)), mine = had[name] || {};
  const missing = all.filter(s => !mine[s]);
  return { name, icon: 'classicon_' + name.toLowerCase(), had: list(all.filter(s => mine[s]).map(s => `${mine[s]} ${s}`)) || 'None', missing: list(missing) || 'None' };
});

const was = fs.readFileSync(file, 'utf8'), guild = JSON.parse(was);
Object.assign(guild, {
  raidNow: zone.name, raidTotal: String(bosses.length), raidDown: String(bosses.filter(b => b.state === 'Down').length),
  raidClose: close ? close.name : '', raidClosePct: close ? `${Math.max(1, Math.round(pulls.get(close.id).best))}%` : '',
  raidBosses: bosses, logsUrl: `${HOST}/guild/id/${GUILD}`, logsDate: day(newest.at), raidClasses: classes,
  raidSizeThen: String(size), raidTanks: String(seen.tanks?.length || 0), raidHealers: String(seen.healers?.length || 0), raidDamage: String(seen.dps?.length || 0),
});
const now = JSON.stringify(guild, null, 2) + '\n';
console.log(`${zone.name}: ${guild.raidDown} of ${guild.raidTotal} down, newest kill ${guild.logsDate}${close ? `, closest ${close.name} at ${guild.raidClosePct}` : ''}. ${size} players in that raid.`);
if (process.argv.includes('--dry')) console.log(JSON.stringify({ bosses, classes }, null, 1));
else if (now !== was) { fs.writeFileSync(file, now); console.log('wrote content/guild.json'); } else console.log('nothing new');
