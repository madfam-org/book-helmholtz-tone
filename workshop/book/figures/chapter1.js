//== wave-and-chip
const FIGURE = GEO({
  about: 'A ring of wave passes a chip of wood that floats on the water: the chip rises and falls and stays where it was.',
  size: [360, 170],
  title: { en: 'The wave and the chip', 'es-MX': 'La onda y la astilla' },
  sliders: [{ key: 'time', min: 0, max: 100, at: 58, en: 'Time since the stone fell', 'es-MX': 'Tiempo desde que cayó la piedra', tell: (v) => `${v}` }],
  high(x, t) { const q = x - (30 + 3.1 * t); return Math.exp(-((q / 46) ** 2)) * Math.cos((q / 40) * Math.PI); },
  place(s) {
    const y = (x) => 92 - 30 * this.high(x, s.time);
    return { stone: [30, 92], chip: [210, y(210)], rest: [210, 92], front: [30 + 3.1 * s.time, 92 - 30], y, ahead: [Math.min(345, 30 + 3.1 * s.time + 30), 30] };
  },
  measure: (p) => ({ up: (92 - p.chip[1]) / 30, gone: p.front[0] - 30, chip: p.chip[0] }),
  claims: (p, s, n) => [['the chip keeps its place', n.chip, p.rest[0]], ['it is on the water', p.chip[1], p.y(210)]],
  put: () => ({}),
  draw(p, s) {
    const beads = [70, 105, 140, 175, 245, 280, 315].map((x) => seg([x, 92 - 32], [x, 92 + 32], { ...DOTS, opacity: 0.6 }) + spot([x, p.y(x)], 2.6)).join('');
    const slope = Math.atan2(p.y(216) - p.y(204), 12) / RAD;
    return [
      seg([10, 92], [350, 92], DOTS), beads, seg([210, 54], [210, 130], { 'stroke-width': 1, 'stroke-dasharray': '2 3' }),
      trace(curve((x) => [x, p.y(x)], 10, 350, 170), { 'stroke-width': 2 }),
      tag('g', { transform: `translate(${at(p.chip[0])} ${at(p.chip[1] - 4)}) rotate(${at(slope)})` }, poly([[-15, -4], [15, -4], [15, 4], [-15, 4]], { fill: '#fafbfc' }) + poly([[-15, -4], [15, -4], [15, 4], [-15, 4]], { fill: 'currentColor', 'fill-opacity': 0.25 })),
      circle(30, 150, 5, { fill: 'currentColor' }), seg([30, 98], [30, 143], DOTS),
      p.front[0] < 330 ? arrow([p.front[0] - 14, 34], [p.front[0] + 22, 34]) : '',
    ];
  },
  say: {
    en: (n) => (Math.abs(n.up) < 0.04 ? `The chip is at rest in its place. The wave has gone ${num(n.gone / 3.1, 0)} steps.` : `The chip is ${n.up > 0 ? 'above' : 'below'} its place of rest, and no nearer to the wave’s goal.`),
    'es-MX': (n) => (Math.abs(n.up) < 0.04 ? `La astilla está quieta en su lugar. La onda ha avanzado ${num(n.gone / 3.1, 0)} pasos.` : `La astilla está ${n.up > 0 ? 'arriba' : 'abajo'} de su lugar de reposo, y no ha avanzado con la onda.`),
  },
  table: { en: ['What', 'Along the water', 'Height'], 'es-MX': ['Qué', 'A lo largo del agua', 'Altura'] },
  rows: (n, s, lang) => [[{ en: 'The wave', 'es-MX': 'La onda' }[lang], num(n.gone / 3.1, 0), 1], [{ en: 'The chip', 'es-MX': 'La astilla' }[lang], num((210 - 30) / 3.1, 0), num(n.up)]],
  summary: {
    en: 'The surface of the water seen from the side. A stone has fallen at the left, and a wave goes from it to the right. A chip of wood floats in its way, and dots mark seven particles of water. As the wave passes, the chip and each dot go up and down on their own line and come back. Only the wave goes on. The drawing does not weaken the wave as its ring grows.',
    'es-MX': 'La superficie del agua vista de lado. Una piedra cayó a la izquierda y de ahí sale una onda hacia la derecha. Una astilla flota en su camino, y siete puntos marcan partículas de agua. Al pasar la onda, la astilla y cada punto suben y bajan en su propia línea y regresan. Sólo la onda sigue. El dibujo no debilita la onda al crecer su anillo.',
  },
  plates: [
    ['coming', { time: 30 }, 'The wave has left the stone and has not yet reached the chip.', 'La onda salió de la piedra y aún no llega a la astilla.'],
    ['passing', { time: 58 }, 'The wave lifts the chip. The dots are particles of water: each keeps to its own line.', 'La onda levanta la astilla. Los puntos son partículas de agua: cada una sigue en su línea.'],
    ['gone', { time: 94 }, 'The wave has passed, and the chip rests where it was.', 'La onda pasó, y la astilla descansa donde estaba.'],
  ],
});
//== siren-disc
const FIGURE = GEO({
  about: 'Seebeck’s siren: a disc with two circles of holes turns under a pipe, and each hole lets out one puff.',
  size: [360, 262],
  title: { en: 'Seebeck’s siren', 'es-MX': 'La sirena de Seebeck' },
  select: { key: 'row', values: ['outer', 'inner'], at: 'outer', en: ['The pipe is over', 'the circle of 12 holes', 'the circle of 8 holes'], 'es-MX': ['El tubo está sobre', 'el círculo de 12 orificios', 'el círculo de 8 orificios'] },
  sliders: [{ key: 'turn', min: 0, max: 360, step: 5, at: 90, en: 'Turn of the disc, in degrees', 'es-MX': 'Giro del disco, en grados', tell: (v) => `${v}°` }],
  place(s) {
    const A = [122, 118]; const R = s.row === 'outer' ? 76 : 54;
    return { A: [122 - 62, 118 + 76], axle: A, wheel: [292, 118], b: A, pipe: [122, 118 - R], c: [122, 118 - R - 6], f: [210, 118 - 26], g: [210, 118 + 24], R };
  },
  measure(p, s) {
    const n = s.row === 'outer' ? 12 : 8; const gap = 360 / n;
    return { n, puffs: Math.floor(s.turn / gap + 1e-9), open: near(((s.turn % gap) + gap) % gap, 0, 6) || near(((s.turn % gap) + gap) % gap, gap, 6), other: Math.floor(s.turn / (360 / (20 - n)) + 1e-9) };
  },
  claims: (p, s, n) => (s.turn === 360 ? [['a full turn lets out one puff for each hole', n.puffs, n.n], ['the circles are as 3 to 2', 12 / 8, 3 / 2]] : [['both circles keep their number', n.n + (20 - n.n), 20]]),
  put: () => ({ A: 'sw', b: [-13, 6], c: { at: [15, -20] }, f: 'n', g: { at: 's', s: 'f' } }),
  draw(p, s) {
    const n = this.measure(p, s); const [cx, cy] = p.axle;
    const ring = (k, r) => Array.from({ length: k }, (_, i) => { const q = polar(p.axle, 90 - (i * 360) / k + s.turn, r); return circle(...q, 5, near((((i * 360) / k - s.turn) % 360 + 360) % 360, 0, 4) && r === p.R ? { fill: 'currentColor' } : { fill: '#fafbfc' }); }).join('');
    const belt = [seg([cx, cy - 8], [292, 118 - 44], THIN), seg([cx, cy + 8], [292, 118 + 44], THIN)];
    const bars = Array.from({ length: n.n }, (_, i) => { const x = 30 + ((i + 1) * 300) / n.n; return seg([x, 236], [x, 220], i < n.puffs ? { 'stroke-width': 4 } : THIN); }).join('');
    return [
      circle(cx, cy, 92, { fill: 'currentColor', 'fill-opacity': 0.1 }), circle(cx, cy, 92, { 'stroke-width': 1.6 }), ring(12, 76), ring(8, 54),
      belt, circle(cx, cy, 8, { fill: '#fafbfc' }), spot(p.axle, 2), circle(292, 118, 44), circle(292, 118, 3, { fill: 'currentColor' }), [0, 60, 120].map((d) => seg(polar([292, 118], d + s.turn / 5.5, 44), polar([292, 118], d + 180 + s.turn / 5.5, 44), THIN)),
      poly([[p.pipe[0] - 6, 2], [p.pipe[0] + 6, 2], [p.pipe[0] + 6, p.pipe[1] - 7], [p.pipe[0] - 6, p.pipe[1] - 7]], { fill: '#fafbfc', 'stroke-width': 1.6 }),
      n.open ? [-7, 0, 7].map((d) => seg([p.pipe[0] + d * 0.5, p.pipe[1] + 7], [p.pipe[0] + d * 1.5, p.pipe[1] + 15], { 'stroke-width': 1.4 })) : '',
      seg([30, 236], [330, 236]), bars,
    ];
  },
  say: {
    en: (n, s) => `${s.turn}° of a turn: ${n.puffs} of the ${n.n} puffs are out. At ten turns a second that is ${n.n * 10} puffs a second.`,
    'es-MX': (n, s) => `${s.turn}° de vuelta: han salido ${n.puffs} de los ${n.n} soplos. A diez vueltas por segundo son ${n.n * 10} soplos por segundo.`,
  },
  table: { en: ['Circle', 'Holes', 'Puffs so far', 'Puffs in a second, at ten turns'], 'es-MX': ['Círculo', 'Orificios', 'Soplos hasta ahora', 'Soplos por segundo, a diez vueltas'] },
  rows: (n, s, lang) => [[{ en: 'Outer', 'es-MX': 'Exterior' }[lang], 12, n.n === 12 ? n.puffs : n.other, 120], [{ en: 'Inner', 'es-MX': 'Interior' }[lang], 8, n.n === 8 ? n.puffs : n.other, 80]],
  summary: {
    en: 'A disc A with twelve holes in its outer circle and eight in its inner one turns about its axle b. A string f f from a larger wheel drives it. A pipe c stands over one of the circles. When a hole comes under the pipe, a puff of air goes through. The line below is one turn of the disc, with a stroke for each puff: twelve for the outer circle and eight for the inner, which is as 3 to 2.',
    'es-MX': 'Un disco A con doce orificios en su círculo exterior y ocho en el interior gira sobre su eje b. Lo mueve una cuerda f f desde una rueda mayor. Un tubo c está sobre uno de los círculos. Cuando un orificio pasa bajo el tubo, sale un soplo de aire. La línea de abajo es una vuelta del disco, con una raya por cada soplo: doce del círculo exterior y ocho del interior, que es como 3 a 2.',
  },
  plates: [
    ['outer-circle', { row: 'outer', turn: 90 }, 'Fig. 1. The siren of Seebeck. Below, one turn of the disc: a quarter turn has let out three puffs of twelve.', 'Fig. 1. La sirena de Seebeck. Abajo, una vuelta del disco: en un cuarto de vuelta salieron tres soplos de doce.'],
    ['inner-circle', { row: 'inner', turn: 90 }, 'The pipe over the inner circle: the same quarter turn lets out two puffs of eight.', 'El tubo sobre el círculo interior: el mismo cuarto de vuelta deja salir dos soplos de ocho.'],
  ],
});
//== siren-of-cagniard
const FIGURE = GEO({
  about: 'A section of the siren of Cagniard de la Tour: the wind goes through slanting holes, drives the disc and leaves in puffs.',
  size: [360, 252],
  title: { en: 'The siren of Cagniard de la Tour', 'es-MX': 'La sirena de Cagniard de la Tour' },
  sliders: [{ key: 'shift', min: 0, max: 100, at: 0, en: 'Way of the disc from one hole to the next', 'es-MX': 'Avance del disco de un orificio al siguiente', tell: (v) => `${v} / 100` }],
  place(s) {
    const holes = [0, 1, 2, 3, 4, 5].map((i) => 85 + i * 38);
    return { holes, A: [66, 176], a: [294, 176], B: [180, 234], s: [48, 129], z: [48, 129], t: [180, 60], h: [298, 58], gear: [232, 58], move: (s.shift / 100) * 38 };
  },
  measure(p) { const d = Math.min(p.move, 38 - p.move); return { open: Math.max(0, 1 - d / 12), d }; },
  claims: (p, s, n) => [['open when the holes meet', s.shift % 100 === 0 ? n.open : 1, 1], ['shut half way', s.shift === 50 ? n.open : 0, 0]],
  put: () => ({ A: [0, 6], a: { at: [0, 6], s: 'A' }, B: [22, 2], s: { at: [-14, 6], s: 's' }, t: { at: [-16, 6], s: 't' }, gear: { at: [0, -24], s: 'z' }, h: { at: [14, 6], s: 'h' } }),
  draw(p, s) {
    const n = this.measure(p, s);
    const slot = (x, top, low, lean) => poly([[x + lean - 6, top], [x + lean + 6, top], [x - lean + 6, low], [x - lean - 6, low]], { fill: '#fafbfc', 'stroke-width': 1 });
    const disc = p.holes.map((x) => x + p.move).filter((x) => x < 290).map((x) => slot(x, 119, 133, -5)); const extra = p.move > 0 ? [slot(85 + p.move - 38, 119, 133, -5)].filter(() => 85 + p.move - 38 > 68) : [];
    const jets = n.open > 0 ? p.holes.map((x) => seg([x - 6, 114], [x - 13, 114 - 24 * n.open], { 'stroke-width': 1 + 2.4 * n.open, 'stroke-linecap': 'round' })) : '';
    const teeth = Array.from({ length: 16 }, (_, i) => seg(polar(p.gear, i * 22.5 + s.shift / 20, 17), polar(p.gear, i * 22.5 + s.shift / 20, 21), { 'stroke-width': 1.6 }));
    return [
      poly([[58, 137], [302, 137], [302, 210], [198, 210], [198, 246], [162, 246], [162, 210], [58, 210]], { 'stroke-width': 1.6 }), poly([[58, 137], [302, 137], [302, 151], [58, 151]], { fill: 'currentColor', 'fill-opacity': 0.18 }), p.holes.map((x) => slot(x, 137, 151, 5)),
      poly([[60, 119], [300, 119], [300, 133], [60, 133]], { fill: 'currentColor', 'fill-opacity': 0.32 }), disc, extra,
      poly([[176, 26], [184, 26], [184, 119], [176, 119]], { fill: '#fafbfc' }), [34, 41, 48, 55, 62, 69, 76, 83].map((y) => seg([175, y + 5], [185, y], { 'stroke-width': 1.6 })),
      circle(...p.gear, 17, { fill: '#fafbfc' }), teeth, spot(p.gear, 2.4), seg([p.gear[0] - 21, p.gear[1]], [185, p.gear[1]], DOTS), seg(p.gear, p.h, { 'stroke-width': 1.4 }), circle(p.h[0], p.h[1], 4, { fill: 'currentColor' }),
      jets, arrow([180, 240], [180, 216]), arrow([20, 108], [50, 108]),
    ];
  },
  say: {
    en: (n) => (n.open > 0.75 ? 'The holes meet, and every one of the circle lets out its puff at the same time.' : n.open > 0 ? 'The holes are half covered, and the puff is dying or beginning.' : 'The disc covers the holes of the chest. No wind comes out.'),
    'es-MX': (n) => (n.open > 0.75 ? 'Los orificios coinciden, y todos los del círculo dejan salir su soplo a la vez.' : n.open > 0 ? 'Los orificios están a medio cubrir: el soplo termina o empieza.' : 'El disco tapa los orificios de la caja. No sale viento.'),
  },
  table: { en: ['Way of the disc', 'Opening of the holes'], 'es-MX': ['Avance del disco', 'Abertura de los orificios'] },
  rows: (n, s) => [[`${s.shift} / 100`, `${num(n.open * 100, 0)} %`]],
  summary: {
    en: 'The siren cut through its holes. The wind comes up the pipe B into the chest A A. The cover of the chest and the disc s s over it have the same number of holes, which slant opposite ways, so the wind pushes the disc along as it leaves. Whenever the holes meet, all of them let out a puff together. On the axle a screw t moves the toothed wheel z of the counter, one tooth for each turn, and the handle h puts it in or out. Drawn after figures 2, 3 and 4 of the book, with fewer parts.',
    'es-MX': 'La sirena cortada por sus orificios. El viento sube por el tubo B a la caja A A. La tapa de la caja y el disco s s que gira encima tienen el mismo número de orificios, inclinados en sentidos opuestos, así que el viento empuja el disco al salir. Cada vez que los orificios coinciden, todos dejan salir un soplo a la vez. En el eje, un tornillo t mueve la rueda dentada z del contador, un diente por vuelta, y la palanca h la conecta o la suelta. Dibujado según las figuras 2, 3 y 4 del libro, con menos piezas.',
  },
  plates: [
    ['open', { shift: 0 }, 'Figs. 2, 3 and 4, drawn as one section. The holes of disc and chest meet, and all let out a puff together.', 'Figs. 2, 3 y 4, en un solo corte. Los orificios del disco y de la caja coinciden, y todos dejan salir un soplo.'],
    ['shut', { shift: 50 }, 'Half a hole’s distance further, the disc covers the holes and the wind is stopped.', 'Medio espacio más adelante, el disco tapa los orificios y el viento se corta.'],
  ],
});
//== fork-on-paper
const FIGURE = GEO({
  about: 'A vibrating tuning-fork carried over paper writes a wavy line with the point fixed to its prong.',
  size: [360, 206],
  title: { en: 'The fork that writes', 'es-MX': 'El diapasón que escribe' },
  sliders: [
    { key: 'way', min: 0, max: 100, at: 72, en: 'Way of the fork over the paper', 'es-MX': 'Avance del diapasón sobre el papel', tell: (v) => `${v} / 100` },
    { key: 'swing', min: 0, max: 14, at: 9, en: 'Width of the vibration', 'es-MX': 'Amplitud de la vibración' },
  ],
  place(s) {
    const x = 326 - 2.72 * s.way; const y = (q) => 146 - s.swing * Math.sin(((326 - q) / 24) * TAU);
    return { x, y, b: [x, y(x)], d: [326, 146], c: [54, 146], A: [Math.min(x + 60, 300), 35 - (y(x) - 146)], B: [30, 178], C: [336, 178] };
  },
  measure: (p, s) => ({ swings: (326 - p.x) / 24, off: 146 - p.b[1] }),
  claims: (p, s, n) => [['the point is on the line it draws', p.b[1], p.y(p.x)], ['equal ways take equal times', n.swings, (2.72 * s.way) / 24]],
  put: () => ({ b: [-13, -6], d: [0, -14], c: [-2, -10], A: { at: [0, 6] }, B: { at: [-6, 12] }, C: { at: [8, 12], s: 'B' } }),
  draw(p, s) {
    const lift = p.b[1] - 146; const x = p.x;
    const bar = (y) => poly([[x - 4, y], [356, y], [356, y + 22], [x - 4, y + 22]], { fill: '#fafbfc', 'stroke-width': 1.4 }) + poly([[x - 4, y], [356, y], [356, y + 22], [x - 4, y + 22]], { fill: 'currentColor', 'fill-opacity': 0.14, stroke: 'none' });
    return [
      poly([[40, 112], [340, 112], [330, 184], [30, 184]], { fill: '#fff', 'stroke-width': 1 }),
      seg(p.c, p.d, DOTS), trace(curve((q) => [q, p.y(q)], 326, x, 260), { 'stroke-width': 1.6 }),
      bar(24 - lift), bar(62 + lift), poly([[x - 4, 84 + lift], [x + 8, 84 + lift], [x, p.b[1]]], { fill: 'currentColor', 'fill-opacity': 0.5 }), spot(p.b, 2.4),
      x > 40 ? arrow([Math.min(x + 90, 350), 12], [Math.min(x + 50, 310), 12]) : '',
    ];
  },
  say: {
    en: (n, s) => (s.swing === 0 ? 'The fork is silent, and its point draws the straight line d c.' : `The point has drawn ${num(n.swings, 1)} vibrations. Equal lengths of the line are equal times.`),
    'es-MX': (n, s) => (s.swing === 0 ? 'El diapasón calla, y su punta traza la recta d c.' : `La punta ha trazado ${num(n.swings, 1)} vibraciones. Largos iguales de la línea son tiempos iguales.`),
  },
  table: { en: ['Way', 'Vibrations drawn', 'Distance from the straight line'], 'es-MX': ['Avance', 'Vibraciones trazadas', 'Distancia a la recta'] },
  rows: (n, s) => [[s.way, num(n.swings, 1), num(n.off, 1)]],
  summary: {
    en: 'The prong A of a tuning-fork carries a point b that touches a sheet of paper B B. The fork is carried to the left, as the arrow shows. If it is silent the point draws the dotted straight line d c. If it sounds, the point moves to one side and the other while it goes along, and draws a wavy line. The two prongs move towards each other and apart.',
    'es-MX': 'La rama A de un diapasón lleva una punta b que toca una hoja de papel B B. El diapasón se lleva a la izquierda, como indica la flecha. Si calla, la punta traza la recta punteada d c. Si suena, la punta va a un lado y al otro mientras avanza, y traza una línea ondulada. Las dos ramas se acercan y se separan.',
  },
  plates: [
    ['writing', { way: 72, swing: 9 }, 'Fig. 5. The point b writes the vibration of the prong as the fork is carried along. Fig. 6 of the book is such a line, drawn on smoked paper.', 'Fig. 5. La punta b escribe la vibración de la rama mientras el diapasón avanza. La fig. 6 del libro es una línea así, trazada en papel ahumado.'],
    ['silent', { way: 72, swing: 0 }, 'The fork is silent, and the point follows the straight line d c.', 'El diapasón calla, y la punta sigue la recta d c.'],
  ],
});
//== circle-and-curve
const FIGURE = GEO({
  about: 'A point goes evenly round a circle; its height, set along a line of time, draws the curve of a simple vibration.',
  size: [360, 176],
  title: { en: 'The circle and the curve', 'es-MX': 'El círculo y la curva' },
  sliders: [{ key: 'part', min: 0, max: 12, step: 0.25, at: 2, en: 'Twelfths of the period', 'es-MX': 'Doceavos del periodo', tell: (v) => num(v) }],
  place(s) {
    const c = [72, 88]; const r = 48; const go = (k) => polar(c, 180 - 30 * k, r); const X = (k) => 138 + 12.5 * k;
    const on = (k) => [X(k), 88 - r * Math.sin(k * 30 * RAD)];
    return { c, r, go, on, X, a: [72, 40], b: [72, 136], e: [138, 88], f: [213, 88], g: [288, 88], h: [350, 88], P: go(s.part), Q: on(s.part) };
  },
  measure: (p) => ({ up: (88 - p.Q[1]) / p.r, circle: (88 - p.P[1]) / p.r }),
  claims: (p, s, n) => [['the same height on circle and curve', n.up, n.circle, 1e-9], ['the height is the sine', n.up, Math.sin(s.part * 30 * RAD), 1e-9]],
  put: () => ({ c: [-9, 14], a: [0, -8], b: [0, 18], e: [-2, 17], f: [-5, 17], g: [7, 17], h: [-3, 17] }),
  draw(p, s) {
    const figures = Array.from({ length: 12 }, (_, i) => i + 1).map((k) => { const q = polar(p.c, 180 - 30 * k, p.r + 11); const w = p.on(k); return (k % 3 ? text(q[0], q[1] + 4, k, { 'font-size': 11, 'text-anchor': 'middle' }) : k === 12 ? text(q[0] - 2, q[1] + 4, k, { 'font-size': 11, 'text-anchor': 'middle' }) : '') + (k < 12 && k !== 6 ? seg([p.X(k), 88], w, THIN) + text(w[0] + (k < 3 ? -7 : k > 9 ? 8 : k < 6 ? 7 : k < 9 ? -7 : 0), w[1] + (k === 3 ? -6 : k === 9 ? 14 : k < 6 ? -2 : 9), k, { 'font-size': 11, 'text-anchor': 'middle' }) : ''); });
    return [
      circle(...p.c, p.r), seg([24, 88], [356, 88]), seg(p.a, p.b, THIN), [1, 2, 4, 5].map((k) => seg(p.go(k), p.go(12 - k), THIN)), figures,
      trace(curve((k) => p.on(k), 0, 17.4, 120), { 'stroke-width': 1.8 }),
      seg(p.P, [p.P[0], 88], BOLD), seg(p.Q, [p.Q[0], 88], BOLD), seg(p.P, p.Q, DOTS), spot(p.P, 4), spot(p.Q, 4),
    ];
  },
  say: {
    en: (n, s) => `After ${num(s.part)} twelfths of the period the point is ${Math.abs(n.up) < 0.005 ? 'in the middle' : Math.abs(n.up) > 0.995 ? `at its greatest height ${n.up > 0 ? 'above' : 'below'} the middle` : `${num(Math.abs(n.up))} of the greatest height ${n.up > 0 ? 'above' : 'below'} the middle`}.`,
    'es-MX': (n, s) => `A los ${num(s.part)} doceavos del periodo el punto está ${Math.abs(n.up) < 0.005 ? 'en el centro' : `a ${Math.abs(n.up) > 0.995 ? '' : `${num(Math.abs(n.up))} de `}la altura máxima, ${n.up > 0 ? 'arriba' : 'abajo'} del centro`}.`,
  },
  table: { en: ['Twelfths of the period', 'Height'], 'es-MX': ['Doceavos del periodo', 'Altura'] },
  rows: () => Array.from({ length: 13 }, (_, k) => [k, num(Math.sin(k * 30 * RAD))]),
  summary: {
    en: 'At the left a circle about c, parted into twelve. A point goes round it evenly, from 12 by 1, 2 and 3 at the top. At the right the time of one period, from e to g, is parted into twelve as well, and over each part stands the height that the point has on the circle. The ends of these lines make the curve that a tuning-fork draws. Seen from the side, along the line e h, the point would only go up and down between a and b, like a pendulum.',
    'es-MX': 'A la izquierda, un círculo alrededor de c, partido en doce. Un punto lo recorre con paso igual, desde 12 por 1, 2 y 3 arriba. A la derecha, el tiempo de un periodo, de e a g, también está partido en doce, y sobre cada parte se levanta la altura que el punto tiene en el círculo. Los extremos de esas líneas forman la curva que traza un diapasón. Visto de lado, en la línea e h, el punto sólo subiría y bajaría entre a y b, como un péndulo.',
  },
  plates: [
    ['twelve-parts', { part: 2 }, 'Fig. 7. A vibration of the fork on a larger scale. From e to g is one period, in twelve parts. At the end of two parts the point is at the height 2.', 'Fig. 7. Una vibración del diapasón a mayor escala. De e a g hay un periodo, en doce partes. Al cabo de dos partes el punto está a la altura 2.'],
    ['curve-of-sines', { part: 4 }, 'Fig. 10. The point goes round the circle about c, and its height, set in order along the line e g, draws the curve of sines.', 'Fig. 10. El punto recorre el círculo alrededor de c, y su altura, puesta en orden sobre la línea e g, dibuja la curva de los senos.'],
  ],
});
//== hammer-and-ball
const RISE = { hammer: (u) => (u < 0.9 ? u / 0.9 : (1 - u) / 0.1), ball: (u) => 1 - (2 * u - 1) ** 2, pendulum: (u) => (1 - Math.cos(TAU * u)) / 2 };
const FIGURE = GEO({
  about: 'Three motions with the same period and different forms: a mill hammer, a ball struck up again, and a pendulum.',
  size: [360, 158],
  title: { en: 'The hammer and the ball', 'es-MX': 'El martillo y la pelota' },
  select: { key: 'body', values: ['hammer', 'ball', 'pendulum'], at: 'hammer', en: ['Motion of', 'a hammer', 'a ball', 'a pendulum'], 'es-MX': ['Movimiento de', 'un martillo', 'una pelota', 'un péndulo'] },
  sliders: [{ key: 'time', min: 0, max: 20, step: 0.25, at: 6, en: 'Time, in tenths of the period', 'es-MX': 'Tiempo, en décimos del periodo', tell: (v) => num(v) }],
  place(s) {
    const f = (k) => RISE[s.body]((((k % 10) + 10) % 10) / 10); const X = (k) => 74 + 13 * k; const on = (k) => [X(k), 122 - 88 * f(k)];
    return { f, X, on, Q: on(s.time), P: [32, 122 - 88 * f(s.time)] };
  },
  measure: (p, s) => ({ up: p.f(s.time) }),
  claims: (p, s) => [['the same after one period', p.f(3.25), p.f(13.25), 1e-9], ...(s.body === 'hammer' ? [['it rises for nine parts', p.f(9), 1, 1e-9], ['evenly', p.f(4.5), 0.5, 1e-9]] : [['it falls as it rose', p.f(3), p.f(7), 1e-9]])],
  put: () => ({}),
  draw(p, s) {
    const points = curve((k) => p.on(k), 0, 21, 420);
    const body = { hammer: poly([[p.P[0] - 14, p.P[1] - 9], [p.P[0] + 14, p.P[1] - 9], [p.P[0] + 14, p.P[1]], [p.P[0] - 14, p.P[1]]], { fill: 'currentColor', 'fill-opacity': 0.4 }), ball: circle(p.P[0], p.P[1] - 8, 8, { fill: 'currentColor', 'fill-opacity': 0.4 }), pendulum: circle(p.P[0], p.P[1] - 8, 8, { fill: 'currentColor', 'fill-opacity': 0.4 }) }[s.body];
    return [
      seg([14, 122], [50, 122], { 'stroke-width': 1.6 }), seg([32, 26], [32, 122], DOTS), body,
      seg([74, 122], [350, 122]), Array.from({ length: 9 }, (_, i) => seg([p.X(i + 1), 122], p.on(i + 1), THIN)), trace(points, { 'stroke-width': 1.8 }),
      [0, 5, 10, 15, 20].map((k) => seg([p.X(k), 122], [p.X(k), 127]) + text(p.X(k), 142, k, { 'font-size': 13, 'text-anchor': 'middle' })),
      seg(p.P, p.Q, DOTS), seg([p.Q[0], 122], p.Q, BOLD), spot(p.Q, 4),
    ];
  },
  say: {
    en: (n, s) => `At ${num(s.time)} tenths the height is ${n.up < 0.005 ? 'nothing' : `${num(n.up)} of the greatest`}. ${{ hammer: 'It climbs for nine parts and drops in one, as a string does under the bow.', ball: 'It rises and falls in equal times.', pendulum: 'It turns gently at both ends, as a tuning-fork does.' }[s.body]}`,
    'es-MX': (n, s) => `A los ${num(s.time)} décimos la altura es ${n.up < 0.005 ? 'nula' : `${num(n.up)} de la máxima`}. ${{ hammer: 'Sube en nueve partes y cae en una, como una cuerda bajo el arco.', ball: 'Sube y baja en tiempos iguales.', pendulum: 'Da la vuelta con suavidad en ambos extremos, como un diapasón.' }[s.body]}`,
  },
  table: { en: ['Tenths of the period', 'Hammer', 'Ball', 'Pendulum'], 'es-MX': ['Décimos del periodo', 'Martillo', 'Pelota', 'Péndulo'] },
  rows: () => Array.from({ length: 11 }, (_, k) => [k, num(RISE.hammer(k / 10)), num(RISE.ball(k / 10)), num(RISE.pendulum(k / 10))]),
  summary: {
    en: 'At the left a body goes up and down over its base. At the right its height is set over a line of time, with the period in ten parts. The mill hammer, like a string under the bow, rises evenly for nine parts and falls in the tenth. The ball, struck up again as soon as it comes down, rises and falls in the same time and turns with an acute angle at the bottom. A pendulum turns gently above and below. All three have the same period.',
    'es-MX': 'A la izquierda, un cuerpo sube y baja sobre su base. A la derecha, su altura se pone sobre una línea de tiempo, con el periodo en diez partes. El martillo del molino, como una cuerda bajo el arco, sube parejo durante nueve partes y cae en la décima. La pelota, golpeada de nuevo en cuanto baja, sube y baja en el mismo tiempo y da la vuelta abajo en un ángulo agudo. Un péndulo da la vuelta con suavidad arriba y abajo. Los tres tienen el mismo periodo.',
  },
  plates: [
    ['hammer', { body: 'hammer', time: 6 }, 'Fig. 8. The hammer, or a point of a string excited by the bow: slow and even up, sudden down.', 'Fig. 8. El martillo, o un punto de una cuerda movida por el arco: sube lento y parejo, cae de golpe.'],
    ['ball', { body: 'ball', time: 6 }, 'Fig. 9. The ball, struck up again as soon as it comes down.', 'Fig. 9. La pelota, golpeada de nuevo en cuanto baja.'],
    ['pendulum', { body: 'pendulum', time: 6 }, 'The pendulum, with the same period and another form.', 'El péndulo, con el mismo periodo y otra forma.'],
  ],
});
//== series-of-partials
const NOTE = ['C', 'c', 'g', 'c′', 'e′', 'g′', '⁷b′♭', 'c″', 'd″', 'e″', '¹¹f″', 'g″', '¹³a″', '⁷b″♭', 'b″', 'c‴'];
const FIGURE = GEO({
  about: 'The first sixteen partial tones of C: how the string parts, which note each one is, and how fast it vibrates.',
  size: [360, 172],
  title: { en: 'The series of partial tones', 'es-MX': 'La serie de los sonidos parciales' },
  sliders: [{ key: 'n', min: 1, max: 16, at: 3, en: 'Partial tone', 'es-MX': 'Sonido parcial' }],
  glideMs: 0,
  place(s) { const X = (n) => 22 + (Math.log2(n) / 4) * 316; const n = Math.max(1, Math.round(s.n)); return { X, n, Q: [X(n), 128] }; },
  measure: (p) => ({ n: p.n, note: NOTE[p.n - 1], pitch: 66 * p.n, octaves: Math.log2(p.n) }),
  claims: (p, s, n) => [['sixteen is four octaves up', Math.log2(16), 4], ['equal steps for equal intervals', p.X(3) - p.X(2), p.X(12) - p.X(8), 1e-9], ['the pitch number', n.pitch / 66, p.n]],
  put: () => ({}),
  draw(p) {
    const loop = (sign) => trace(curve((x) => [x, 50 - sign * 26 * Math.sin(((x - 22) / 316) * Math.PI * p.n)], 22, 338, 320), sign > 0 ? { 'stroke-width': 1.8 } : DOTS);
    const shown = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16];
    return [
      poly([[14, 38], [22, 50], [14, 62]], { fill: 'currentColor' }), poly([[346, 38], [338, 50], [346, 62]], { fill: 'currentColor' }), loop(1), loop(-1), Array.from({ length: p.n + 1 }, (_, i) => spot([22 + (316 * i) / p.n, 50], 2.6)),
      seg([22, 128], [338, 128]), NOTE.map((q, i) => seg([p.X(i + 1), 122], [p.X(i + 1), 134], i + 1 === p.n ? { 'stroke-width': 3 } : THIN)),
      shown.filter((k) => k === p.n || Math.abs(p.X(k) - p.X(p.n)) > 19).map((k) => text(p.X(k), 152, NOTE[k - 1], { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 15, 'text-anchor': 'middle', ...(k === p.n ? { 'font-weight': 'bold' } : { fill: QUIET }) })),
      shown.includes(p.n) ? '' : text(p.X(p.n), 152, NOTE[p.n - 1], { 'font-family': SERIF, 'font-style': 'italic', 'font-size': 15, 'font-weight': 'bold', 'text-anchor': 'middle' }),
      text(p.X(p.n), 112, p.n, { 'font-size': 15, 'text-anchor': 'middle' }), circle(...p.Q, 5, { fill: 'currentColor' }),
    ];
  },
  say: {
    en: (n) => `Partial ${n.n}: ${n.note}, with ${n.pitch} vibrations in a second, ${n.n === 1 ? 'the prime itself' : `${n.n} times as many as the prime`}.`,
    'es-MX': (n) => `Parcial ${n.n}: ${n.note}, con ${n.pitch} vibraciones por segundo, ${n.n === 1 ? 'el sonido fundamental' : `${n.n} veces las del fundamental`}.`,
  },
  table: { en: ['Partial', 'Note', 'Pitch number'], 'es-MX': ['Parcial', 'Nota', 'Número de vibraciones'] },
  rows: () => NOTE.map((q, i) => [i + 1, q, 66 * (i + 1)]),
  summary: {
    en: 'Above, a string that vibrates in as many equal parts as the number of the partial tone. Below, a scale on which every Octave has the same length, with the sixteen partial tones of C in their places. The first steps are wide, an Octave, a Fifth, a Fourth, and they grow narrower as the numbers rise. The letters are those of the book. The seventh, eleventh and thirteenth lie beside the notes of the scale, and carry their number. This edition added the string: the partial tones of a string are the subject of the fifth chapter.',
    'es-MX': 'Arriba, una cuerda que vibra en tantas partes iguales como el número del sonido parcial. Abajo, una escala en la que cada octava tiene el mismo largo, con los dieciséis parciales de C en su lugar. Los primeros pasos son anchos, una octava, una quinta, una cuarta, y se estrechan al subir los números. Las letras son las del libro. El séptimo, el undécimo y el decimotercero quedan junto a las notas de la escala, y llevan su número. La cuerda es de esta edición: los parciales de una cuerda son el tema del quinto capítulo.',
  },
  plates: [
    ['third', { n: 3 }, 'The third partial tone of C: the string vibrates in three parts and gives g. On the line below, every Octave is as long as the next.', 'El tercer parcial de C: la cuerda vibra en tres partes y da g. En la línea de abajo todas las octavas miden lo mismo.'],
    ['fifth', { n: 5 }, 'The fifth partial tone, e′: five parts, five times as fast.', 'El quinto parcial, e′: cinco partes, cinco veces más rápido.'],
  ],
});
