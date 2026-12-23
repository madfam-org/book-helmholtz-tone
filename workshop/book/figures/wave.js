// ---- Shared by the figures of the Sensations of Tone: points found from a state, lines told by their letters, and what is measured on them. ----

const RAD = Math.PI / 180;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const inner = (a, b) => a[0] * b[0] + a[1] * b[1];
const outer = (a, b) => a[0] * b[1] - a[1] * b[0];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const unit = (v) => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n]; };
/** From `a`, `d` along the direction `deg`: 0 looks right and 90 looks up. */
const polar = (a, deg, d) => [a[0] + Math.cos(deg * RAD) * d, a[1] - Math.sin(deg * RAD) * d];
/** Where the line through `a` along `u` meets the line through `c` along `v`. */
const cross = (a, u, c, v) => add(a, u, outer(sub(c, a), v) / outer(u, v));
/** The foot of the perpendicular let fall from `q` on the line through `a` along `u`. */
const foot = (q, a, u) => add(a, u, inner(sub(q, a), u) / inner(u, u));
const area = (...c) => Math.abs(c.reduce((sum, a, i) => sum + outer(a, c[(i + 1) % c.length]), 0)) / 2;
const curve = (f, from, to, n = 72) => Array.from({ length: n + 1 }, (_, i) => f(from + ((to - from) * i) / n));
const trace = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')}`, { 'stroke-linejoin': 'round', ...o });
const BOLD = { 'stroke-width': 2.6, 'stroke-linecap': 'round' };
const THIN = { 'stroke-width': 0.8 };
const DOTS = { 'stroke-width': 0.9, 'stroke-dasharray': '3 4' };
const WASH = { fill: 'currentColor', 'fill-opacity': 0.1, stroke: 'none' };
const spot = (a, r = 2.8) => circle(a[0], a[1], r, { fill: 'currentColor', stroke: 'none' });
const seg = (a, b, o = {}) => line(a[0], a[1], b[0], b[1], o);
/** A line with its head at `b`. */
function arrow(a, b, o = {}) {
  const d = far(a, b);
  if (d < 3) return '';
  const u = unit(sub(b, a));
  const h = Math.min(9, d * 0.6);
  const back = add(b, u, -h);
  const n = [-u[1] * h * 0.42, u[0] * h * 0.42];
  return seg(a, back, { 'stroke-width': 2, ...o }) + poly([b, add(back, n), add(back, n, -1)], { fill: 'currentColor', stroke: 'none' });
}
/** The force all round an orbit: a stroke at each place, towards the centre, as long as the force is strong. */
function comb(points, toward, strength, most = 30) {
  const all = points.map(strength); const top = Math.max(...all);
  return tag('g', { opacity: 0.55 }, points.map((q, i) => seg(q, add(q, unit(typeof toward === 'function' ? toward(q) : sub(toward, q)), (most * all[i]) / top), THIN)).join(''));
}
const SIDE = { n: [0, -9], s: [0, 20], e: [13, 6], w: [-13, 6], ne: [11, -6], nw: [-11, -6], se: [12, 18], sw: [-12, 18] };
/** A curve over a level line: `f` in the units of `high`. */
const wave = (f, x0, x1, y, high, o = {}, n = 160) => trace(curve((x) => [x, y - high * f(x)], x0, x1, n), o);
const TAU = Math.PI * 2;
const near = (a, b, t = 0.5) => Math.abs(a - b) <= t;
const num = (v, d = 2) => String(Number(v.toFixed(d)));
/** What a person would say: «is the greatest», not «is 1 of the greatest»; «twice», not «2 times»; a minus, not a hyphen. */
const plain = (q) => q
  .replace(/\b(is|es) 1 (?:of|de) /g, '$1 ').replace(/\bes 1 del /g, 'es igual al ').replace(/\b(is|es) 1 (?:times|veces) /g, '$1 ')
  .replace(/\bis (\d+(?:\.\d+)?) of /g, (m, v) => (v > 1 ? `is ${v} times ` : m)).replace(/\bes (\d+(?:\.\d+)?) de(l)? /g, (m, v, l) => (v > 1 ? `es ${v} veces ${l ? 'el ' : ''}` : m))
  .replace(/(^| )2 times /g, '$1twice ').replace(/(^| )-(?=\d)/g, '$1−');
