//== two-stones
const FIGURE = GEO({
  about: 'Two stones fall into still water at the same moment: each makes its own rings, and the rings pass through each other unaltered.',
  size: [360, 226],
  title: { en: 'Two stones in the water', 'es-MX': 'Dos piedras en el agua' },
  sliders: [{ key: 'time', min: 0, max: 100, at: 80, en: 'Time since the stones fell', 'es-MX': 'Tiempo desde que cayeron las piedras', tell: (v) => `${v}` }],
  place(s) {
    const A = [120, 113]; const B = [240, 113]; const front = 1.05 * s.time;
    const crests = [0, 1, 2, 3].map((i) => front - 11 * i).filter((r) => r > 1.5);
    const meet = crests.flatMap((a) => crests.flatMap((b) => { const x = (a * a - b * b + 14400) / 240; const y2 = a * a - x * x; return y2 < 0 ? [] : [1, -1].map((k) => ({ q: [120 + x, 113 + k * Math.sqrt(y2)], a, b })); }));
    return { A, B, front, crests, meet };
  },
  measure: (p) => ({ front: p.front, met: p.front >= 60, places: p.meet.length }),
  claims: (p) => p.meet.flatMap((m) => [['a crossing lies on a crest of the first', far(m.q, p.A), m.a, 1e-9], ['and on a crest of the second', far(m.q, p.B), m.b, 1e-9]]),
  put: () => ({}),
  draw(p) {
    const ring = (c) => p.crests.map((r, i) => circle(...c, r, { 'stroke-width': [2.2, 1.6, 1.1, 0.8][i], opacity: [1, 0.85, 0.7, 0.55][i] }));
    return [spot(p.A, 4), spot(p.B, 4), ring(p.A), ring(p.B), p.meet.map((m) => spot(m.q, 2.6))];
  },
  say: {
    en: (n) => (n.met ? 'The rings have met. Each goes on as if it were alone, and where two crests cross the water stands higher.' : 'The two rings grow, and have not met yet.'),
    'es-MX': (n) => (n.met ? 'Los anillos se han encontrado. Cada uno sigue como si estuviera solo, y donde dos crestas se cruzan el agua sube más.' : 'Los dos anillos crecen, y aún no se encuentran.'),
  },
  table: { en: ['Time', 'Distance of the first crest from its stone', 'Places where crests cross'], 'es-MX': ['Tiempo', 'Distancia de la primera cresta a su piedra', 'Lugares donde se cruzan crestas'] },
  rows: (n, s) => [[s.time, num(n.front, 0), n.places]],
  summary: {
    en: 'The water seen from above. Two stones have fallen at the same moment at the two black points. Four crests of a ring of waves run out from each. When the rings meet, they pass through each other: every circle stays a circle about its own stone. A dot marks each place where a crest of one ring lies on a crest of the other. The book has no drawing here; this edition added one.',
    'es-MX': 'El agua vista desde arriba. Dos piedras han caído al mismo tiempo en los dos puntos negros. De cada una salen cuatro crestas de un anillo de ondas. Cuando los anillos se encuentran, se atraviesan: cada círculo sigue siendo un círculo alrededor de su piedra. Un punto marca cada lugar donde una cresta de un anillo cae sobre una cresta del otro. El libro no trae dibujo aquí; esta edición añadió uno.',
  },
  plates: [
    ['crossing', { time: 80 }, 'Two rings of waves that have met. Each keeps its own centre and its own form.', 'Dos anillos de ondas que se han encontrado. Cada uno conserva su centro y su forma.'],
    ['apart', { time: 46 }, 'The two rings before they meet.', 'Los dos anillos antes de encontrarse.'],
  ],
});
//== two-tones-added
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
//== form-from-partials
const PARTS = {
  hammer: { f: (u) => (u < 0.9 ? u / 0.9 : (1 - u) / 0.1), mean: 0.5, size: (n) => Math.abs(Math.sin(Math.PI * n * 0.9)) / (0.09 * (Math.PI * n) ** 2), one: (n, u) => (Math.sin(Math.PI * n * 0.9) / (0.09 * (Math.PI * n) ** 2)) * Math.sin(TAU * n * u - Math.PI * n * 0.9) },
  ball: { f: (u) => 1 - (2 * u - 1) ** 2, mean: 2 / 3, size: (n) => 4 / (Math.PI * n) ** 2, one: (n, u) => (-4 / (Math.PI * n) ** 2) * Math.cos(TAU * n * u) },
};
const FIGURE = GEO({
  about: 'The forms of figures 8 and 9, with their straight lines and acute angles, built up from simple vibrations one at a time.',
  size: [360, 236],
  title: { en: 'A form made of partial tones', 'es-MX': 'Una forma hecha de sonidos parciales' },
  select: { key: 'form', values: ['hammer', 'ball'], at: 'hammer', en: ['Form', 'the hammer, fig. 8', 'the ball, fig. 9'], 'es-MX': ['Forma', 'el martillo, fig. 8', 'la pelota, fig. 9'] },
  sliders: [{ key: 'many', min: 1, max: 24, at: 5, en: 'Partial tones added', 'es-MX': 'Parciales sumados' }],
  glideMs: 0,
  place(s) {
    const F = PARTS[s.form]; const many = Math.max(1, Math.round(s.many));
    const sum = (u, n = many) => F.mean + Array.from({ length: n }, (_, i) => F.one(i + 1, u)).reduce((a, b) => a + b, 0);
    return { F, many, sum, X: (u) => 20 + 160 * u, Y: (v) => 120 - 88 * v, bar: (n) => [20 + 13.3 * n, 206 - (50 * F.size(n)) / F.size(1)] };
  },
  measure(p) { const gap = Math.max(...curve((u) => Math.abs(p.sum(u) - p.F.f(u % 1)), 0, 0.9999, 400)); return { many: p.many, gap, last: p.F.size(p.many) / p.F.size(1) }; },
  claims: (p, s) => [0.13, 0.5, 0.77].map((u) => ['four hundred partials give the form', p.sum(u, 400), p.F.f(u), 2e-3]).concat(s.form === 'ball' ? [['the amplitudes fall as the square of the number', p.F.size(6) / p.F.size(1), 1 / 36, 1e-9]] : []),
  put: () => ({}),
  draw(p, s) {
    const goal = s.form === 'hammer' ? [[0, 0], [0.9, 1], [1, 0], [1.9, 1], [2, 0]].map(([u, v]) => [p.X(u), p.Y(v)]) : curve((u) => [p.X(u), p.Y(p.F.f(u % 1))], 0, 2, 200);
    return [
      seg([20, 120], [346, 120], THIN), trace(goal, { 'stroke-dasharray': '2 3', 'stroke-width': 1.4 }), trace(curve((u) => [p.X(u), p.Y(p.sum(u))], 0, 2, 640), { 'stroke-width': 2 }),
      seg([24, 206], [346, 206], THIN),
      Array.from({ length: 24 }, (_, i) => i + 1).map((n) => { const [x, y] = p.bar(n); const on = n <= p.many; return (on ? poly([[x - 4, 206], [x - 4, Math.min(y, 205.2)], [x + 4, Math.min(y, 205.2)], [x + 4, 206]], { fill: 'currentColor', stroke: 'none' }) : spot([x, 206], 1.2)) + ([1, 5, 10, 15, 20].includes(n) ? text(x, 224, n, { 'font-size': 13, 'text-anchor': 'middle' }) : ''); }),
    ];
  },
  say: {
    en: (n) => `${n.many} partial tone${n.many === 1 ? '' : 's'} added. The sum is nowhere farther from the form than ${num(100 * n.gap, 1)} hundredths of its height.`,
    'es-MX': (n) => `${n.many} ${n.many === 1 ? 'parcial' : 'parciales'}. En ningún lugar la suma se aparta de la forma más de ${num(100 * n.gap, 1)} centésimos de su altura.`,
  },
  table: { en: ['Partial', 'Amplitude for the hammer', 'Amplitude for the ball'], 'es-MX': ['Parcial', 'Amplitud para el martillo', 'Amplitud para la pelota'] },
  rows: () => Array.from({ length: 12 }, (_, i) => i + 1).map((n) => [n, num(PARTS.hammer.size(n) / PARTS.hammer.size(1), 3), num(PARTS.ball.size(n) / PARTS.ball.size(1), 3)]),
  summary: {
    en: 'Above, the dotted line is the form to be made, fig. 8 or fig. 9 of the book, over two periods. The full line is the sum of the simple vibrations taken so far. Below, a bar for each of them shows its amplitude beside that of the prime. A few round curves already come near the straight lines; the acute angles need the most. The amplitudes fall quickly as the numbers rise. For the hammer, which falls in one tenth of the period, the tenth partial is missing altogether. This edition added the drawing.',
    'es-MX': 'Arriba, la línea punteada es la forma que se busca, la fig. 8 o la fig. 9 del libro, en dos periodos. La línea llena es la suma de las vibraciones simples tomadas hasta ahora. Abajo, una barra por cada una muestra su amplitud junto a la del sonido fundamental. Unas cuantas curvas redondas ya se acercan a las rectas; los ángulos agudos son los que más piden. Las amplitudes bajan pronto al subir los números. En el martillo, que cae en un décimo del periodo, el décimo parcial falta por completo. Esta edición añadió el dibujo.',
  },
  plates: [
    ['hammer-five', { form: 'hammer', many: 5 }, 'Five simple vibrations, added, beside the form of fig. 8. The bars are their amplitudes.', 'Cinco vibraciones simples, sumadas, junto a la forma de la fig. 8. Las barras son sus amplitudes.'],
    ['hammer-all', { form: 'hammer', many: 24 }, 'The same form with twenty-four.', 'La misma forma con veinticuatro.'],
    ['ball-three', { form: 'ball', many: 3 }, 'Three simple vibrations, added, beside the form of fig. 9.', 'Tres vibraciones simples, sumadas, junto a la forma de la fig. 9.'],
  ],
});
