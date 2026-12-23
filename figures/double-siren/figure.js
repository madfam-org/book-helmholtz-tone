// The upper box of the double siren is turned by its handle; the puffs of the two discs part and meet, and the partial tones vanish in turn.
// No dependency: the figure's folder is all it needs. Made from its source by the edition's figure kit.
(() => {
  'use strict';

  // ---- Drawing: each function returns a piece of SVG, as text. The live figure and its still plates use the same ones. ----

  const SANS = "Seravek, 'Gill Sans Nova', Ubuntu, Calibri, 'DejaVu Sans', sans-serif";
  const SERIF = "Charter, 'Bitstream Charter', 'Sitka Text', Cambria, 'Iowan Old Style', Georgia, serif";
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const at = (v) => String(Math.round(v * 100) / 100);
  const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== false).map(([k, v]) => ` ${k}="${esc(typeof v === 'number' ? at(v) : v)}"`).join('');
  const tag = (name, o, inside) => `<${name}${attrs(o)}${inside === undefined ? ' /' : ''}>${inside === undefined ? '' : `${inside}</${name}>`}`;
  const line = (x1, y1, x2, y2, o = {}) => tag('line', { x1, y1, x2, y2, stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const circle = (cx, cy, r, o = {}) => tag('circle', { cx, cy, r, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const path = (d, o = {}) => tag('path', { d, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.2, ...o });
  const poly = (points, o = {}) => path(`M ${points.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, o);
  /** `s` is marked-up text already: plain words go through `esc` first. */
  const text = (x, y, s, o = {}) => tag('text', { x, y, 'font-family': SANS, 'font-size': 14, fill: 'currentColor', ...o }, s);
  const QUIET = '#5d6470';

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

  /** How much later the second puff comes, as a part of the interval: nothing when they fall together again. */
  const late = (part) => { const q = ((part % 1) + 1) % 1; return q < 0.005 || q > 0.995 ? 0 : q; };
  const force = (v, all, none) => (v > 0.995 ? all : v < 0.005 ? none : num(v));
  const FIGURE = GEO({
    about: 'The upper box of the double siren is turned by its handle; the puffs of the two discs part and meet, and the partial tones vanish in turn.',
    size: [360, 250],
    title: { en: 'The double siren', 'es-MX': 'La sirena doble' },
    sliders: [{ key: 'handle', min: 0, max: 360, step: 2.5, at: 0, en: 'Handle turned, in degrees', 'es-MX': 'Giro de la manivela, en grados', tell: (v) => num(v, 1) }],
    place(s) {
      const O = [88, 92]; const box = s.handle / 3; const part = box / 30;
      return { O, box, part, W: [191, 92], hand: polar([191, 92], 90 - s.handle, 17), force: (k) => Math.abs(Math.cos(Math.PI * k * part)) };
    },
    measure: (p) => ({ box: p.box, part: p.part, f: [1, 2, 3, 4].map((k) => p.force(k)) }),
    claims(p, s, n) {
      const zeros = (k) => { let z = 0; const f = (h) => Math.cos((Math.PI * k * h) / 90); for (let h = 0; h < 360; h += 0.5) if (f(h + 0.13) * f(h + 0.63) < 0) z += 1; return z; };
      return [['three turns of the handle, one turn of the box', p.box * 3, s.handle, 1e-9], ...[1, 2, 3, 4].map((k) => [`partial ${k} vanishes so often in one turn`, zeros(k), 4 * k, 0]), ...(s.handle === 90 ? [['a right angle: together again', n.f[0], 1, 1e-9]] : [])];
    },
    put: () => ({}),
    draw(p, s) {
      const holes = (r, turn, o) => Array.from({ length: 12 }, (_, i) => circle(...polar(p.O, 90 - 30 * i - turn, r), 4.2, o));
      const X = (t) => 40 + 34 * t; const shift = ((p.part % 1) + 1) % 1;
      const italic = (x, y, q) => text(x, y, q, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 16, 'text-anchor': 'middle' });
      const plain = (x, y, q) => text(x, y, q, { 'font-family': SERIF, 'font-size': 15, 'text-anchor': 'middle' });
      return [
        circle(...p.O, 80, { 'stroke-width': 1.6 }), circle(...p.O, 60, THIN), holes(70, 0, {}), tag('g', {}, circle(...p.O, 58, { 'stroke-width': 1.6 })), holes(46, p.box, { fill: 'currentColor' }),
        seg(polar(p.O, 90, 58), polar(p.O, 90, 80), DOTS), seg(p.O, polar(p.O, 90 - p.box, 38), { 'stroke-width': 1.4 }), spot(p.O, 2.6),
        plain(p.O[0] - 62, p.O[1] + 72, 'a₀'), plain(p.O[0] - 14, p.O[1] + 20, 'a₁'),
        circle(...p.W, 20, { 'stroke-width': 1.4 }), seg([p.O[0], p.O[1] - 58], [p.W[0], p.W[1] - 20], THIN), seg([p.O[0], p.O[1] + 58], [p.W[0], p.W[1] + 20], THIN), seg(p.W, p.hand, { 'stroke-width': 3, 'stroke-linecap': 'round' }), spot(p.hand, 4), plain(p.W[0] + 28, p.W[1] + 26, 'e'), plain(p.W[0] + 28, p.W[1] - 14, 'd'),
        seg([240, 140], [348, 140], THIN), [1, 2, 3, 4].map((k) => { const x = 256 + 26 * (k - 1); const h = 104 * p.force(k); return poly([[x - 7, 140], [x - 7, 140 - Math.max(0.8, h)], [x + 7, 140 - Math.max(0.8, h)], [x + 7, 140]], { fill: 'currentColor', stroke: 'none' }) + text(x, 158, k, { 'font-size': 13, 'text-anchor': 'middle' }); }), seg([240, 36], [348, 36], DOTS),
        [204, 240].map((y) => seg([40, y], [346, y], THIN)), Array.from({ length: 10 }, (_, i) => i).map((i) => [X(i) <= 346 ? seg([X(i), 204], [X(i), 190], { 'stroke-width': 4 }) : '', X(i + shift) <= 346 ? seg([X(i + shift), 240], [X(i + shift), 226], { 'stroke-width': 4 }) : '', seg([X(i), 204], [X(i), 226], { ...DOTS, opacity: 0.5 })]),
        italic(18, 203, 'g'), italic(18, 239, 'g'),
      ];
    },
    say: {
      en: (n) => `The box has turned ${num(n.box, 1)}°. ${late(n.part) ? `The puffs come ${num(late(n.part))} of an interval later.` : 'The puffs fall together.'} ${n.f[0] > 0.995 && n.f[1] > 0.995 ? 'The prime and the Octave have all their force.' : `Of their force, the prime has ${force(n.f[0], 'all', 'none')} and the Octave ${force(n.f[1], 'all', 'none')}.`}`,
      'es-MX': (n) => `La caja giró ${num(n.box, 1)}°. ${late(n.part) ? `Los soplos llegan ${num(late(n.part))} de intervalo después.` : 'Los soplos caen juntos.'} ${n.f[0] > 0.995 && n.f[1] > 0.995 ? 'El fundamental y la octava tienen toda su fuerza.' : `De su fuerza, el fundamental tiene ${force(n.f[0], 'toda', 'nada')} y la octava, ${force(n.f[1], 'toda', 'nada')}.`}`,
    },
    table: { en: ['Handle, in degrees', 'Prime', 'Second partial', 'Third partial', 'Fourth partial'], 'es-MX': ['Manivela, en grados', 'Fundamental', 'Segundo parcial', 'Tercer parcial', 'Cuarto parcial'] },
    rows: () => [0, 15, 22.5, 30, 45, 67.5, 90].map((h) => [num(h, 1), ...[1, 2, 3, 4].map((k) => num(Math.abs(Math.cos((Math.PI * k * h) / 90))))]),
    summary: {
      en: 'Instead of the perspective view, fig. 56 of the book, a plan. The outer ring is the lower box a₀, which stands still, with the twelve holes that give g. The inner ring is the upper box a₁, also with twelve, and the handle d on the small wheel e turns it: three turns for one. Below, the puffs of the two boxes in time. At the right, the force of the first four partial tones, against the dotted line of the greatest. After half a right angle of the handle the puffs fall midway: 1 and 3 vanish, 2 and 4 are whole. In one turn of the handle the prime vanishes 4 times, the others 8, 12 and 16 times.',
      'es-MX': 'En vez de la vista en perspectiva, fig. 56 del libro, un plano. El anillo de afuera es la caja inferior a₀, que está quieta, con los doce agujeros que dan g. El de adentro es la caja superior a₁, también con doce, y la mueve la manivela d de la rueda pequeña e: tres vueltas por una. Abajo, los soplos de las dos cajas en el tiempo. A la derecha, la fuerza de los primeros cuatro parciales, contra la línea punteada de la mayor. Tras medio ángulo recto de la manivela los soplos caen a la mitad: 1 y 3 desaparecen, 2 y 4 están enteros. En una vuelta de la manivela el fundamental desaparece 4 veces, y los otros 8, 12 y 16.',
    },
    plates: [
      ['together', { handle: 0 }, 'In place of fig. 56, a plan. The puffs of both boxes fall together, and all the partial tones are whole.', 'En lugar de la fig. 56, un plano. Los soplos de las dos cajas caen juntos, y todos los parciales están enteros.'],
      ['half-a-right-angle', { handle: 45 }, 'The handle has made half a right angle, and the box a sixth of one. The prime and the third partial vanish; the Octave stays.', 'La manivela ha dado medio ángulo recto, y la caja un sexto de uno. El fundamental y el tercer parcial desaparecen; la octava queda.'],
      ['a-quarter', { handle: 22.5 }, 'The handle has made a quarter of a right angle. The Octave vanishes, and the prime is still there.', 'La manivela ha dado un cuarto de ángulo recto. La octava desaparece, y el fundamental sigue ahí.'],
    ],
  });

  // ---- The channel. The same shape as `acceptFigureChannel` in the figure kit, in plain JavaScript. ----

  function acceptFigureChannel(scope, handlers) {
    const listener = (event) => {
      const { data, source, ports } = event;
      if (source !== scope.parent || ports.length !== 1) return;
      if (data?.type !== 'nauta-press:figure-channel' || data.protocol !== 1) return;
      scope.removeEventListener('message', listener);
      const port = ports[0];
      const send = (method, params) => port.postMessage({ jsonrpc: '2.0', method, params });
      const channel = {
        resize: (params) => send('host:resize', params),
        stateChanged: (params) => send('figure:stateChanged', params),
        captureReady: (params) => send('figure:captureReady', params),
        navigateRef: (params) => send('host:navigateRef', params),
      };
      port.onmessage = ({ data: message }) => {
        if (message?.jsonrpc !== '2.0') return;
        if (message.method === 'figure:init') handlers.onInit(message.params, channel);
        else if (message.method === 'figure:setState') handlers.onSetState(message.params, channel);
      };
    };
    scope.addEventListener('message', listener);
  }

  // ---- What every figure of these editions shares: controls, steps, motion and the report to the page. ----

  const root = document.documentElement;
  const drawing = document.getElementById('drawing');
  const controls = document.getElementById('controls');
  // What the figure says of its state, in the reader's language. A plate serves every language, so it carries letters and no words.
  const said = document.createElement('p');
  said.id = 'said';
  if (FIGURE.says) drawing.after(said);
  const state = { ...FIGURE.defaults };
  let lang = root.lang in FIGURE.text ? root.lang : Object.keys(FIGURE.text)[0];
  let t = FIGURE.text[lang];
  let still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let capturing = false;
  let channel = null;
  let playing = 0;
  let frame = 0;
  const widgets = [];

  const top = (key) => (FIGURE.max?.[key] ? FIGURE.max[key](state) : Infinity);
  function settle() {
    for (const key of Object.keys(FIGURE.max ?? {})) state[key] = Math.min(state[key], top(key));
  }

  function draw(seen = state, phase = 1) {
    drawing.innerHTML = FIGURE.draw(seen, t, phase, FIGURE.from);
    drawing.setAttribute('aria-label', FIGURE.say(state, t));
    if (FIGURE.says) said.textContent = FIGURE.say(state, t);
  }

  function show() {
    draw();
    for (const w of widgets) w();
  }

  function report(announce) {
    channel?.stateChanged({
      params: { ...state },
      tableRows: FIGURE.rows(state, t),
      ...(announce ? { liveAnnouncement: FIGURE.say(state, t) } : {}),
    });
  }

  /** Moves to a new state: at once, or drawing what lies between when the reader has not asked for stillness. */
  function go(changes, announce = true) {
    const before = { ...state };
    Object.assign(state, changes);
    settle();
    cancelAnimationFrame(frame);
    const glide = (FIGURE.glide ?? []).filter((k) => typeof state[k] === 'number' && before[k] !== state[k]);
    if (still || capturing || glide.length === 0) show();
    else {
      for (const w of widgets) w();
      const start = performance.now();
      const long = FIGURE.glideMs ?? 700;
      const tick = (now) => {
        // The first frame can carry a time from just before the start: a motion never goes back beyond where it began.
        const p = Math.min(1, Math.max(0, now - start) / long);
        const e = 1 - (1 - p) ** 3;
        const seen = { ...state };
        for (const k of glide) seen[k] = before[k] + (state[k] - before[k]) * e;
        draw(p < 1 ? seen : state, p);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    report(announce);
  }

  function stop() {
    clearInterval(playing);
    playing = 0;
  }

  const el = (name, props = {}, ...inside) => {
    const e = Object.assign(document.createElement(name), props);
    e.append(...inside);
    return e;
  };

  const MAKE = {
    range(c) {
      const words = el('span');
      const input = el('input', { type: 'range', min: String(c.min), step: String(c.step ?? 1) });
      input.oninput = () => { stop(); cancelAnimationFrame(frame); state[c.key] = Number(input.value); settle(); show(); report(false); };
      input.onchange = () => report(true);
      widgets.push(() => {
        input.max = String(Math.min(c.max ?? Infinity, top(c.key)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t, state);
        input.setAttribute('aria-valuetext', c.value ? c.value(t, state) : String(state[c.key]));
      });
      return el('label', { className: 'range' }, words, input);
    },
    select(c) {
      const words = el('span');
      const input = el('select');
      input.onchange = () => { stop(); go({ [c.key]: input.value, ...(c.also ?? {}) }); };
      widgets.push(() => {
        const list = c.options(t);
        if (input.options.length !== list.length || input.options[0].textContent !== list[0][1]) input.replaceChildren(...list.map(([value, label]) => el('option', { value }, label)));
        input.value = String(state[c.key]);
        words.textContent = c.label(t);
      });
      return el('label', {}, words, input);
    },
    check(c) {
      const words = el('span');
      const input = el('input', { type: 'checkbox' });
      input.onchange = () => { stop(); go({ [c.key]: input.checked }); };
      widgets.push(() => { input.checked = state[c.key]; words.textContent = c.label(t); });
      return el('label', {}, input, words);
    },
    steps(c) {
      const back = el('button', { type: 'button' });
      const next = el('button', { type: 'button' });
      const run = el('button', { type: 'button' });
      const count = el('span', { className: 'count' });
      const last = () => Math.min(c.max ?? Infinity, top(c.key));
      back.onclick = () => { stop(); if (state[c.key] > 0) go({ [c.key]: Math.ceil(state[c.key]) - 1 }); };
      next.onclick = () => { stop(); go({ [c.key]: state[c.key] >= last() ? 0 : Math.floor(state[c.key]) + 1 }); };
      run.onclick = () => {
        if (playing) { stop(); show(); report(true); return; }
        const forward = () => {
          if (state[c.key] >= last()) { stop(); show(); report(true); return; }
          go({ [c.key]: Math.floor(state[c.key]) + 1 }, false);
        };
        if (state[c.key] >= last()) go({ [c.key]: 0 }, false);
        playing = setInterval(forward, c.everyMs ?? 1100);
        forward();
      };
      widgets.push(() => {
        back.textContent = c.words(t).back;
        next.textContent = state[c.key] >= last() ? c.words(t).again : c.words(t).next;
        run.textContent = playing ? c.words(t).stop : c.words(t).run;
        back.setAttribute('aria-disabled', String(state[c.key] <= 0));
        run.hidden = still;
        count.textContent = c.words(t).count(state[c.key], last());
      });
      return el('div', { className: 'steps' }, back, next, run, count);
    },
    goto(c) {
      const b = el('button', { type: 'button' });
      b.onclick = () => { const to = c.to(state); if (to) channel?.navigateRef({ targetNodeId: to }); };
      widgets.push(() => { b.hidden = !channel || !c.to(state); b.textContent = c.label(t, state); });
      return b;
    },
  };

  function write() {
    document.title = t.title;
    root.lang = lang;
  }

  controls.append(...FIGURE.controls.map((c) => MAKE[c.type](c)));
  FIGURE.wire?.({ drawing, state, go, stop, show, report: () => report(true), still: () => still });
  write();
  show();

  acceptFigureChannel(window, {
    onInit(params, opened) {
      channel = opened;
      lang = params.locale;
      t = FIGURE.text[lang];
      capturing = params.mode === 'capture';
      still = still || params.reducedMotion === true;
      root.dataset.theme = params.theme;
      Object.assign(state, params.initialParams);
      settle();
      write();
      show();
      channel.resize({ heightPx: document.querySelector('main').scrollHeight });
      report(false);
    },
    onSetState(params) {
      stop();
      go(params.params, !capturing);
      if (capturing && params.stepId) channel.captureReady({ plateId: params.stepId, svgMarkup: new XMLSerializer().serializeToString(drawing) });
    },
  });

})();