const LANGS = ['en', 'es-MX'];

function GEO(spec) {
  const sliders = spec.sliders ?? [];
  const steps = spec.steps;
  const keys = [...sliders.map((c) => c.key), ...(steps ? ['step'] : [])];
  const list = [...sliders, ...(steps ? [{ key: 'step', min: 0, max: steps.max, step: 1, at: steps.at ?? steps.max }] : [])];
  const [w, h] = spec.size;
  const words = (lang) => ({ lang, title: spec.title[lang], back: { en: 'Back', 'es-MX': 'Atrás' }[lang], next: { en: 'Next', 'es-MX': 'Siguiente' }[lang], again: { en: 'From the start', 'es-MX': 'Desde el principio' }[lang], run: { en: 'Run', 'es-MX': 'Correr' }[lang], stop: { en: 'Stop', 'es-MX': 'Parar' }[lang], count: (k, n) => `${Math.ceil(k)} / ${n}` });
  function draw(s) {
    const p = spec.place(s);
    const l = (pairs, o = {}) => pairs.split(' ').map((q) => { const [a, b] = q.match(/[A-Za-z]\d?/g); return seg(p[a], p[b], o); }).join('');
    const body = [spec.draw(p, s, l)].flat(3).filter(Boolean);
    const taken = [];
    const put = typeof spec.put === 'function' ? spec.put(p, s) : spec.put;
    for (const [name, want] of Object.entries(put)) {
      if (!p[name] || !want) continue;
      // 'n', [dx, dy], or { at: either, s: the letter when it is not the name, small }
      const { at: side, s: letter = name, small } = typeof want === 'string' || Array.isArray(want) ? { at: want } : want;
      const d = SIDE[side] ?? side;
      const [x, y] = [p[name][0] + d[0], p[name][1] + d[1]];
      if (x < 5 || x > w - 5 || y < 12 || y > h - 1 || taken.some(([a, b]) => Math.abs(a - x) < 11 && Math.abs(b - y) < 13)) continue;
      taken.push([x, y]);
      spec.seen?.(name, [x, y]);
      body.push(text(x, y, letter, { 'font-family': SERIF, 'font-size': small ? 14.5 : 16, 'text-anchor': 'middle' }));
    }
    return body.join('');
  }
  const measured = (s) => spec.measure(spec.place(s), s);
  return {
    spec, about: spec.about, size: spec.size, minHeightPx: Math.ceil((448 * h) / w + 56 + 46 * (sliders.length + (steps ? 1 : 0) + (spec.select ? 1 : 0)) + 8), says: true,
    defaults: { ...Object.fromEntries(list.map((c) => [c.key, c.at])), ...(spec.select ? { [spec.select.key]: spec.select.at } : {}) },
    parameters: { ...Object.fromEntries(list.map((c) => [c.key, { type: 'number', min: c.min, max: c.max, default: c.at, step: c.step ?? 1 }])), ...(spec.select ? { [spec.select.key]: { type: 'enum', values: spec.select.values, default: spec.select.at } } : {}) },
    glide: keys, glideMs: spec.glideMs ?? 700, plateLang: 'en',
    text: Object.fromEntries(LANGS.map((lang) => [lang, words(lang)])),
    draw,
    say: (s, t) => plain(spec.say[t.lang](measured(s), s)),
    rows: (s, t) => { const n = measured(s); const head = spec.table[t.lang]; return spec.rows(n, s, t.lang).map((r) => Object.fromEntries(head.map((q, i) => [q, r[i]]))); },
    controls: [
      ...(spec.select ? [{ type: 'select', key: spec.select.key, label: (t) => spec.select[t.lang][0], options: (t) => spec.select.values.map((v, i) => [v, spec.select[t.lang][i + 1]]) }] : []),
      ...sliders.map((c) => ({ type: 'range', key: c.key, min: c.min, max: c.max, step: c.step ?? 1, label: (t) => c[t.lang], value: (t, s) => (c.tell ? c.tell(s[c.key], t.lang) : String(s[c.key])) })),
      ...(steps ? [{ type: 'steps', key: 'step', max: steps.max, everyMs: steps.everyMs ?? 1300, words: (t) => t }] : []),
    ],
    summary: spec.summary,
    plates: spec.plates.map(([id, params, en, es]) => ({ id, params, label: { en, 'es-MX': es } })),
  };
}
