// node helmholtz/figures/build.mjs [only…]: makes every figure of the Sensations of Tone, and measures what it claims over a grid of its states.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
const here = dirname(fileURLToPath(import.meta.url));
// In the book's own repository the figures are at its root; in the run folder, under manuscripts/.
const out = existsSync(join(here, '../../../work.yaml')) ? join(here, '../../../figures') : join(here, '../../../manuscripts/helmholtz-tone/figures');
const src = join(here, 'made'); mkdirSync(src, { recursive: true }); mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const helpers = readFileSync(join(here, '../../figkit/helpers.js'), 'utf8'); const geo = readFileSync(join(here, 'wave.js'), 'utf8');
const parts = ['chapter1.js', 'chapter2.js', 'chapter8.js'].flatMap((f) => { try { return readFileSync(join(here, f), 'utf8').split(/^\/\/== /m).slice(1); } catch { return []; } }).map((p) => [p.slice(0, p.indexOf('\n')).trim(), p.slice(p.indexOf('\n') + 1)]);
const plates = {}; const told = new Map(); let states = 0; let claims = 0;
const say = (...w) => { const k = w.slice(0, 3).join(' '); if (!told.has(k)) told.set(k, [0, w.slice(3).join(' ')]); told.get(k)[0] += 1; };
for (const [id, code] of parts) {
  if (only.length && !only.includes(id)) continue;
  let F; try { F = vm.runInNewContext(`${helpers}\n${geo}\n${code}\nFIGURE`, { console }); } catch (e) { say(id, String(e), ''); continue; }
  plates[id] = F.plates.map((q) => q.id);
  const [w, h] = F.size;
  const grid = Object.entries(F.parameters).reduce((list, [k, q]) => list.flatMap((s) => (q.type === 'enum' ? q.values : q.step === 1 && q.max - q.min < 7 ? Array.from({ length: q.max - q.min + 1 }, (_, i) => q.min + i) : [0, 0.25, 0.5, 0.75, 1].map((f) => q.min + (q.max - q.min) * f)).map((v) => ({ ...s, [k]: v }))), [{}]);
  for (const s of [F.defaults, ...grid]) {
    states += 1;
    const p = F.spec.place(s); const st = JSON.stringify(s);
    const n = F.spec.measure(p, s);
    for (const [name, a, b, tol = 1e-6] of F.spec.claims?.(p, s, n) ?? []) { claims += 1; if (!(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)))) say(id, 'is not so:', name, a, b, st); }
    F.spec.seen = (q, [x, y]) => { if (x < 5 || x > w - 5 || y < 12 || y > h - 1) say(id, 'letter out', q, Math.round(x), Math.round(y), st); };
    if (/NaN|undefined|Infinity/.test(F.draw(s))) say(id, 'a value is missing', '', st);
    for (const t of Object.values(F.text)) { const q = F.say(s, t); if (/NaN|undefined|Infinity/.test(q)) say(id, 'words', t.lang, q, st); if (q.length > 135) say(id, 'long words', t.lang, q.length, q); if (/NaN|undefined|Infinity/.test(JSON.stringify(F.rows(s, t)))) say(id, 'rows', t.lang, JSON.stringify(F.rows(s, t)), st); }
  }
  const file = join(src, `${id}.js`); writeFileSync(file, code);
  execFileSync('node', [join(here, '../../figkit/make.mjs'), file, out, join(here, 'wave.js')], { stdio: ['ignore', 'ignore', 'inherit'] });
}
if (!only.length) writeFileSync(join(here, 'plates.json'), JSON.stringify(plates, null, 1));
for (const [k, v] of told) console.log('!!', k, '|', ...v);
console.log(`${Object.keys(plates).length} figures; ${claims} claims measured in ${states} states; ${told.size} kinds of problem`);
