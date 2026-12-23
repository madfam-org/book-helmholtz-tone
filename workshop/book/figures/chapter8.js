//== two-equal-tones
const FIGURE = GEO({
  about: 'Two equal simple tones are added while one is moved against the other: from four times the loudness down to silence.',
  size: [360, 226],
  title: { en: 'Two equal tones', 'es-MX': 'Dos sonidos iguales' },
  sliders: [{ key: 'phase', min: 0, max: 100, step: 5, at: 0, en: 'Second tone moved, in hundredths of the vibration', 'es-MX': 'Segundo sonido corrido, en centésimos de la vibración', tell: (v) => num(v, 0) }],
  place(s) {
    const X = (u) => 40 + 100 * u; const turn = s.phase / 100;
    const f = (u) => Math.sin(TAU * u); const g = (u) => Math.sin(TAU * (u - turn));
    return { X, turn, f, g, sum: (u) => f(u) + g(u) };
  },
  measure: (p) => { const most = 2 * Math.abs(Math.cos(Math.PI * p.turn)); return { most, loud: most * most }; },
  claims: (p, s, n) => [
    ['the greatest height of the sum', Math.max(...curve((u) => p.sum(u), 0, 1, 2000)), n.most, 1e-5],
    ...(s.phase === 0 ? [['crest on crest: four times the loudness', n.loud, 4, 1e-9]] : []),
    ...(s.phase === 50 ? [['crest on trough: nothing', n.loud, 0, 1e-9]] : []),
  ],
  put: () => ({}),
  draw(p, s) {
    const names = s.phase === 0 || s.phase === 100 ? [1, 2, 3] : s.phase === 50 ? [4, 5, 6] : [];
    const row = (f, y, o) => trace(curve((u) => [p.X(u), y - 21 * f(u)], 0, 3, 300), o);
    return [
      [0.25, 0.75, 1.25, 1.75, 2.25, 2.75].map((u) => seg([p.X(u), 8], [p.X(u), 218], { ...DOTS, opacity: 0.45 })),
      [34, 92, 170].map((y) => seg([p.X(0), y], [p.X(3), y], THIN)),
      row(p.f, 34, { 'stroke-width': 1.8 }), row(p.g, 92, { 'stroke-width': 1.8 }), row(p.sum, 170, { 'stroke-width': 2.4 }),
      names.map((n, i) => text(18, [34, 92, 170][i] + 5, n, { 'font-size': 15, 'text-anchor': 'middle' })),
    ];
  },
  say: {
    en: (n) => (n.loud < 1e-9 ? 'Every crest falls on a trough. The two motions cancel, and there is no tone.' : `The crests of the sum are ${n.most > 1.995 ? 'twice as high' : Math.abs(n.most - 1) < 0.005 ? 'as high as those of one tone' : `${num(n.most)} times as high`}, and its loudness is ${Math.abs(n.loud - 1) < 0.005 ? 'that of one tone' : `${num(n.loud)} times that of one tone`}.`),
    'es-MX': (n) => (n.loud < 1e-9 ? 'Cada cresta cae sobre un valle. Los dos movimientos se cancelan, y no hay sonido.' : `Las crestas de la suma tienen ${n.most > 1.995 ? 'el doble de altura' : Math.abs(n.most - 1) < 0.005 ? 'la misma altura' : `${num(n.most)} veces la altura`}, y su fuerza es ${Math.abs(n.loud - 1) < 0.005 ? 'la de un solo sonido' : `${num(n.loud)} veces la de un solo sonido`}.`),
  },
  table: { en: ['Moved, in hundredths', 'Height of the sum', 'Loudness of the sum'], 'es-MX': ['Corrimiento, en centésimos', 'Altura de la suma', 'Fuerza de la suma'] },
  rows: () => [0, 10, 20, 30, 40, 50].map((k) => { const m = 2 * Math.cos((Math.PI * k) / 100); return [k, num(m), num(m * m)]; }),
  summary: {
    en: 'Three rows over the same line of time: two equal simple tones, and their sum. With crest on crest, as in fig. 53, the sum has crests twice as high, and since loudness goes by the square, it is four times as loud. With crest on trough, as in fig. 54, the sum is a straight line and there is no sound. The numbers 1 to 6 are those of the two figures. Between these two places, which the book draws, the sum is a tone of middling force.',
    'es-MX': 'Tres renglones sobre la misma línea de tiempo: dos sonidos simples iguales, y su suma. Con cresta sobre cresta, como en la fig. 53, la suma tiene crestas dos veces más altas, y como la fuerza va con el cuadrado, suena cuatro veces más fuerte. Con cresta sobre valle, como en la fig. 54, la suma es una línea recta y no hay sonido. Los números 1 a 6 son los de las dos figuras. Entre estos dos lugares, que son los que dibuja el libro, la suma es un sonido de fuerza mediana.',
  },
  plates: [
    ['in-step', { phase: 0 }, 'Fig. 53. Crest falls on crest. The sum, 3, is twice as high and four times as loud as 1 or 2.', 'Fig. 53. Cresta sobre cresta. La suma, 3, es dos veces más alta y cuatro veces más fuerte que 1 o que 2.'],
    ['against', { phase: 50 }, 'Fig. 54. The second tone is moved by half a vibration. Crest falls on trough, and the sum, 6, is a straight line.', 'Fig. 54. El segundo sonido se corre media vibración. La cresta cae sobre el valle, y la suma, 6, es una línea recta.'],
  ],
});
//== round-a-fork
const FIGURE = GEO({
  about: 'A tuning-fork seen from above. The ear goes round it, and finds four places of strong sound and four of silence.',
  size: [360, 236],
  title: { en: 'Round a tuning-fork', 'es-MX': 'Alrededor de un diapasón' },
  sliders: [{ key: 'ear', min: 0, max: 360, step: 5, at: 180, en: 'Place of the ear, in degrees', 'es-MX': 'Lugar del oído, en grados', tell: (v) => num(v, 0) }],
  strong: (deg) => Math.abs(Math.cos(2 * deg * RAD)),
  place(s) {
    const O = [180, 118]; const r = 96;
    return { O, r, a: [163, 118], b: [197, 118], c: [102, 118], e: [258, 118], d: [180, 48], f: [180, 188], ear: polar(O, s.ear, r) };
  },
  measure(p, s) { return { loud: this.strong(s.ear) }; },
  claims() { return [['silence at half a right angle', this.strong(45), 0, 1e-9], ['and at the next', this.strong(135), 0, 1e-9], ['strong in front of a prong', this.strong(180), 1, 1e-9], ['strong at the side', this.strong(90), 1, 1e-9]]; },
  put: () => ({ a: [0, 5], b: [0, 5], c: [0, 5], d: [0, 5], e: [0, 5], f: [0, 5] }),
  draw(p, s) {
    const lobe = curve((deg) => polar(p.O, deg, p.r * this.strong(deg)), 0, 360, 360);
    const prong = (x) => poly([[x - 9, 106], [x + 9, 106], [x + 9, 130], [x - 9, 130]], { fill: '#fafbfc', 'stroke-width': 1.6 });
    return [
      path(`M ${lobe.map(([x, y]) => `${at(x)} ${at(y)}`).join(' L ')} Z`, WASH), [45, 135, 225, 315].map((deg) => seg(polar(p.O, deg, 22), polar(p.O, deg, 112), { 'stroke-dasharray': '4 4' })),
      seg([172, 106], [188, 106]), seg([172, 130], [188, 130]), prong(163), prong(197),
      arrow([142, 143], [170, 143]), arrow([218, 143], [190, 143]),
      seg(p.O, p.ear, { ...DOTS, opacity: 0.7 }), circle(...p.ear, 9, { fill: '#fafbfc', stroke: 'none' }), circle(...p.ear, 8, { 'stroke-width': 1.6 }), this.strong(s.ear) > 0.02 ? circle(...p.ear, 7 * this.strong(s.ear), { fill: 'currentColor', stroke: 'none' }) : '',
    ];
  },
  say: {
    en: (n) => (n.loud < 1e-9 ? 'The ear is in a place of silence: the impulses of a and b are equal and opposite.' : `The sound has ${n.loud > 0.995 ? 'its greatest force' : `${num(n.loud)} of its greatest force`} here.`),
    'es-MX': (n) => (n.loud < 1e-9 ? 'El oído está en un lugar de silencio: los impulsos de a y b son iguales y opuestos.' : `Aquí el sonido tiene ${n.loud > 0.995 ? 'su mayor fuerza' : `${num(n.loud)} de su mayor fuerza`}.`),
  },
  table: { en: ['Place of the ear, in degrees', 'Force'], 'es-MX': ['Lugar del oído, en grados', 'Fuerza'] },
  rows() { return Array.from({ length: 9 }, (_, i) => [i * 45, num(Math.abs(Math.cos(i * 90 * RAD)))]); },
  summary: {
    en: 'The ends a and b of a tuning-fork, seen from above. The arrows show that the prongs move towards each other at one moment, and so always in opposite directions. Dotted lines at half right angles are the places of silence. Between them, at c, d, e and f, the sound is strong. A circle stands for the ear and can be carried round: it is filled as the sound is strong. The grey lobes are of this edition. They follow the simplest law, the cosine of twice the angle, which holds for long prongs; the text itself says only that the silent planes lie almost at 45°.',
    'es-MX': 'Los extremos a y b de un diapasón, vistos desde arriba. Las flechas indican que en un momento las ramas van una hacia la otra, es decir, siempre en sentidos opuestos. Las líneas punteadas, a medio ángulo recto, son los lugares de silencio. Entre ellas, en c, d, e y f, el sonido es fuerte. Un círculo hace de oído y puede llevarse alrededor: se llena según la fuerza del sonido. Los lóbulos grises son de esta edición. Siguen la ley más simple, el coseno del doble del ángulo, que vale para ramas largas; el texto sólo dice que los planos de silencio están casi a 45°.',
  },
  plates: [
    ['strong', { ear: 180 }, 'Fig. 55. The ends a and b of a tuning-fork, seen from above. The sound is strong at c, d, e and f, and the dotted lines are places of silence.', 'Fig. 55. Los extremos a y b de un diapasón, vistos desde arriba. El sonido es fuerte en c, d, e y f, y las líneas punteadas son lugares de silencio.'],
    ['silent', { ear: 135 }, 'The ear in one of the four places of silence.', 'El oído en uno de los cuatro lugares de silencio.'],
  ],
});
//== double-siren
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
//== puffs-that-drift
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
//== beats-drawn
const FIGURE = GEO({
  about: 'The motion of a body that follows two tones at once: strong vibrations and rest take turns, as often as the tones differ.',
  size: [360, 128],
  title: { en: 'Beats, drawn by a membrane', 'es-MX': 'Pulsaciones, trazadas por una membrana' },
  sliders: [{ key: 'apart', min: 0, max: 8, at: 3, en: 'Vibrations by which the tones differ', 'es-MX': 'Vibraciones en que difieren los sonidos', tell: (v) => num(v, 0) }],
  place(s) { const X = (u) => 14 + 332 * u; return { X, f: (u) => Math.sin(TAU * 44 * u) + Math.sin(TAU * (44 + s.apart) * u), edge: (u) => 2 * Math.abs(Math.cos(Math.PI * s.apart * u)) }; },
  measure: (p, s) => ({ apart: s.apart }),
  claims: (p) => [0.11, 0.42, 0.83].map((u) => ['the motion stays within its swelling', Math.max(0, Math.abs(p.f(u)) - p.edge(u)), 0, 1e-9]),
  put: () => ({}),
  draw: (p) => [seg([14, 64], [346, 64], { ...DOTS, opacity: 0.6 }), trace(curve((u) => [p.X(u), 64 - 27 * p.f(u)], 0, 1, 1100), { 'stroke-width': 1.3 })],
  say: {
    en: (n) => (n.apart < 0.5 ? 'The tones are in unison: the membrane vibrates evenly.' : `The tones differ by ${num(n.apart, 0)}: strong vibration has given way to rest ${num(n.apart, 0)} time${Math.round(n.apart) === 1 ? '' : 's'}.`),
    'es-MX': (n) => (n.apart < 0.5 ? 'Los sonidos están al unísono: la membrana vibra pareja.' : `Los sonidos difieren en ${num(n.apart, 0)}: la vibración fuerte ha dado paso al reposo ${num(n.apart, 0)} ${Math.round(n.apart) === 1 ? 'vez' : 'veces'}.`),
  },
  table: { en: ['Vibrations of the first', 'Vibrations of the second', 'Beats'], 'es-MX': ['Vibraciones del primero', 'Vibraciones del segundo', 'Pulsaciones'] },
  rows: (n) => [[44, num(44 + n.apart, 0), num(n.apart, 0)]],
  summary: {
    en: 'A wavy line in time. It is the sum of two equal simple tones that differ a little in pitch: 44 vibrations of the first, and a few more of the second, in the length of the drawing. The line swells and dies away as often as the two numbers differ. Fig. 58 of the book is a copy of what a real membrane drew under two organ pipes; this line is computed, and shows the same thing.',
    'es-MX': 'Una línea ondulada en el tiempo. Es la suma de dos sonidos simples iguales que difieren un poco en altura: 44 vibraciones del primero, y algunas más del segundo, en el largo del dibujo. La línea crece y se apaga tantas veces como difieren los dos números. La fig. 58 del libro es copia de lo que trazó una membrana real con dos tubos de órgano; esta línea está calculada, y muestra lo mismo.',
  },
  plates: [
    ['three-beats', { apart: 3 }, 'In place of fig. 58. The line that a membrane draws under two tones: strong vibration and almost entire rest take turns.', 'En lugar de la fig. 58. La línea que traza una membrana con dos sonidos: la vibración fuerte y el reposo casi total se turnan.'],
    ['six-beats', { apart: 6 }, 'The tones differ twice as much, and the beats come twice as often.', 'Los sonidos difieren el doble, y las pulsaciones llegan el doble de seguido.'],
  ],
});
//== one-fibre-two-tones
const FIGURE = GEO({
  about: 'How strongly two tones move the fibre that lies midway between them, as the interval grows from unison to two whole Tones.',
  size: [360, 214],
  title: { en: 'One fibre, two tones', 'es-MX': 'Una fibra, dos sonidos' },
  sliders: [{ key: 'gap', min: 0, max: 40, at: 10, en: 'Interval of the two tones, in tenths of a whole Tone', 'es-MX': 'Intervalo de los dos sonidos, en décimos de tono', tell: (v) => num(v, 0) }],
  one: (x) => 1 / (1 + 36 * x * x),
  place(s) { const X = (x) => 180 + 75 * x; const Y = (v) => 172 - 140 * v; const half = s.gap / 20; return { X, Y, half, a: [X(-2), 172], b: [180, 172], c: [X(2), 172], d: [180, Y(1)], L: [X(-half), Y(this.one(half))], R: [X(half), Y(this.one(half))] }; },
  measure(p, s) { const each = this.one(p.half); return { each, beat: 4 * each, tones: s.gap / 10 }; },
  claims() { return [['a whole Tone: one tenth each', this.one(0.5), 0.1, 1e-9], ['and beats up to four tenths', 4 * this.one(0.5), 0.4, 1e-9], ['a Semitone: about twelve tenths', 4 * this.one(0.25), 1.2, 0.03], ['a major Third: 0·108', 4 * this.one(1), 0.108, 0.002]]; },
  put: () => ({ a: [-6, -8], b: { at: [7.5, -5], small: true }, c: [7, -8], d: [0, -9] }),
  draw(p) {
    return [
      seg(p.a, p.c, { 'stroke-width': 1.4 }), curve((x) => [seg([p.X(x), 172], [p.X(x), p.Y(this.one(x))], THIN)], -2, 2, 20), trace(curve((x) => [p.X(x), p.Y(this.one(x))], -2, 2, 240), { 'stroke-width': 1.8 }),
      [-10, -5, 0, 5, 10].map((k) => seg([p.X(k / 5), 172], [p.X(k / 5), 177]) + text(p.X(k / 5), 194, Math.abs(k), { 'font-size': 13, 'text-anchor': 'middle' })),
      seg([p.L[0], 172], p.L, { 'stroke-width': 4 }), seg([p.R[0], 172], p.R, { 'stroke-width': 4 }), p.half > 0.05 ? seg(p.L, p.R, DOTS) : '', spot(p.L, 4), spot(p.R, 4),
    ];
  },
  say: {
    en: (n) => `${n.tones === 0 ? 'The two tones are one' : n.tones === 1 ? 'A whole Tone apart' : n.tones > 1 ? `${num(n.tones, 1)} whole Tones apart` : `${num(n.tones, 1)} of a whole Tone apart`}. Each moves the middle fibre with ${n.each > 0.9995 ? 'all' : `${num(n.each, 3)} of`} its force; together it beats between 0 and ${num(n.beat, 3)}.`,
    'es-MX': (n) => `${n.tones === 0 ? 'Los dos sonidos son uno' : n.tones === 1 ? 'A un tono de distancia' : n.tones > 1 ? `A ${num(n.tones, 1)} tonos de distancia` : `A ${num(n.tones, 1)} de tono`}. Cada uno mueve la fibra de en medio con ${n.each > 0.9995 ? 'toda' : `${num(n.each, 3)} de`} su fuerza; juntos, late entre 0 y ${num(n.beat, 3)}.`,
  },
  table: { en: ['Interval', 'Each tone alone', 'Greatest force of the beats'], 'es-MX': ['Intervalo', 'Cada sonido solo', 'Mayor fuerza de las pulsaciones'] },
  rows(n, s, lang) { return [[0.5, 'Semitone', 'Semitono'], [1, 'Whole Tone', 'Tono'], [1.5, 'Minor Third', 'Tercera menor'], [2, 'Major Third', 'Tercera mayor']].map(([x, en, es]) => { const v = 1 / (1 + 9 * x * x); return [lang === 'en' ? en : es, num(v, 3), num(4 * v, 3)]; }); },
  summary: {
    en: 'The curve a d c tells how strongly one of Corti’s fibres vibrates with a tone, by the distance between the tone and the proper tone of the fibre. The parts on the base are fifths of a whole Tone. The fibre lies at 0, and two tones lie at equal distances on either side of it. Two heavy uprights show the force with which each tone moves the fibre. When both sound, the fibre fluctuates between nothing and four times that force. The curve is drawn from the numbers of the book: one tenth at half a Tone. It gives 4/10 for the whole Tone, about 12/10 for the Semitone and 0·108 for the major Third, as printed. For the minor Third it gives 0·188, where the book prints 0·194.',
    'es-MX': 'La curva a d c dice con cuánta fuerza vibra una de las fibras de Corti con un sonido, según la distancia entre el sonido y el tono propio de la fibra. Las partes de la base son quintos de tono. La fibra está en 0, y dos sonidos están a distancias iguales a cada lado. Dos verticales gruesas muestran la fuerza con que cada sonido mueve la fibra. Cuando suenan los dos, la fibra oscila entre nada y cuatro veces esa fuerza. La curva se trazó con los números del libro: un décimo a medio tono. Da 4/10 para el tono, cerca de 12/10 para el semitono y 0·108 para la tercera mayor, como está impreso. Para la tercera menor da 0·188, donde el libro imprime 0·194.',
  },
  plates: [
    ['whole-tone', { gap: 10 }, 'Fig. 59. Two tones a whole Tone apart, and the fibre that lies midway, at 0. Each moves it with a tenth of its force.', 'Fig. 59. Dos sonidos a un tono de distancia, y la fibra que queda en medio, en 0. Cada uno la mueve con un décimo de su fuerza.'],
    ['semitone', { gap: 5 }, 'Two tones a Semitone apart: the fibre between them is moved strongly by both.', 'Dos sonidos a un semitono: ambos mueven con fuerza la fibra de en medio.'],
    ['major-third', { gap: 20 }, 'Two tones a major Third apart: the fibre between them hardly moves.', 'Dos sonidos a una tercera mayor: la fibra de en medio apenas se mueve.'],
  ],
});
