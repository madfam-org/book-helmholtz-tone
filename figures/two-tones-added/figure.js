// Two simple tones A and B are added height by height; B can be slid along, and the form of the sum changes while its period does not.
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

  const TIMES = { octave: 2, twelfth: 3 };
  const FIGURE = GEO({
    about: 'Two simple tones A and B are added height by height; B can be slid along, and the form of the sum changes while its period does not.',
    size: [360, 262],
    title: { en: 'Two simple tones, added', 'es-MX': 'Dos sonidos simples, sumados' },
    select: { key: 'second', values: ['octave', 'twelfth'], at: 'octave', en: ['The tone B is', 'an Octave above A', 'a Twelfth above A'], 'es-MX': ['El sonido B está', 'una octava sobre A', 'una duodécima sobre A'] },
    sliders: [
      { key: 'slide', min: 0, max: 100, step: 5, at: 0, en: 'B slid to the right, in hundredths of its wave', 'es-MX': 'B corrida a la derecha, en centésimos de su onda', tell: (v) => num(v, 0) },
      { key: 'high', min: 0, max: 40, at: 25, en: 'Height of B, in hundredths of A', 'es-MX': 'Altura de B, en centésimos de A', tell: (v) => num(v, 0) },
    ],
    A: (x) => Math.sin(TAU * x),
    B: (x, k, slide) => Math.sin(TAU * (k * x - slide / 100)),
    place(s) {
      const k = TIMES[s.second]; const X = (u) => 34 + 146 * u; const h = s.high / 100;
      const A = this.A; const B = (u) => h * this.B(u, k, s.slide); const C = (u) => A(u) + B(u);
      const q = 1 / (4 * k); const e = s.slide / 100 / k;
      const p = { k, h, X, A, B, C, q, e: [X(e), 122], 'e1': [X(e + 1), 122], 'e2': [X(e + 2), 122] };
      [0, 1, 2, 3, 4].forEach((i) => { p[`d${i}`] = [X(i * q), 50]; });
      Object.assign(p, { D1: [X(1), 50], D2: [X(2), 50], A: A, a1: [X(q), 50 - 36 * A(q)], a2: [X(3 * q), 50 - 36 * A(3 * q)], b1: [X(q), 122 - 36 * B(q)], b2: [X(3 * q), 122 - 36 * B(3 * q)], c1: [X(q), 206 - 36 * C(q)], c2: [X(3 * q), 206 - 36 * C(3 * q)] });
      return p;
    },
    measure: (p) => ({ a1: p.A(p.q), b1: p.B(p.q), c1: p.C(p.q), a2: p.A(3 * p.q), b2: p.B(3 * p.q), c2: p.C(3 * p.q) }),
    claims(p, s) {
      const f = (slide) => (u) => this.A(u) + p.h * this.B(u, p.k, slide); const u = 0.137;
      return [['the sum has the period of A', p.C(u), p.C(u + 1), 1e-9], ...(p.k === 2 ? [
        ['slid to d1, both sides of the crest are alike', f(25)(0.25 + u), f(25)(0.25 - u), 1e-9],
        ['slid to d2, the reflection of C', f(50)(u), f(0)(0.5 - u), 1e-9],
        ['slid to d3, D turned upside-down', f(75)(u), -f(25)(u + 0.5), 1e-9],
        ['e falls under d1 at a quarter of the wave', 25 / 100 / p.k, p.q, 1e-9],
      ] : [['slid half a wave: narrow crests and narrow troughs', f(50)(0.25), 1 + p.h, 1e-9], ['as they stand: broad ones', f(0)(0.25), 1 - p.h, 1e-9]])];
    },
    put(p, s) {
      const oct = p.k === 2; const tall = (v) => Math.abs(v) > 0.17;
      return {
        ...(oct ? { d0: { at: [-6, 17], s: 'd₀', small: true }, d1: { at: [1, 16], s: 'd₁', small: true }, d2: { at: [1, 16], s: 'd₂', small: true }, d3: { at: [1, 16], s: 'd₃', small: true }, d4: { at: [1, 16], s: 'd₄', small: true } } : { d0: { at: [-6, 17], s: 'd₀', small: true } }),
        D1: { at: [8, 16], s: 'δ', small: true }, D2: { at: [9, 16], s: 'δ₁', small: true },
        e: { at: [0, 26], s: 'e', small: true }, e1: { at: [0, 26], s: 'ε', small: true }, e2: p.e2[0] <= p.X(2) + 0.5 && { at: [0, 26], s: 'ε₁', small: true },
        ...(oct ? { a1: { at: [-9, 2], s: 'a₁', small: true }, a2: { at: [11, 2], s: 'a₂', small: true }, b1: tall(p.B(p.q)) && { at: [0, p.B(p.q) > 0 ? -6 : 15], s: 'b₁', small: true }, b2: tall(p.B(3 * p.q)) && { at: [0, p.B(3 * p.q) > 0 ? -6 : 15], s: 'b₂', small: true }, c1: { at: [-10, 0], s: 'c₁', small: true }, c2: { at: [12, 0], s: 'c₂', small: true } } : {}),
      };
    },
    draw(p, s) {
      const row = (f, y, o) => trace(curve((u) => [p.X(u), y - 36 * f(u)], 0, 2, 320), o);
      const third = s.slide === 0 || s.slide === 100 ? 'C' : (s.slide === (p.k === 2 ? 25 : 50) ? 'D' : '');
      const up = (u) => [seg([p.X(u), 50], [p.X(u), 50 - 36 * p.A(u)], BOLD), seg([p.X(u), 122], [p.X(u), 122 - 36 * p.B(u)], BOLD), seg([p.X(u), 206], [p.X(u), 206 - 36 * p.A(u)], THIN), seg([p.X(u), 206 - 36 * p.A(u)], [p.X(u), 206 - 36 * p.C(u)], BOLD)];
      return [
        [0, 1, 2].map((u) => seg([p.X(u), 8], [p.X(u), 252], { ...DOTS, opacity: 0.6 })),
        [50, 122, 206].map((y) => seg([p.X(0), y], [p.X(2), y], THIN)),
        row(p.A, 50, { 'stroke-width': 1.8 }), row(p.B, 122, { 'stroke-width': 1.8 }), trace(curve((u) => [p.X(u), 206 - 36 * p.A(u)], 0, 1, 160), { 'stroke-dasharray': '2 3', 'stroke-width': 1.2 }), row(p.C, 206, { 'stroke-width': 2.2 }),
        up(p.q), up(3 * p.q), p.k === 2 ? [1, 2, 3, 4].map((i) => spot(p[`d${i}`], 1.8)) : '', [p.e, p.e1, p.e2].filter((q) => q[0] <= p.X(2) + 0.5).map((q) => seg([q[0], 122], [q[0], 136], { 'stroke-width': 1.4 })),
        [['A', 50], ['B', 122], [third, 206]].map(([q, y]) => text(14, y + 5, q, { 'font-family': SERIF, 'font-size': 17, 'text-anchor': 'middle' })),
      ];
    },
    say: {
      en: (n) => `At the first upright ${num(n.a1)} ${n.b1 < -1e-9 ? '−' : '+'} ${num(Math.abs(n.b1))} makes ${num(n.c1)}; at the second ${num(n.a2)} ${n.b2 < -1e-9 ? '−' : '+'} ${num(Math.abs(n.b2))} makes ${num(n.c2)}.`,
      'es-MX': (n) => `En la primera vertical ${num(n.a1)} ${n.b1 < -1e-9 ? '−' : '+'} ${num(Math.abs(n.b1))} da ${num(n.c1)}; en la segunda ${num(n.a2)} ${n.b2 < -1e-9 ? '−' : '+'} ${num(Math.abs(n.b2))} da ${num(n.c2)}.`,
    },
    table: { en: ['Upright', 'Height in A', 'Height in B', 'Height in the sum'], 'es-MX': ['Vertical', 'Altura en A', 'Altura en B', 'Altura en la suma'] },
    rows: (n) => [[1, num(n.a1), num(n.b1), num(n.c1)], [2, num(n.a2), num(n.b2), num(n.c2)]],
    summary: {
      en: 'Three rows over the same line of time, two periods long. A is a simple tone, B a second one an Octave or a Twelfth higher, and the third row is their sum. The dotted curve in the third row is a copy of A: the sum stands as far above or below it as B stands above or below its own line. Two uprights show this at one crest and one trough of B. B can be slid to the right. Its point e then comes under d₁, d₂ and d₃ of A, and the sum takes the forms that the text describes, always with the period of A.',
      'es-MX': 'Tres renglones sobre la misma línea de tiempo, de dos periodos. A es un sonido simple, B otro una octava o una duodécima más alto, y el tercer renglón es su suma. La curva punteada del tercer renglón es una copia de A: la suma queda tan arriba o tan abajo de ella como B de su propia línea. Dos verticales lo muestran en una cresta y un valle de B. B puede correrse a la derecha. Entonces su punto e queda debajo de d₁, d₂ y d₃ de A, y la suma toma las formas que describe el texto, siempre con el periodo de A.',
    },
    plates: [
      ['octave', { second: 'octave', slide: 0, high: 25 }, 'Fig. 11, A, B and C. B is an Octave above A, and C is their sum. The dotted line is a copy of A.', 'Fig. 11, A, B y C. B está una octava sobre A, y C es su suma. La línea punteada es una copia de A.'],
      ['slid', { second: 'octave', slide: 25, high: 25 }, 'Fig. 11, D. The point e has come under d₁: the crests are narrow and the troughs broad.', 'Fig. 11, D. El punto e ha quedado debajo de d₁: las crestas son angostas y los valles anchos.'],
      ['mirror', { second: 'octave', slide: 50, high: 25 }, 'The point e is under d₂, and the sum is C as a mirror shows it.', 'El punto e está debajo de d₂, y la suma es C vista en un espejo.'],
      ['upside-down', { second: 'octave', slide: 75, high: 25 }, 'The point e is under d₃, and the sum is D turned upside-down.', 'El punto e está debajo de d₃, y la suma es D puesta de cabeza.'],
      ['twelfth', { second: 'twelfth', slide: 0, high: 13 }, 'Fig. 12, A, B and C. B makes three vibrations to one of A, and the sum has broad crests and broad troughs.', 'Fig. 12, A, B y C. B hace tres vibraciones por una de A, y la suma tiene crestas anchas y valles anchos.'],
      ['twelfth-slid', { second: 'twelfth', slide: 50, high: 13 }, 'Fig. 12, D. B has been slid half a wave, and the sum has narrow crests and narrow troughs.', 'Fig. 12, D. B se ha corrido media onda, y la suma tiene crestas angostas y valles angostos.'],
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
