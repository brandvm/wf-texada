// Puts the changes someone sent into the list.
//   node scripts/apply-changes.mjs message.txt [--dry-run]
//   pbpaste | node scripts/apply-changes.mjs [--dry-run]
// A value that has changed since they edited it is reported, not overwritten.
import fs from 'node:fs';
import { apply, fromText } from '../src/lib/changes.ts';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const input = args.find((a) => !a.startsWith('--'));
const file = new URL('../src/data/pages.json', import.meta.url);
const list = JSON.parse(fs.readFileSync(file, 'utf8'));
const sent = fromText(fs.readFileSync(input ?? 0, 'utf8'));
const { pages, done, conflicts } = apply(list.pages, sent);
console.log(`Changes from ${sent.by || 'someone'}, ${sent.date}. Their list: ${sent.list}, ours: ${list.version}.`);
for (const d of done) console.log(`  ${dry ? 'would change' : 'changed'}  ${d}`);
for (const c of conflicts) console.log(`  CONFLICT  ${c}`);
if (!dry && done.length) {
  fs.writeFileSync(file, JSON.stringify({ version: new Date().toISOString().slice(0, 10), pages }, null, 1) + '\n');
}
console.log(`${done.length} ${dry ? 'to change' : 'changed'}, ${conflicts.length} conflicts.`);
