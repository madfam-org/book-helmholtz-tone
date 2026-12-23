// Two series of puffs of slightly different pitch drift apart and meet again; as many beats as the difference of their numbers.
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

  const FIGURE = GEO({
    about: 'Two series of puffs of slightly different pitch drift apart and meet again; as many beats as the difference of their numbers.',
    size: [360, 172],
    title: { en: 'Puffs that drift', 'es-MX': 'Soplos que se separan' },
    sliders: [{ key: 'other', min: 18, max: 24, at: 20, en: 'Parts of the second tone', 'es-MX': 'Partes del segundo sonido', tell: (v) => num(v, 0) }],
    glideMs: 0,
    place(s) {
      const many = Math.round(s.other); const X = (u) => 26 + 308 * u; const more = many - 18;
      const both = Array.from({ length: 19 }, (_, i) => i / 18).filter((u) => near(u * many, Math.round(u * many), 1e-9));
      return { many, X, more, both, force: (u) => Math.abs(Math.cos(Math.PI * more * u)) };
    },
    measure: (p) => ({ more: p.more, many: p.many }),
    claims: (p, s, n) => {
      const crests = curve((u) => p.force(u), 0, 1, 7200); let beats = 0; for (let i = 1; i < crests.length - 1; i += 1) if (crests[i] > crests[i - 1] && crests[i] >= crests[i + 1]) beats += 1;
      return n.more ? [['as many beats as the difference', beats + 1, n.more, 0], ['the puffs concur where the tone is strongest', p.force(p.both[0]), 1, 1e-9]] : [['in unison there is no beat', p.force(0.37), 1, 1e-9]];
    },
    put: () => ({}),
    draw(p) {
      const marks = p.more === 0 ? [] : Array.from({ length: 2 * p.more + 1 }, (_, i) => i / (2 * p.more));
      const it = (x, y, q) => text(x, y, q, { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 16, 'text-anchor': 'middle' });
      const top = curve((u) => [p.X(u), 142 - 22 * p.force(u)], 0, 1, 360); const low = curve((u) => [p.X(u), 142 + 22 * p.force(u)], 1, 0, 360);
      return [
        marks.map((u, i) => seg([p.X(u), 26], [p.X(u), 166], { ...DOTS, opacity: i % 2 ? 0.35 : 0.8 }) + (p.more < 4 || i % 2 === 0 ? text(p.X(u), 18, i + 1, { 'font-size': 14, 'text-anchor': 'middle' }) : '')),
        seg([p.X(0), 66], [p.X(1), 66]), Array.from({ length: 19 }, (_, i) => seg([p.X(i / 18), 66], [p.X(i / 18), 42], { 'stroke-width': 2 })), Array.from({ length: p.many + 1 }, (_, i) => seg([p.X(i / p.many), 66], [p.X(i / p.many), 90], { 'stroke-width': 2 })),
        it(12, 58, 'c'), it(348, 58, 'c'), it(12, 86, 'd'), it(348, 86, 'd'),
        path(`M ${[...top, ...low].map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, { fill: 'currentColor', 'fill-opacity': 0.22, 'stroke-width': 1 }),
      ];
    },
    say: {
      en: (n) => (n.more ? `18 parts against ${n.many}. The puffs concur again after each beat: ${n.more} beat${n.more === 1 ? '' : 's'} in the whole distance.` : '18 parts against 18. The two tones are in unison, and there is no beat.'),
      'es-MX': (n) => (n.more ? `18 partes contra ${n.many}. Los soplos vuelven a coincidir tras cada pulsación: ${n.more} en toda la distancia.` : '18 partes contra 18. Los dos sonidos están al unísono, y no hay pulsación.'),
    },
    table: { en: ['Parts of c c', 'Parts of d d', 'Beats'], 'es-MX': ['Partes de c c', 'Partes de d d', 'Pulsaciones'] },
    rows: () => [18, 19, 20, 21, 22, 23, 24].map((k) => [18, k, k - 18]),
    summary: {
      en: 'One line of time. The strokes above it are the puffs of the tone c, eighteen parts in the whole distance. The strokes below are those of the tone d, twenty parts in the book, and any number from 18 to 24 in this figure. At 1, 3 and 5 the strokes stand over each other and the tone is reinforced. At 2 and 4 the strokes of one fall midway between those of the other. The band below, which this edition added, is wide where the prime tone is strong and narrow where it is weak. There are as many beats as the difference between the two numbers.',
      'es-MX': 'Una línea de tiempo. Los trazos de arriba son los soplos del sonido c, dieciocho partes en toda la distancia. Los de abajo son los del sonido d, veinte partes en el libro, y cualquier número de 18 a 24 en esta figura. En 1, 3 y 5 los trazos quedan uno sobre otro y el sonido se refuerza. En 2 y 4 los de uno caen a la mitad de los del otro. La franja de abajo, que esta edición añadió, es ancha donde el sonido fundamental es fuerte y angosta donde es débil. Hay tantas pulsaciones como la diferencia de los dos números.',
    },
    plates: [
      ['eighteen-and-twenty', { other: 20 }, 'Fig. 57. Eighteen puffs of one tone against twenty of the other. They concur at 1, 3 and 5: two beats.', 'Fig. 57. Dieciocho soplos de un sonido contra veinte del otro. Coinciden en 1, 3 y 5: dos pulsaciones.'],
      ['eighteen-and-twenty-two', { other: 22 }, 'Eighteen against twenty-two: four beats in the same time.', 'Dieciocho contra veintidós: cuatro pulsaciones en el mismo tiempo.'],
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
