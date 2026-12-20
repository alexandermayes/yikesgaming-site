// Copies raid progress from Big Yikes HQ's public feed into content/guild.json, so the pages are published with current numbers.
// Browsers already get them from HQ (assets/js/raids.js). This is for search engines and llms.txt readers, who only see the
// published page. .github/workflows/raid-numbers.yml runs it, builds and commits. It needs no key.
//
//   node tools/raid-numbers.mjs          read the feed and update content/guild.json (then run node tools/build.mjs)
//   node tools/raid-numbers.mjs --dry    print what would change
//   --from <file or url>                 read this in place of HQ's feed
//
// The result goes live with nobody looking at it, so every value must have the exact shape HQ writes. Boss and class names must be
// the ones already in guild.json. Anything else stops with an error and changes nothing.
import fs from 'node:fs';
import { readFacts, writeFacts } from './guild-facts.mjs';

const FEED = 'https://hq.yikesgaming.com/public/stats.json', STALE_DAYS = 2;
const args = process.argv.slice(2), dry = args.includes('--dry'), from = args.includes('--from') ? args[args.indexOf('--from') + 1] : FEED;

async function feed() {
  if (!/^https?:/.test(from)) return JSON.parse(fs.readFileSync(from, 'utf8'));
  for (let left = 3; ; left--) {
    try {
      const r = await fetch(from, { cache: 'no-store', signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (left <= 1) throw new Error(`HQ's feed did not answer: ${e.message}`);
      await new Promise((r) => setTimeout(r, 15000));
    }
  }
}

const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
const DAY = new RegExp(`^(${MONTHS}) ([1-9]|[12]\\d|3[01])$`), PULL = /^Best pull, ([1-9]\d?|100)% left$/, SPECS = /^[A-Za-z0-9][A-Za-z0-9 ,]{0,99}$/;
const must = (ok, what) => { if (!ok) throw new Error(`HQ's feed has an odd ${what}; nothing changed`); };
const count = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;

function facts(p, guild) {
  must(count(p.at, 1, 1e11), 'reading time');
  const days = (Date.now() / 1000 - p.at) / 86400;
  if (days > STALE_DAYS) throw new Error(`HQ last read Warcraft Logs ${Math.floor(days)} days ago; look at "raid progress" in HQ's log`);
  must(Array.isArray(p.bosses) && p.bosses.length === guild.raidBosses.length && p.total === p.bosses.length, 'boss list');
  const raidBosses = p.bosses.map((b, i) => {
    const was = guild.raidBosses[i];
    must(b.name === was.name, `boss ${i + 1}`);
    must(typeof b.note === 'string' && { Down: DAY.test(b.note), 'In progress': PULL.test(b.note), 'Not yet': b.note === '' }[b.state] === true, `state for ${was.name}`);
    return { n: was.n, name: was.name, state: b.state, note: b.note };
  });
  must(p.down === raidBosses.filter((b) => b.state === 'Down').length, 'boss count');
  must(DAY.test(p.last) && DAY.test(p.night), 'date');
  const close = p.close ?? null;
  if (close) must(count(close.left, 1, 99) && raidBosses.some((b) => b.name === close.name && b.state === 'In progress'), 'closest boss');
  must(count(p.size, 10, 40) && [p.tanks, p.healers, p.damage].every((n) => count(n, 0, 40)) && p.tanks + p.healers + p.damage === p.size, 'raid size');
  must(Array.isArray(p.classes) && p.classes.length === guild.raidClasses.length, 'class list');
  const raidClasses = p.classes.map((c, i) => {
    const was = guild.raidClasses[i];
    must(c.name === was.name && SPECS.test(c.had) && SPECS.test(c.missing), `class ${i + 1}`);
    return { name: was.name, icon: was.icon, had: c.had, missing: c.missing };
  });
  return {
    raidTotal: String(p.total), raidDown: String(p.down), raidClose: close ? close.name : '', raidClosePct: close ? `${close.left}%` : '', raidBosses,
    logsDate: p.night, logsLast: p.last, raidClasses, raidSizeThen: String(p.size), raidTanks: String(p.tanks), raidHealers: String(p.healers), raidDamage: String(p.damage),
  };
}

// In a GitHub job, a warning also shows on the run's page.
const warn = (text) => console.log((process.env.GITHUB_ACTIONS ? '::warning::' : '') + text);

try {
  const p = (await feed())?.wow?.progress, guild = readFacts();
  if (!p) throw new Error("HQ's feed has no raid progress in it");
  if (p.raid !== guild.raidNow) {
    warn(`HQ follows another raid than ${guild.raidNow}. Nothing changed: publish the new raid by hand (README, tools/logs.mjs).`);
  } else {
    const now = facts(p, guild);
    if (Number(now.raidDown) < Number(guild.raidDown)) warn(`HQ has fewer bosses down (${now.raidDown}) than the page (${guild.raidDown}). Nothing changed.`);
    else {
      const changed = writeFacts(now, { dry });
      console.log(changed.length ? `${dry ? 'would change' : 'changed'}: ${guild.raidNow}, ${now.raidDown} of ${now.raidTotal} down, logs of ${now.logsLast} (${changed.join(', ')})` : 'nothing new');
    }
  }
} catch (e) { console.error(e.message); process.exitCode = 1; }
