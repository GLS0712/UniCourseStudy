// The maths of the Diagram Studio's Graph builder (graph.js is the drawing). No page needed, so npm run check can use it.
//
// 1. The graph is straight pieces between points, in SI units. y(x) is the curve, A(x) = ∫y dx and B(x) = ∫A dx.
// 2. What it gives depends on the axes (RULES). Each quantity is k times the slope, y, A or B, plus a constant that the
//    graph can't tell: a(t) gives v = A + C1 and x = B + C1·(t − t0) + C2.
// 3. Each known value, such as v(8 s) = 0, is a linear equation for the constants. A quantity whose constants aren't all
//    known only has a change, from one time to another.
// 4. ± is linear propagation, √Σ(∂f/∂x·σ)², over the points, the known values and the constants (m, N, ...).
//
// GRAPH.solve(scene) → {errors, warns, qs, at(q, x), change(q, x1, x2), ...}, where the scene is
//   x, y    {q: quantity, unit, min, max, step, name}: the axes (name: only for your own quantity)
//   pts     [[x, y, ± y]]: the points in order, in the axes' units. Two points at the same x are a jump.
//   ux, uy  ± on reading every point, in the axes' units (a point's own ± y goes first)
//   known   [{q, at, v, u}]: the value v ± u of quantity q at x = at
//   par     {m: {v, u}}: constants
//   units   {q: unit}: the units to show and type a quantity in (else the first in its list)
const GRAPH = (() => {
  // ---------- Quantities: symbol, name, units (the first one is SI) ----------
  const deg = Math.PI / 180;
  const Q = {
    t: ['t', 'Time', { s: 1, ms: 1e-3, 'μs': 1e-6, min: 60, h: 3600 }],
    x: ['x', 'Position', { m: 1, cm: 1e-2, mm: 1e-3, km: 1e3 }],
    v: ['v', 'Velocity', { 'm/s': 1, 'km/h': 1 / 3.6, 'cm/s': 1e-2 }],
    a: ['a', 'Acceleration', { 'm/s²': 1, 'cm/s²': 1e-2 }],
    F: ['F', 'Force', { N: 1, kN: 1e3, mN: 1e-3 }],
    p: ['p', 'Momentum', { 'kg·m/s': 1 }],
    P: ['P', 'Power', { W: 1, kW: 1e3, MW: 1e6, mW: 1e-3 }],
    W: ['W', 'Work', { J: 1, kJ: 1e3, MJ: 1e6, mJ: 1e-3, kWh: 3.6e6, eV: 1.602176634e-19 }],
    E: ['E', 'Energy', { J: 1, kJ: 1e3, MJ: 1e6, mJ: 1e-3, kWh: 3.6e6 }],
    K: ['K', 'Kinetic energy', { J: 1, kJ: 1e3, mJ: 1e-3, eV: 1.602176634e-19 }],
    U: ['U', 'Potential energy', { J: 1, kJ: 1e3, mJ: 1e-3, eV: 1.602176634e-19 }],
    J: ['J', 'Impulse', { 'N·s': 1 }],
    th: ['θ', 'Angle', { rad: 1, '°': deg, rev: 2 * Math.PI }],
    w: ['ω', 'Angular velocity', { 'rad/s': 1, rpm: Math.PI / 30, 'rev/s': 2 * Math.PI, '°/s': deg }],
    al: ['α', 'Angular acceleration', { 'rad/s²': 1 }],
    tau: ['τ', 'Torque', { 'N·m': 1, 'kN·m': 1e3 }],
    L: ['L', 'Angular momentum', { 'kg·m²/s': 1 }],
    q: ['q', 'Charge', { C: 1, mC: 1e-3, 'μC': 1e-6, nC: 1e-9 }],
    i: ['I', 'Current', { A: 1, mA: 1e-3, 'μA': 1e-6 }],
    B: ['B', 'Magnetic field', { T: 1, mT: 1e-3, 'μT': 1e-6 }],
    Phi: ['Φ', 'Magnetic flux', { Wb: 1, mWb: 1e-3, 'μWb': 1e-6 }],
    emf: ['ε', 'Induced emf', { V: 1, mV: 1e-3, 'μV': 1e-6 }],
    V: ['V', 'Electric potential', { V: 1, kV: 1e3, mV: 1e-3 }],
    Ef: ['E', 'Electric field', { 'V/m': 1, 'kV/m': 1e3 }],
    pr: ['p', 'Pressure', { Pa: 1, kPa: 1e3, MPa: 1e6, bar: 1e5, atm: 101325 }],
    vol: ['V', 'Volume', { 'm³': 1, L: 1e-3, 'cm³': 1e-6 }],
  };
  const PARS = {
    m: ['m', 'Mass', { kg: 1, g: 1e-3, mg: 1e-6, t: 1e3 }], I: ['I', 'Moment of inertia', { 'kg·m²': 1 }], r: ['r', 'Radius', { m: 1, cm: 1e-2, mm: 1e-3 }],
    N: ['N', 'Number of turns', { '': 1 }], A: ['A', 'Area of the loop', { 'm²': 1, 'cm²': 1e-4, 'mm²': 1e-6 }], R: ['R', 'Resistance', { 'Ω': 1, 'kΩ': 1e3 }],
    q: ['q', 'Charge', { C: 1, 'μC': 1e-6, nC: 1e-9, e: 1.602176634e-19 }],
  };

  // What the axes give. Each line: n = -1 the slope, 0 the curve, 1 the area, 2 the area of the area, 'c' the curve plus
  // a constant; k = the factor (needs: the constants in it); since: only its change means something (an impulse, a
  // work); fn: worked out from the other quantities at the same place; plot: draw its curve; how: in words.
  const kin = (d = {}) => ({ id: 'K', needs: ['m'], from: ['v'], fn: (v, p) => 0.5 * p.m * v.v ** 2, how: '½mv²', ...d });
  const rot = { id: 'K', needs: ['I'], from: ['w'], fn: (v, p) => 0.5 * p.I * v.w ** 2, how: '½Iω²' };
  const RULES = {
    'a|t': [{ id: 'v', n: 1, plot: 1, how: 'the area under a(t)' }, { id: 'x', n: 2, plot: 1, how: 'the area under v(t)' }, { id: 'F', n: 0, k: p => p.m, needs: ['m'], how: 'm·a' }, kin()],
    'v|t': [{ id: 'a', n: -1, plot: 1, how: 'the slope of v(t)' }, { id: 'x', n: 1, plot: 1, how: 'the area under v(t)' }, { id: 'F', n: -1, k: p => p.m, needs: ['m'], how: 'm·a' }, { id: 'p', n: 0, k: p => p.m, needs: ['m'], how: 'm·v' }, kin()],
    'x|t': [{ id: 'v', n: -1, plot: 1, how: 'the slope of x(t)' }, { id: 'p', n: -1, k: p => p.m, needs: ['m'], how: 'm·v' }, kin()],
    'F|t': [{ id: 'J', n: 1, since: 1, how: 'the area under F(t)' }, { id: 'p', n: 1, plot: 1, how: 'the area under F(t)' }, { id: 'a', n: 0, k: p => 1 / p.m, needs: ['m'], how: 'F/m' },
      { id: 'v', n: 1, k: p => 1 / p.m, needs: ['m'], plot: 1, how: 'p/m' }, { id: 'x', n: 2, k: p => 1 / p.m, needs: ['m'], plot: 1, how: 'the area under v(t)' }, kin()],
    'p|t': [{ id: 'F', n: -1, plot: 1, how: 'the slope of p(t)' }, { id: 'v', n: 0, k: p => 1 / p.m, needs: ['m'], how: 'p/m' }, { id: 'x', n: 1, k: p => 1 / p.m, needs: ['m'], plot: 1, how: 'the area under v(t)' }, kin()],
    'P|t': [{ id: 'W', n: 1, since: 1, plot: 1, how: 'the area under P(t)' }],
    'E|t': [{ id: 'P', n: -1, plot: 1, how: 'the slope of E(t)' }],
    'i|t': [{ id: 'q', n: 1, plot: 1, how: 'the area under I(t)' }],
    'q|t': [{ id: 'i', n: -1, plot: 1, how: 'the slope of q(t)' }],
    'th|t': [{ id: 'w', n: -1, plot: 1, how: 'the slope of θ(t)' }, { id: 'v', n: -1, k: p => p.r, needs: ['r'], how: 'rω, for a point at the distance r' }, rot],
    'w|t': [{ id: 'al', n: -1, plot: 1, how: 'the slope of ω(t)' }, { id: 'th', n: 1, plot: 1, how: 'the area under ω(t)' }, { id: 'v', n: 0, k: p => p.r, needs: ['r'], how: 'rω, for a point at the distance r' },
      { id: 'tau', n: -1, k: p => p.I, needs: ['I'], how: 'Iα' }, { id: 'L', n: 0, k: p => p.I, needs: ['I'], how: 'Iω' }, rot],
    'al|t': [{ id: 'w', n: 1, plot: 1, how: 'the area under α(t)' }, { id: 'th', n: 2, plot: 1, how: 'the area under ω(t)' }, { id: 'tau', n: 0, k: p => p.I, needs: ['I'], how: 'Iα' }, rot],
    'tau|t': [{ id: 'L', n: 1, plot: 1, how: 'the area under τ(t)' }, { id: 'al', n: 0, k: p => 1 / p.I, needs: ['I'], how: 'τ/I' }, { id: 'w', n: 1, k: p => 1 / p.I, needs: ['I'], plot: 1, how: 'L/I' },
      { id: 'th', n: 2, k: p => 1 / p.I, needs: ['I'], plot: 1, how: 'the area under ω(t)' }, rot],
    'Phi|t': [{ id: 'emf', n: -1, k: p => -p.N, needs: ['N'], plot: 1, how: '−N times the slope of Φ(t)' }, { id: 'i', n: -1, k: p => -p.N / p.R, needs: ['N', 'R'], how: 'ε/R' }],
    'B|t': [{ id: 'Phi', n: 0, k: p => p.A, needs: ['A'], how: 'B·A, field straight through the loop' }, { id: 'emf', n: -1, k: p => -p.N * p.A, needs: ['N', 'A'], plot: 1, how: '−N·A times the slope of B(t)' },
      { id: 'i', n: -1, k: p => -p.N * p.A / p.R, needs: ['N', 'A', 'R'], how: 'ε/R' }],
    'F|x': [{ id: 'W', n: 1, since: 1, how: 'the area under F(x)' }, { id: 'K', n: 1, plot: 1, how: 'the area under F(x), when F is the net force' },
      { id: 'v', needs: ['m'], from: ['K'], fn: (v, p) => Math.sqrt(2 * v.K / p.m), as: ['K', (v, p) => 0.5 * p.m * v * v], plot: 1, how: '√(2K/m), the speed' }],
    'U|x': [{ id: 'F', n: -1, k: () => -1, plot: 1, how: 'minus the slope of U(x)' }, { id: 'K', n: 'c', k: () => -1, plot: 1, how: 'E − U, with the total energy E constant' },
      { id: 'v', needs: ['m'], from: ['K'], fn: (v, p) => Math.sqrt(2 * v.K / p.m), as: ['K', (v, p) => 0.5 * p.m * v * v], how: '√(2K/m), the speed' }],
    'V|x': [{ id: 'Ef', n: -1, k: () => -1, plot: 1, how: 'minus the slope of V(x)' }, { id: 'F', n: -1, k: p => -p.q, needs: ['q'], how: 'qE' }, { id: 'U', n: 0, k: p => p.q, needs: ['q'], how: 'qV' }],
    'Ef|x': [{ id: 'V', n: 1, k: () => -1, plot: 1, how: 'minus the area under E(x)' }, { id: 'F', n: 0, k: p => p.q, needs: ['q'], how: 'qE' }],
    'pr|vol': [{ id: 'W', n: 1, since: 1, plot: 1, how: 'the area under p(V), done by the gas' }],
  };
  const DEFAULT_PAR = { N: '1' };
  const X = ['t', 'x', 'vol', 'own'], Y = ['a', 'v', 'x', 'F', 'p', 'P', 'E', 'w', 'al', 'th', 'tau', 'i', 'q', 'B', 'Phi', 'U', 'V', 'Ef', 'pr', 'own'];

  // ---------- Reading what is typed ----------
  const norm = s => String(s ?? '').trim().replace(/[−–]/g, '-').replace(/µ/g, 'μ');
  const plain = u => u.replace(/\s+/g, '').replace(/[·*×]/g, '').replace(/\^?2/g, '²').replace(/\^?3/g, '³').replace(/^u(?=[A-Z])/, 'μ').replace(/ohm/i, 'Ω').replace(/^deg/, '°');
  // '9', '9,5', '1.2e-3', '1.2·10^-3', '32 km/h' → a number in SI units; unit: what it is in when none is typed. null: not a number.
  function num(text, units = {}, unit) {
    const m = norm(text).match(/^([+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+))(?:e([+-]?\d+)|\s*[·*×x]\s*10\^?([+-]?\d+))?\s*(.*)$/i);
    if (!m) return null;
    const x = Number(m[1].replace(',', '.') + 'e' + (m[2] ?? m[3] ?? 0));
    if (!m[4]) return x * (units[unit] ?? 1);
    const u = Object.keys(units).find(k => k && plain(k) === plain(m[4]));
    return u === undefined ? null : x * units[u];
  }
  // A ±: '0.1', '2 cm' or '5%' of x (in SI units)
  function pm(text, x, units, unit) {
    const s = norm(text).replace(/^±\s*/, '');
    if (!s) return 0;
    const pct = s.match(/^(.*?)\s*%$/), v = pct ? num(pct[1]) : num(s, units, unit);
    return v === null || v < 0 ? null : pct ? Math.abs(x) * v / 100 : v;
  }
  // The points as a list, one per line: x, y or x, y, ± y
  function parsePoints(text) {
    const pts = [], bad = [];
    String(text).split('\n').forEach((line, i) => {
      if (!line.trim()) return;
      const s = norm(line);
      let l = s.split(/\s*(?:[;\t]|,(?=\s))\s*|\s+/).filter(Boolean);
      if (l.length === 1) l = s.split(',');
      const v = l.map(w => num(w));
      if (v.length < 2 || v.length > 3 || v.some(n => n === null) || v[2] < 0) bad.push(i + 1); else pts.push(v);
    });
    // in order of x; points at the same x keep the order they were typed in
    return { pts: pts.map((p, i) => [p, i]).sort((a, b) => a[0][0] - b[0][0] || a[1] - b[1]).map(p => p[0]), bad };
  }

  const info = (ax, side) => ax.q === 'own' ? [ax.name?.trim() || (side === 'x' ? 'x' : 'y'), ax.name?.trim() || 'Your quantity', { [ax.unit?.trim() || '']: 1 }] : Q[ax.q];
  const per = u => /[/·]/.test(u) ? `(${u})` : u;

  // The quantities the axes give: [{id, sym, name, units, unit, ...rule}], the curve itself first
  function quantities(scene) {
    const xi = info(scene.x, 'x'), yi = info(scene.y, 'y'), rule = RULES[scene.y.q + '|' + scene.x.q];
    const fx = xi[2][scene.x.unit] ?? 1, fy = yi[2][scene.y.unit] ?? 1, uy = scene.y.unit || '1', ux = scene.x.unit;
    const own = [
      { id: 'slope', sym: 'slope', name: 'Slope', units: { [ux ? `${per(uy)}/${per(ux)}` : scene.y.unit || '']: fy / fx }, n: -1, plot: 1, how: 'the slope of the curve' },
      { id: 'area', sym: 'area', name: 'Area', units: { [[scene.y.unit, ux].filter(Boolean).join('·')]: fy * fx }, n: 1, since: 1, plot: 1, how: 'the area under the curve' },
    ];
    const has = n => rule?.some(r => r.n === n && !r.needs);
    const l = [{ id: 'y', sym: yi[0], name: yi[1], units: yi[2], n: 0, base: 1, how: 'read off the graph' },
      ...(rule || []).map(r => ({ sym: Q[r.id][0], name: Q[r.id][1], units: Q[r.id][2], ...r })),
      // the plain slope (and area) when they have no name of their own; the area under x(t) or E(t) means nothing
      ...own.filter(o => !has(o.n) && (!rule || o.n < 0)).map(o => ({ ...o, plot: !rule }))];
    for (const o of l) {
      const want = o.base ? scene.y.unit : scene.units?.[o.id];
      o.unit = want in o.units ? want : Object.keys(o.units)[0];
      o.f = o.units[o.unit];
    }
    return l;
  }

  // ---------- The graph and its constants ----------
  // M: {x: [], y: [], kn: [values], par: {}}. The pieces are found on the drawn graph, so ± can move the points a little.
  function solve(scene) {
    const errors = [], warns = [], qs = quantities(scene), byId = Object.fromEntries(qs.map(o => [o.id, o]));
    byId[scene.y.q] ??= byId.y;                // the curve goes by its own name too
    const xi = info(scene.x, 'x'), ux = scene.x.unit, fx = xi[2][ux] ?? 1, fy = byId.y.f, xs = xi[0];
    const pts = scene.pts || [], P = pts.map(p => [p[0] * fx, p[1] * fy]);
    const M = { x: P.map(p => p[0]), y: P.map(p => p[1]), kn: [], par: {} }, inputs = [];
    const uxs = pm(scene.ux, 0, xi[2], ux), uys = pm(/%/.test(scene.uy || '') ? '' : scene.uy, 0, byId.y.units, byId.y.unit);
    if (uxs === null || /%/.test(scene.ux || '')) errors.push(`The ± on ${xs} is not a number.`);
    if (uys === null) errors.push(`The ± on ${byId.y.sym} is not a number.`);

    // Constants
    const pars = [...new Set(qs.flatMap(o => o.needs || []))], out = { errors, warns, qs, pars, xs, ux, fx, ok: false };
    for (const k of pars) {
      const t = scene.par?.[k], text = norm(t?.v) || DEFAULT_PAR[k];
      if (!text) continue;
      const units = PARS[k][2], u0 = Object.keys(units)[0], v = num(text, units, u0), u = v === null ? 0 : pm(t?.u, v, units, u0);
      if (v === null) { errors.push(`${PARS[k][1]}: “${text}” is not a number with a unit I know.`); continue; }
      if (k !== 'q' && !(v > 0)) { errors.push(`${PARS[k][1]} must be more than 0.`); continue; }
      if (u === null) errors.push(`${PARS[k][1]}: the ± is not a number.`);
      M.par[k] = v;
      if (u > 0) inputs.push([u, (m, d) => { m.par[k] += d; }]);
    }
    const lacks = o => (o.needs || []).filter(k => !(k in M.par));
    if (P.length < 2) return out;
    const lo = M.x[0], hi = M.x.at(-1), T = hi - lo;
    if (!(T > 0)) { errors.push('The points must not all be above each other.'); return out; }

    // Pieces: a pair of points with some width
    const segs = [];
    for (let i = 0; i + 1 < P.length; i++) if (M.x[i + 1] > M.x[i]) segs.push(i);
    const eps = 1e-9 * T;
    const inside = x => x > lo - eps && x < hi + eps;
    // The piece at x: side -1 just before it, +1 just after it
    const pieceAt = (x, side) => {
      const s = side < 0 ? segs.findIndex(i => x <= M.x[i + 1] + eps) : segs.findIndex(i => x < M.x[i + 1] - eps);
      return s < 0 ? segs.length - 1 : s;
    };
    function build(m) {                        // slope, y, A and B at the start of each piece
      let A = 0, B = 0;
      const c = segs.map(i => {
        const h = m.x[i + 1] - m.x[i], s = (m.y[i + 1] - m.y[i]) / h, o = { x: m.x[i], s, y: m.y[i], A, B };
        B += A * h + m.y[i] * h * h / 2 + s * h ** 3 / 6; A += m.y[i] * h + s * h * h / 2;
        return o;
      });
      return { m, c };
    }
    // A quantity at x as a number and what it needs of the three constants: [number, [C1, C2, C3]]
    function form(o, g, x, side) {
      const c = g.c[pieceAt(x, side)], h = x - c.x, k = o.k ? o.k(g.m.par) : 1;
      if (o.n === -1) return [k * c.s, [0, 0, 0]];
      if (o.n === 0) return [k * (c.y + c.s * h), [0, 0, 0]];
      if (o.n === 'c') return [k * (c.y + c.s * h), [0, 0, 1]];
      if (o.n === 1) return [k * (c.A + c.y * h + c.s * h * h / 2), [k, 0, 0]];
      return [k * (c.B + c.A * h + c.y * h * h / 2 + c.s * h ** 3 / 6), [k * (x - lo), k * T, 0]];
    }
    const small = (f, f0) => f.every((v, j) => Math.abs(v) <= 1e-9 * Math.max(...f0.map(Math.abs)));
    function reduce(rows, val, f0) {           // put the known constants in: [number, what is still unknown]
      let f = [...f0];
      for (const r of rows) { const k = f[r.p]; if (k) { val += k * r.b; f = f.map((v, j) => j === r.p ? 0 : v - k * r.f[j]); } }
      return [val, f];
    }

    // Known values
    const kn = [];
    (scene.known || []).forEach((k, i) => {
      if (!norm(k.v) && !norm(k.at)) return;
      const o = byId[k.q];
      if (!o || !(o.n !== undefined || o.as) || o.since) { warns.push('One known value is for a quantity that these axes don’t give, so it is not used.'); return; }
      const name = `${o.sym}(${norm(k.at) || '?'}${norm(k.at) && num(k.at) !== null && ux ? ' ' + ux : ''})`;
      const at = num(k.at, xi[2], ux), v = num(k.v, o.units, o.unit);
      if (at === null || v === null) { if (norm(k.v) && norm(k.at)) warns.push(`Known value ${name} = ${k.v}: ${at === null ? 'the place' : 'the value'} is not a number with a unit I know, so it is not used.`); return; }
      const u = pm(k.u, v, o.units, o.unit);
      if (u === null) { errors.push(`Known value ${name}: the ± is not a number.`); return; }
      const need = lacks(o);
      if (need.length) { warns.push(`${name} = ${norm(k.v)} can be used when you give ${need.map(p => PARS[p][0]).join(' and ')}.`); return; }
      if (!inside(at)) { warns.push(`${name} is outside the graph, which goes from ${show(lo / fx)} to ${show(hi / fx)}${ux ? ' ' + ux : ''}. It is not used until you draw that far.`); return; }
      const j = M.kn.push(v) - 1;
      if (u > 0) inputs.push([u, (m, d) => { m.kn[j] += d; }]);
      kn.push({ i, o, at, j, u, name, text: norm(k.v) });
    });
    const target = (k, m) => k.o.as ? [byId[k.o.as[0]], k.o.as[1](m.kn[k.j], m.par)] : [k.o, m.kn[k.j]];
    // Solve for the constants, taking the known values in order. used/spare: which ones it took.
    function constants(g, note) {
      const rows = [];
      for (const k of kn) {
        const [o, v] = target(k, g.m), [a, f0] = form(o, g, k.at, k.at > hi - eps ? -1 : 1);
        const [got, f] = reduce(rows, a, f0);
        if (small(f, f0.some(Boolean) ? f0 : [1])) { note?.(k, got, v, o); continue; }
        const p = f.reduce((b, c, j) => Math.abs(c) > Math.abs(f[b]) ? j : b, 0), r = { p, f: f.map(c => c / f[p]), b: (v - got) / f[p] };
        for (const q of rows) { const c = q.f[p]; q.f = q.f.map((w, j) => w - c * r.f[j]); q.b -= c * r.b; }
        rows.push(r); if (note) k.used = true;
      }
      return rows;
    }
    // One quantity: at x, or its change from x1 to x (x1 given). null: the graph and the known values don't tell.
    function value(o, m, g, rows, x, side, x1, side1) {
      if (lacks(o).length) return null;
      if (o.fn) {
        const one = (X, S) => { const v = {}; for (const id of o.from) { v[id] = value(byId[id], m, g, rows, X, S); if (v[id] === null) return null; } return o.fn(v, m.par); };
        const a = one(x, side), b = x1 === undefined ? 0 : one(x1, side1);
        return a === null || b === null ? null : a - b;
      }
      let [a, f0] = form(o, g, x, side);
      if (o.since && x1 === undefined) return null;
      if (x1 !== undefined) { const [b, h] = form(o, g, x1, side1); a -= b; f0 = f0.map((v, j) => v - h[j]); }
      const [val, f] = reduce(rows, a, f0);
      const size = o.n === 2 ? T : 1, k = Math.abs(o.k ? o.k(m.par) : 1) || 1;
      return f.every(v => Math.abs(v) <= 1e-9 * size * k) ? val : null;
    }
    const g0 = build(M), top = Math.max(...M.y.map(Math.abs)) || 1;

    // ± on the points: y of each point, and x of each place (the points of a jump move together)
    const cloneM = () => ({ x: [...M.x], y: [...M.y], kn: [...M.kn], par: { ...M.par } });
    pts.forEach((p, i) => {
      const u = p[2] !== undefined ? p[2] * fy : /%/.test(scene.uy || '') ? pm(scene.uy, P[i][1]) : uys;
      if (u === null && !errors.length) errors.push(`The ± on ${byId.y.sym} is not a number.`);
      if (u > 0) inputs.push([u, (m, d) => { m.y[i] += d; }]);
    });
    if (uxs > 0) [...new Set(M.x)].forEach(v => {
      const l = M.x.flatMap((w, i) => w === v ? [i] : []);
      inputs.push([uxs, (m, d) => l.forEach(i => { m.x[i] += d; })]);
    });
    if (errors.length) return out;

    const rows0 = constants(g0, (k, got, v, o) => {
      const tol = 0.01 * Math.max(Math.abs(v), Math.abs(got), o.n === 0 || o.n === 'c' ? 0.05 * top : 0);
      const unit = o.unit ? ' ' + o.unit : '';
      const diff = Math.abs(got - v);
      if (diff > tol && diff > 2 * Math.hypot(sigma((m, g, r, skip) => reduce(r, ...form(o, g, k.at, k.at > hi - eps ? -1 : 1))[0]), k.u))
        warns.push(`${k.name} = ${k.text} does not fit: the graph and the values before it give ${show(got / o.f)}${unit}${k.o.as ? ' for ' + o.sym : ''}. It is not used.`);
    });
    // The ± of f(m, g, rows): each input moved a little, one at a time
    function sigma(f) {
      let s = 0;
      for (const [u, move] of inputs) {
        const e = [1, -1].map(d => { const m = cloneM(); move(m, d * u * 1e-3); const g = build(m); return f(m, g, constants(g)); });
        s += ((e[0] - e[1]) / 2e-3) ** 2;
      }
      return Math.sqrt(s);
    }
    // {x, u} in SI units, or null. At a corner or a jump the slope (or the value) differs: then after: {x, u} too.
    const pair = (o, f) => {
      const x = f(M, g0, rows0);
      return x === null ? null : Number.isFinite(x) ? { x, u: sigma(f) } : { x: NaN, u: 0 };
    };
    function at(id, x) {
      const o = byId[id];
      if (!inside(x)) return null;
      const L = x > lo + eps ? pair(o, (m, g, r) => value(o, m, g, r, x, -1)) : null, R = x < hi - eps ? pair(o, (m, g, r) => value(o, m, g, r, x, 1)) : null;
      if (!L || !R) return L || R;
      const scale = Math.max(Math.abs(L.x), Math.abs(R.x), 1e-9 * top);
      return Math.abs(L.x - R.x) > 1e-7 * scale ? { ...L, after: R } : R;
    }
    // From x1 up to x2 (x1 < x2)
    function change(id, x1, x2) {
      const o = byId[id];
      if (!inside(x1) || !inside(x2)) return null;
      const s1 = x1 > hi - eps ? -1 : 1, s2 = x2 < lo + eps ? 1 : -1;
      return pair(o, (m, g, r) => value(o, m, g, r, x2, s2, x1, s1));
    }
    const area = (x1, x2) => pair(null, (m, g) => { const f = (x, s) => form({ n: 1 }, g, x, s)[0]; return f(x2, x2 < lo + eps ? 1 : -1) - f(x1, x1 > hi - eps ? -1 : 1); });
    // The straight pieces from x1 to x2: [{x1, x2, y1, y2, area}]
    const pieces = (x1, x2) => segs.map((i, s) => {
      const a = Math.max(x1, M.x[i]), b = Math.min(x2, M.x[i + 1]), c = g0.c[s];
      const y1 = c.y + c.s * (a - c.x), y2 = c.y + c.s * (b - c.x);
      return { x1: a, x2: b, y1, y2, area: (y1 + y2) / 2 * (b - a) };
    }).filter(p => p.x2 - p.x1 > eps);
    // The curve of a quantity, for drawing: a list of [x, value] per piece. delta: it is the change since the start.
    function curve(id) {
      const o = byId[id], delta = value(o, M, g0, rows0, lo, 1) === null;
      const l = segs.map(i => {
        const n = o.n === 0 || o.n === 'c' || o.n === -1 ? 1 : 32, out = [];
        for (let j = 0; j <= n; j++) { const x = M.x[i] + (M.x[i + 1] - M.x[i]) * j / n; out.push([x, delta ? value(o, M, g0, rows0, x, j ? -1 : 1, lo, 1) : value(o, M, g0, rows0, x, j ? -1 : 1)]); }
        return out;
      });
      return l.some(p => p.some(v => v[1] === null)) ? null : { delta, pieces: l };
    }
    return Object.assign(out, { ok: true, lo, hi, at, change, area, pieces, curve, lacks: id => lacks(byId[id]), used: kn.filter(k => k.used), inside });
  }

  // ---------- Axes ----------
  function show(x, sig = 4) { return String(Number(Number(x).toPrecision(sig))).replace('-', '−'); }
  // A round step that gives about n lines
  function niceStep(span, n = 6) {
    const e = 10 ** Math.floor(Math.log10(span / n)), r = span / n / e;
    return Number(((r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * e).toPrecision(12));
  }
  // The small squares that clicks snap to: 1 → 5 parts, 2 → 4, 5 → 5
  const snapStep = step => { const d = Math.round(step / 10 ** Math.floor(Math.log10(step) + 1e-9) * 1e6) / 1e6; return step / (d === 2 || d === 3 || d === 4 ? 4 : 5); };
  const range = (ax, side) => {
    const a = num(ax.min), b = num(ax.max), s = num(ax.step);
    if (a === null || b === null || !(b > a)) return null;
    const step = s > 0 && (b - a) / s <= 60 ? s : niceStep(b - a, side === 'x' ? 8 : 6);
    return { a, b, step, snap: snapStep(step) };
  };

  return { Q, PARS, X, Y, DEFAULT_PAR, num, parsePoints, info, quantities, solve, range, niceStep, show };
})();
