// Every prototype check, several at a time: pnpm check:all
// Needs the dev server (pnpm dev). One line each, with its time; a failed
// check prints its output. Names after it run only those: pnpm check:all nav forms
// nav and guide watch motion, so they run alone, at the end.
import { spawn } from 'node:child_process';
const ALONE = ['check:nav', 'check:guide', 'check:home', 'check:solutions'];
const ALL = ['check', 'check:style-guide', 'check:snapshot', 'check:drift', 'check:states', 'check:forms', 'check:rings', 'screens', ...ALONE];
const want = process.argv.slice(2);
const list = want.length ? ALL.filter((n) => want.includes(n) || want.includes(n.replace('check:', ''))) : ALL;
const t0 = Date.now();
let bad = 0;
const run = (name) => new Promise((done) => {
  const t = Date.now();
  let out = '';
  const p = spawn('pnpm', ['-s', name]);
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (out += d));
  p.on('close', (code) => {
    console.log(`${code ? 'FAILED' : 'ok    '} ${String(Math.round((Date.now() - t) / 1000)).padStart(4)}s  ${name}`);
    if (code) { bad++; console.log(out.trim().split('\n').slice(-25).join('\n')); }
    done();
  });
});
const queue = list.filter((n) => !ALONE.includes(n));
await Promise.all([1, 2, 3].map(async () => { for (let n; (n = queue.shift()); ) await run(n); }));
for (const n of list.filter((x) => ALONE.includes(x))) await run(n);
console.log(`${list.length - bad} of ${list.length} passed in ${Math.round((Date.now() - t0) / 1000)}s`);
process.exitCode = bad ? 1 : 0;
