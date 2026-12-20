// Reads and writes content/guild.json for tools/logs.mjs and tools/raid-numbers.mjs. A write replaces only the facts it is given
// and leaves every other line as it was typed, so a raid update never reflows the photo lists.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/guild.json');
const read = () => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

export const readFacts = () => JSON.parse(read());

// Returns the names of the facts that changed. With dry, nothing is written.
export function writeFacts(facts, { dry = false } = {}) {
  let text = read();
  const was = JSON.parse(text), changed = Object.keys(facts).filter((k) => JSON.stringify(was[k]) !== JSON.stringify(facts[k]));
  for (const key of changed) {
    if (!(key in was)) throw new Error(`content/guild.json has no "${key}"`);
    // A top-level fact runs from its own line to the next line that starts a fact, or to the closing brace.
    const at = text.indexOf(`\n  ${JSON.stringify(key)}: `) + 1, rest = text.slice(at), end = rest.search(/,?\n(?:  "|\}\s*$)/);
    text = text.slice(0, at) + `  ${JSON.stringify(key)}: ${JSON.stringify(facts[key], null, 2).replace(/\n/g, '\n  ')}` + rest.slice(end);
  }
  if (JSON.stringify(JSON.parse(text)) !== JSON.stringify({ ...was, ...facts })) throw new Error('content/guild.json would not read back the same; nothing written');
  if (changed.length && !dry) fs.writeFileSync(file, text);
  return changed;
}
