// The chemistry of the Chemistry solver: reading formulas and equations, balancing, oxidation numbers, electron
// configurations, shapes, equilibria and so on. Only calculations, no page: the calculators that use it are in
// solver-cards.js, and its numbers come from solver-data.js. Everything is in CHEMCALC, so no other names reach the page.
//
// Formulas are typed as in the exams' text: Fe2(SO4)3, FeCl3·6H2O (or *6H2O), [Fe(CN)6]3-, SO4^2- or SO4 2-, Cu2+, e-.
// Without ^ or a space, digits before the sign are the charge of a single element (Cu2+, S2-) or after a bracket, and
// otherwise only the last of several digits is (SO42-); NH4+ and MnO4- have charge 1.
const CHEMCALC = (() => {
  const D = CHEM_DATA;
  const R = 8.314462618, RATM = 0.082057366, F = 96485.33212, NA = 6.02214076e23, H = 6.62607015e-34, C0 = 2.99792458e8, EV = 1.602176634e-19;
  const EL = {}; D.elements.forEach(([s, name, da, M, en, ie, r], i) => { EL[s] = { s, Z: i + 1, name, da, M, en, ie, r }; });
  const fail = msg => { throw new Error(msg); };

  // ---- Numbers ----
  const fmt = (x, sig = 4) => {
    if (x === undefined || x === null || Number.isNaN(x)) return '?';
    if (!Number.isFinite(x)) return x > 0 ? '∞' : '−∞';
    if (x === 0) return '0';
    const a = Math.abs(x);
    let s;
    if (a >= 1e5 || a < 1e-3) { const [m, e] = x.toExponential(sig - 1).split('e'); s = `${m.includes('.') ? m.replace(/\.?0+$/, '') : m}·10^${Number(e)}`; }
    else s = String(Number(x.toPrecision(sig)));
    return s.replace(/-/g, '−');
  };
  // A number as typed: 0,5 and 1.2·10^-3 and 1.2e-3 and simple sums such as 0.60/3 all work. NaN when it is not one.
  function num(s) {
    if (typeof s === 'number') return s;
    s = String(s ?? '').trim().replace(/−|–/g, '-').replace(/(\d),(\d)/g, '$1.$2').replace(/\s*[·×x*]\s*10\s*\^?\s*\(?([-+]?\d+)\)?/g, 'e$1').replace(/×|·/g, '*');
    if (!s) return NaN;
    if (Number.isFinite(Number(s))) return Number(s);
    try { return expr(s); } catch { return NaN; }
  }
  // Sums with + - * / ^ ( ), sqrt ln log exp, pi and M(formula) for a molar mass. No eval, so nothing else can run.
  function expr(text) {
    let i = 0;
    const s = String(text).replace(/−|–/g, '-').replace(/×|·/g, '*').replace(/(\d),(\d)/g, '$1.$2');
    const ws = () => { while (/\s/.test(s[i] || '')) i++; };
    const eat = c => { ws(); if (s[i] === c) { i++; return true; } return false; };
    const FN = { sqrt: Math.sqrt, ln: Math.log, log: Math.log10, log10: Math.log10, exp: Math.exp, abs: Math.abs };
    const CONST = { pi: Math.PI, R, F, NA, h: H, c: C0 };
    function atom() {
      ws();
      if (eat('(')) { const x = sum(); if (!eat(')')) fail('A ) is missing'); return x; }
      const n = /^(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i.exec(s.slice(i));
      if (n) { i += n[0].length; return Number(n[0]); }
      const w = /^[A-Za-z]\w*/.exec(s.slice(i)); if (!w) fail('Can\'t read this sum');
      i += w[0].length;
      if (w[0] === 'M' && eat('(')) { let d = 1, j = i; for (; j < s.length && d; j++) d += s[j] === '(' ? 1 : s[j] === ')' ? -1 : 0; const f = s.slice(i, j - 1); i = j; return mass(f); }
      if (FN[w[0]]) { if (!eat('(')) fail(`${w[0]} needs ( )`); const x = sum(); if (!eat(')')) fail('A ) is missing'); return FN[w[0]](x); }
      if (w[0] in CONST) return CONST[w[0]];
      return fail(`Unknown name ${w[0]}`);
    }
    function pow() { const x = atom(); return eat('^') ? x ** unary() : x; }
    function unary() { return eat('-') ? -unary() : eat('+') ? unary() : pow(); }
    function prod() { let x = unary(); for (;;) { if (eat('*')) x *= unary(); else if (eat('/')) x /= unary(); else return x; } }
    function sum() { let x = prod(); for (;;) { if (eat('+')) x += prod(); else if (eat('-')) x -= prod(); else return x; } }
    const x = sum(); ws();
    if (i < s.length) fail('Can\'t read this sum');
    return x;
  }

  // ---- Formulas ----
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const cache = new Map();
  // { text: without state and charge, atoms: { Fe: 2 }, charge, state: 's|l|g|aq|', key: 'SO4^2-' }
  function formula(input) {
    const raw = String(input).trim();
    if (cache.has(raw)) return cache.get(raw);
    let s = raw.replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/[⁰¹²³⁴-⁹⁺⁻]+/g, m => '^' + [...m].map(c => c === '⁺' ? '+' : c === '⁻' ? '-' : SUPS.indexOf(c)).join(''))
      .replace(/−|–/g, '-').replace(/[*•∙.⋅]/g, '·');
    let state = '';
    s = s.replace(/\s*\((s|l|g|aq)\)\s*$/i, (_, x) => { state = x.toLowerCase(); return ''; }).trim();
    let charge = 0, text = s;
    if (/^e(\^?-)?$/.test(s)) { const e = { text: 'e', atoms: {}, charge: -1, state: '', key: 'e^-' }; cache.set(raw, e); return e; }
    let m;
    if ((m = /^(.*?)\s*\^\s*\{?(\d*)([+-])(\d*)\}?$/.exec(s)) || (m = /^(.*\S)\s+(\d*)([+-])()$/.exec(s))) { text = m[1]; charge = Number(m[2] || m[4] || 1) * (m[3] + '1'); }
    else if ((m = /^(.*?)([+-]+)$/.exec(s))) {
      const sign = Number(m[2][0] + '1');
      if (m[2].length > 1) { text = m[1]; charge = sign * m[2].length; }
      else {
        const d = /^(.*?)(\d*)$/.exec(m[1]), one = /^[A-Z][a-z]?$/.test(d[1]);
        if (!d[2]) { text = m[1]; charge = sign; }
        else if (/[\])]$/.test(d[1]) && (/\]$/.test(d[1]) || d[2].length > 1) || (one && d[2].length === 1 && !(d[1] === 'I' && d[2] === '3'))) { const last = /\]$/.test(d[1]) || one ? d[2] : d[2].slice(-1); text = d[1] + d[2].slice(0, d[2].length - last.length); charge = sign * Number(last); }
        else if (d[2].length > 1) { text = d[1] + d[2].slice(0, -1); charge = sign * Number(d[2].slice(-1)); }
        else { text = m[1]; charge = sign; }
      }
    }
    text = text.replace(/\s+/g, '');
    if (!text) fail('A formula is missing');
    const atoms = {};
    const add = (a, k) => { for (const [e, n] of Object.entries(a)) atoms[e] = (atoms[e] || 0) + n * k; };
    for (const part of text.split('·')) {
      const c = /^(\d*)(.*)$/.exec(part);
      add(group(c[2], raw), Number(c[1] || 1));
    }
    const q = charge ? `^${Math.abs(charge) > 1 ? Math.abs(charge) : ''}${charge > 0 ? '+' : '-'}` : '';
    const out = { text, atoms, charge, state, key: text + q };
    cache.set(raw, out);
    return out;
  }
  function group(s, raw) {
    let i = 0;
    const read = close => {
      const at = {};
      while (i < s.length) {
        const c = s[i];
        if (c === close) { i++; return at; }
        let inner;
        if (c === '(' || c === '[' || c === '{') { i++; inner = read(c === '(' ? ')' : c === '[' ? ']' : '}'); }
        else {
          const e = /^[A-Z][a-z]?/.exec(s.slice(i));
          if (!e) fail(`Can't read "${raw}": use capital letters as in the periodic table, for example NaCl`);
          let sym = e[0];
          if (!EL[sym] && sym === 'Ph') { i += 2; inner = { C: 6, H: 5 }; }
          else {
            if (!EL[sym]) sym = sym[0];
            if (!EL[sym]) fail(`There is no element "${e[0]}" in "${raw}"`);
            i += sym.length; inner = { [sym]: 1 };
          }
        }
        const n = /^\d+/.exec(s.slice(i)); if (n) i += n[0].length;
        for (const [e, k] of Object.entries(inner)) at[e] = (at[e] || 0) + k * (n ? Number(n[0]) : 1);
      }
      if (close) fail(`A ${close} is missing in "${raw}"`);
      return at;
    };
    return read('');
  }
  const mass = f => { const a = typeof f === 'string' ? formula(f).atoms : f.atoms; return Object.entries(a).reduce((s, [e, n]) => s + EL[e].M * n, 0); };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // A formula with raised and lowered numbers, as HTML
  function show(f, state = true) {
    f = typeof f === 'string' ? formula(f) : f;
    if (f.key === 'e^-') return 'e<sup>−</sup>';
    const [t, q = ''] = f.key.split('^');
    const body = t.split('·').map((p, i) => i ? p.replace(/^(\d*)(.*)$/, (_, n, r) => n + r.replace(/\d+/g, '<sub>$&</sub>')) : p.replace(/\d+/g, '<sub>$&</sub>')).join('·');
    return `<span class="cf">${body}${q ? `<sup>${q.replace('-', '−')}</sup>` : ''}${state && f.state ? `<small>(${f.state})</small>` : ''}</span>`;
  }

  // ---- Exact linear algebra on small integers ----
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  const qsub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), qmul = (a, b) => Q(a[0] * b[0], a[1] * b[1]), qdiv = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
  const toQ = x => { let d = 1; while (Math.abs(x * d - Math.round(x * d)) > 1e-9 && d < 1e6) d++; return Q(BigInt(Math.round(x * d)), BigInt(d)); };
  function rref(rows) {
    const A = rows.map(r => r.map(toQ)), piv = [];
    let r = 0;
    for (let c = 0; r < A.length && c < A[0].length; c++) {
      const p = A.findIndex((x, i) => i >= r && x[c][0] !== 0n); if (p < 0) continue;
      [A[r], A[p]] = [A[p], A[r]];
      const k = A[r][c]; A[r] = A[r].map(x => qdiv(x, k));
      A.forEach((row, i) => { if (i !== r && row[c][0] !== 0n) { const m = row[c]; A[i] = row.map((x, j) => qsub(x, qmul(m, A[r][j]))); } });
      piv.push(c); r++;
    }
    return { A, piv };
  }
  // Integer vectors x with rows·x = 0
  function nullspace(rows, n) {
    const { A, piv } = rref(rows), out = [];
    for (let free = 0; free < n; free++) {
      if (piv.includes(free)) continue;
      const v = Array.from({ length: n }, () => Q(0n)); v[free] = Q(1n);
      piv.forEach((c, i) => { v[c] = qmul(Q(-1n), A[i][free]); });
      out.push(integers(v));
    }
    return out;
  }
  function integers(v) {
    const l = v.reduce((a, [, d]) => a * d / gcd(a, d), 1n), ints = v.map(([n, d]) => n * (l / d));
    const g = ints.reduce((a, x) => gcd(a, x), 0n) || 1n;
    return ints.map(x => Number(x / g));
  }

  // ---- Reactions ----
  // Reads '2 Fe2+ + Cl2 -> 2 Fe3+ + 2 Cl-': { left: [{ f, n, typed }], right }. typed: the number was written.
  function side(text) {
    return String(text).split(/\+(?=\s*(?:\d|[A-Z([]|e(?:\^?[-−]|\s|$)))/).map(x => x.trim()).filter(Boolean).map(x => {
      const m = /^(\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?|½)?\s*(.+)$/.exec(x);
      const t = m[1] === '½' ? .5 : m[1] ? m[1].includes('/') ? Number(m[1].split('/')[0]) / Number(m[1].split('/')[1]) : Number(m[1].replace(',', '.')) : 1;
      return { f: formula(m[2]), n: t, typed: !!m[1] };
    });
  }
  function equation(text) {
    const p = String(text).replace(/<=>|<->|⇌|↔|⟶|→|=>|-->|->|=/, '\u0001').split('\u0001');
    if (p.length !== 2 || !p[0].trim() || !p[1].trim()) fail('Write the reaction with an arrow, for example H2 + O2 -> H2O');
    return { left: side(p[0]), right: side(p[1]) };
  }
  const ELECTRON = formula('e^-'), WATER = formula('H2O'), HPLUS = formula('H^+'), HYDROXIDE = formula('OH^-');
  const elementsOf = fs => [...new Set(fs.flatMap(f => Object.keys(f.atoms)))];
  const isBalanced = r => {
    const all = [...r.left.map(x => ({ ...x, k: 1 })), ...r.right.map(x => ({ ...x, k: -1 }))];
    return elementsOf(all.map(x => x.f)).every(e => Math.abs(all.reduce((s, x) => s + x.k * x.n * (x.f.atoms[e] || 0), 0)) < 1e-9) && Math.abs(all.reduce((s, x) => s + x.k * x.n * x.f.charge, 0)) < 1e-9;
  };
  // Balances an equation. mode: '' as written, 'acid' (adds H+ and H2O), 'base' (adds OH- and H2O); half: adds electrons.
  // What is added goes on whichever side it is needed. Returns { left, right, notes, electrons } with whole numbers.
  function balance(r, mode = '', half = false) {
    const notes = [], extra = [];
    let L = r.left.map(x => x.f), Rr = r.right.map(x => x.f);
    if (mode) { const drop = f => !['H^+', 'H3O^+', 'OH^-', 'H2O'].includes(f.key); L = L.filter(drop); Rr = Rr.filter(drop); extra.push(mode === 'acid' ? HPLUS : HYDROXIDE, WATER); }
    if (half) { L = L.filter(f => f !== ELECTRON); Rr = Rr.filter(f => f !== ELECTRON); extra.push(ELECTRON); }
    const uniq = l => l.filter((f, i) => l.findIndex(g => g.key === f.key && g.state === f.state) === i);
    L = uniq(L); Rr = uniq(Rr);
    const sp = [...L, ...Rr, ...extra], sg = [...L.map(() => 1), ...Rr.map(() => -1), ...extra.map(() => 1)], nl = L.length + Rr.length;
    const els = elementsOf(sp);
    for (const e of els) {
      const l = L.some(f => f.atoms[e]), q = Rr.some(f => f.atoms[e]), x = extra.some(f => f.atoms[e]);
      if (!x && l !== q) fail(`${e} is only on one side of the arrow`);
    }
    const rows = els.map(e => sp.map((f, i) => sg[i] * (f.atoms[e] || 0)));
    rows.push(sp.map((f, i) => sg[i] * f.charge));
    let N = nullspace(rows, sp.length);
    // With hydrogen peroxide giving oxygen, all of the O2 comes from the peroxide: one O2 for each H2O2.
    const pi = sp.findIndex(f => f.key === 'H2O2'), oi = sp.findIndex(f => f.key === 'O2');
    if (N.length > 1 && pi >= 0 && oi >= 0 && sg[pi] !== sg[oi]) {
      rows.push(sp.map((_, i) => i === pi ? 1 : i === oi ? -1 : 0)); N = nullspace(rows, sp.length);
      notes.push('All O₂ is taken to come from H₂O₂ (O goes from −1 to 0).');
    }
    const good = v => v.slice(0, nl).every(x => x > 0) ? v : v.slice(0, nl).every(x => x < 0) ? v.map(x => -x) : null;
    let v = N.length === 1 ? good(N[0]) : null;
    if (N.length > 1 && N.length < 4) {
      const lim = N.length === 2 ? 14 : 6, tot = x => x.reduce((a, b) => a + Math.abs(b), 0);
      const walk = (i, acc) => {
        if (i === N.length) { const g = good(acc); if (g) { const d = Number(g.reduce((a, x) => gcd(a, BigInt(x)), 0n)); const w = g.map(x => x / d); if (!v || tot(w) < tot(v)) v = w; } return; }
        for (let k = -lim; k <= lim; k++) walk(i + 1, acc.map((x, j) => x + k * N[i][j]));
      };
      walk(0, sp.map(() => 0));
      if (v) notes.push('This reaction can be balanced in more than one way; the smallest set of numbers is shown. Check it against the electrons, or split it into half-reactions.');
    }
    if (!v) fail(mode || half ? 'This can\'t be balanced. Check the formulas and charges.' : 'This can\'t be balanced as written. Check the formulas, or choose acidic or basic solution to add H⁺, OH⁻ and H₂O.');
    const left = [], right = [];
    sp.forEach((f, i) => { const n = sg[i] * v[i]; if (n > 0) left.push({ f, n }); else if (n < 0) right.push({ f, n: -n }); });
    const res = { left, right, notes };
    try { res.electrons = electrons(res); } catch { res.electrons = null; }
    return res;
  }
  const coef = n => n === 1 ? '' : fmt(n) + ' ';
  const eqHtml = r => `${r.left.map(x => coef(x.n) + show(x.f)).join(' + ')} → ${r.right.map(x => coef(x.n) + show(x.f)).join(' + ')}`;

  // ---- Oxidation numbers ----
  const FIXED = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Fr: 1, Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Ra: 2, Al: 3, Zn: 2, Cd: 2, Ag: 1, Sc: 3, Y: 3, Ga: 3 };
  const NEG = { F: -1, O: -2, N: -3, Cl: -1, Br: -1, I: -1, S: -2, Se: -2, Te: -2, P: -3, As: -3, C: -4, Si: -4 };
  const PEROXIDES = new Set(['H2O2', 'Li2O2', 'Na2O2', 'K2O2', 'MgO2', 'CaO2', 'SrO2', 'BaO2', 'O2^2-', 'HO2^-']);
  // Groups with known oxidation numbers, for formulas with more than one unknown element
  const FRAGMENTS = [['CH3COO', { C: 0, H: 1, O: -2 }], ['C2H3O2', { C: 0, H: 1, O: -2 }], ['SCN', { S: -2, C: 4, N: -3 }], ['NCS', { S: -2, C: 4, N: -3 }], ['CNO', { C: 4, N: -3, O: -2 }], ['OCN', { C: 4, N: -3, O: -2 }], ['CN', { C: 2, N: -3 }],
    ['NH4', { N: -3, H: 1 }], ['NH3', { N: -3, H: 1 }], ['CO3', { C: 4, O: -2 }], ['C2O4', { C: 3, O: -2 }], ['CO', { C: 2, O: -2 }], ['NO3', { N: 5, O: -2 }], ['NO2', { N: 3, O: -2 }], ['S2O3', { S: 2, O: -2 }], ['SO4', { S: 6, O: -2 }], ['SO3', { S: 4, O: -2 }],
    ['PO4', { P: 5, O: -2 }], ['ClO4', { Cl: 7, O: -2 }], ['ClO3', { Cl: 5, O: -2 }], ['ClO2', { Cl: 3, O: -2 }], ['CrO4', { Cr: 6, O: -2 }], ['Cr2O7', { Cr: 6, O: -2 }], ['MnO4', { Mn: 7, O: -2 }]];
  // [{ e, n: atoms, ox }], an element twice when it has two oxidation numbers (NH4NO3)
  function oxidation(f) {
    f = typeof f === 'string' ? formula(f) : f;
    const els = Object.keys(f.atoms), known = {};
    if (els.length === 1) { const e = els[0]; return [{ e, n: f.atoms[e], ox: f.charge / f.atoms[e] }]; }
    if (f.key === 'FeS2') return [{ e: 'Fe', n: 1, ox: 2 }, { e: 'S', n: 2, ox: -1 }];
    const metalOnly = els.every(e => e === 'H' || EL[e].en < 2.1);
    const base = left => {
      const o = {};
      for (const e of Object.keys(left)) {
        if (e === 'F') o[e] = -1;
        else if (FIXED[e]) o[e] = FIXED[e];
        else if (e === 'H') o[e] = metalOnly ? -1 : 1;
        else if (e === 'O' && !left.F) o[e] = PEROXIDES.has(f.key) ? -1 : f.key === 'KO2' ? -.5 : -2;
      }
      return o;
    };
    const solve = (left, charge) => {
      const o = base(left), rest = Object.keys(left).filter(e => !(e in o)).sort((a, b) => (EL[b].en || 0) - (EL[a].en || 0) || groupNo(b) - groupNo(a));
      while (rest.length > 1 && rest[0] in NEG) { const e = rest.shift(); o[e] = NEG[e]; }
      if (rest.length > 1) return null;
      const s = Object.entries(o).reduce((a, [e, x]) => a + x * left[e], 0);
      if (rest.length) o[rest[0]] = (charge - s) / left[rest[0]];
      else if (Math.abs(s - charge) > 1e-9) return null;
      return o;
    };
    const unknown = els.filter(e => !(e in base(f.atoms)));
    const out = [];
    let left = { ...f.atoms }, charge = f.charge;
    // Take out groups first when that leaves an easier rest: always ammonium, ammonia and cyanide-like ones, the others only when needed.
    const text = f.text.replace(/·.*/, '');
    for (const [g, ox] of FRAGMENTS) {
      if (!text.includes(g) || (unknown.length < 2 && g !== 'NH4')) continue;
      const cx = formula(g).atoms;
      if (g === 'CO' && !/\(CO\)|^[A-Z][a-z]?\(CO/.test(text)) continue;
      const times = Math.min(...Object.entries(cx).map(([e, n]) => Math.floor((left[e] || 0) / n)));
      const count = fragmentCount(text, g), k = Math.min(times, count);
      if (!k || (els.filter(e => !(e in cx)).length === 0 && !['NH4', 'SCN', 'NCS'].includes(g))) continue;
      for (const [e, n] of Object.entries(cx)) { out.push({ e, n: n * k, ox: ox[e] }); left[e] -= n * k; charge -= ox[e] * n * k; if (!left[e]) delete left[e]; }
    }
    if (Object.keys(left).length) {
      const o = solve(left, charge);
      if (!o) fail(`The oxidation numbers in ${f.key} can't be found from the simple rules`);
      for (const [e, n] of Object.entries(left)) out.push({ e, n, ox: o[e] });
    }
    // Merge the same element with the same number
    const merged = [];
    for (const x of out) { const m = merged.find(y => y.e === x.e && Math.abs(y.ox - x.ox) < 1e-9); if (m) m.n += x.n; else merged.push({ ...x }); }
    return merged.sort((a, b) => els.indexOf(a.e) - els.indexOf(b.e));
  }
  function fragmentCount(text, g) {
    const t = text.replace(/[[\]]/g, '');
    let n = 0;
    for (const m of t.matchAll(new RegExp(`\\(${g}\\)(\\d*)`, 'g'))) n += Number(m[1] || 1);
    if (!n && new RegExp(`${g}(?!\\d)`).test(t.replace(/\)/g, ' '))) n = 1;
    return n;
  }
  const oxText = x => x === 0 ? '0' : `${x > 0 ? '+' : '−'}${Number.isInteger(x * 1) ? Math.abs(x) : Number(Math.abs(x).toFixed(2))}`;
  // What is oxidised and reduced in a balanced reaction, and the electrons moved
  function electrons(r) {
    const tot = (l, e) => l.reduce((s, x) => s + oxidation(x.f).filter(y => y.e === e).reduce((a, y) => a + y.ox * y.n * x.n, 0), 0);
    if ([...r.left, ...r.right].some(x => x.f === ELECTRON)) return { half: true, n: [...r.left, ...r.right].find(x => x.f === ELECTRON).n, side: r.left.some(x => x.f === ELECTRON) ? 'reduction' : 'oxidation' };
    const ch = [];
    let up = 0;
    const list = (l, e) => l.flatMap(x => oxidation(x.f).filter(y => y.e === e).map(y => ({ ox: y.ox, n: y.n * x.n, f: x.f })));
    for (const e of elementsOf(r.left.map(x => x.f))) {
      // Cancel atoms that keep their number, then pair the rest from low to high
      const a = list(r.left, e), b = list(r.right, e);
      for (const x of a) for (const y of b) if (Math.abs(x.ox - y.ox) < 1e-9) { const k = Math.min(x.n, y.n); x.n -= k; y.n -= k; }
      const A = a.filter(x => x.n > 1e-9).sort((x, y) => x.ox - y.ox), B = b.filter(x => x.n > 1e-9).sort((x, y) => x.ox - y.ox);
      while (A.length && B.length) {
        const k = Math.min(A[0].n, B[0].n), d = B[0].ox - A[0].ox;
        ch.push({ e, from: A[0].ox, to: B[0].ox, n: k, inn: A[0].f, out: B[0].f });
        if (d > 0) up += d * k;
        A[0].n -= k; B[0].n -= k; if (A[0].n < 1e-9) A.shift(); if (B[0].n < 1e-9) B.shift();
      }
    }
    return { changes: ch, n: Number(up.toFixed(6)), redox: ch.length > 0, check: tot };
  }

  // ---- Salts: ions, names, solubility ----
  const ANIONS = [['CH3COO', 1, 'acetate'], ['C2H3O2', 1, 'acetate'], ['HCO3', 1, 'hydrogen carbonate'], ['HSO4', 1, 'hydrogen sulfate'], ['HSO3', 1, 'hydrogen sulfite'], ['H2PO4', 1, 'dihydrogen phosphate'], ['HPO4', 2, 'hydrogen phosphate'], ['Cr2O7', 2, 'dichromate'], ['CrO4', 2, 'chromate'], ['MnO4', 1, 'permanganate'], ['S2O3', 2, 'thiosulfate'], ['C2O4', 2, 'oxalate'],
    ['ClO4', 1, 'perchlorate'], ['ClO3', 1, 'chlorate'], ['ClO2', 1, 'chlorite'], ['ClO', 1, 'hypochlorite'], ['NO3', 1, 'nitrate'], ['NO2', 1, 'nitrite'], ['SO4', 2, 'sulfate'], ['SO3', 2, 'sulfite'], ['CO3', 2, 'carbonate'], ['PO4', 3, 'phosphate'], ['AsO4', 3, 'arsenate'], ['SiO3', 2, 'silicate'], ['SCN', 1, 'thiocyanate'], ['CN', 1, 'cyanide'], ['OH', 1, 'hydroxide'], ['O2', 2, 'peroxide'],
    ['F', 1, 'fluoride'], ['Cl', 1, 'chloride'], ['Br', 1, 'bromide'], ['I', 1, 'iodide'], ['O', 2, 'oxide'], ['S', 2, 'sulfide'], ['Se', 2, 'selenide'], ['N', 3, 'nitride'], ['P', 3, 'phosphide'], ['H', 1, 'hydride']];
  const METALS = new Set('Li Be Na Mg Al K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po Fr Ra Ac Th Pa U Np Pu Am'.split(' '));
  const VARIABLE = { Fe: 1, Cu: 1, Co: 1, Mn: 1, Cr: 1, Sn: 1, Pb: 1, Hg: 1, Ni: 1, V: 1, Ti: 1, Au: 1, Pt: 1, Ce: 1, Ru: 1, Tl: 1, Mo: 1, W: 1, Bi: 1, Sb: 1, U: 1, Pd: 1, Os: 1, Ir: 1, Re: 1, Rh: 1, Nb: 1, Ta: 1 };
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  // Fe2(SO4)3 → { cat: 'Fe', q: 3, a: 2, an: 'SO4', p: 2, b: 3 }, or null when it is not a simple salt
  function salt(input) {
    const f = formula(input), t = f.text.replace(/·.*/, '');
    if (f.charge) return null;
    for (const [an, p, name] of ANIONS) {
      const m = new RegExp(`^(.+?)(?:\\(${an}\\)(\\d*)|${an}(\\d*))$`).exec(t); if (!m) continue;
      const b = Number(m[2] || m[3] || 1), c = /^(?:\(?(NH4)\)?(\d*)|([A-Z][a-z]?)(\d*))$/.exec(m[1]); if (!c) continue;
      let cat = c[1] || c[3], a = Number(c[2] || c[4] || 1);
      if (an === 'O2' && !['Li', 'Na', 'K', 'Mg', 'Ca', 'Sr', 'Ba', 'H'].includes(cat)) continue;
      if (an === 'O2' && ['Li', 'Na', 'K'].includes(cat) && a !== 2) continue;
      if (cat !== 'NH4' && !METALS.has(cat)) continue;
      let q = p * b / a;
      if (cat === 'Hg' && a === 2 && q === 1) { cat = 'Hg2'; a = 1; q = 2; }
      if (!Number.isInteger(q)) return null;
      const cn = cat === 'NH4' ? 'ammonium' : cat === 'Hg2' ? 'mercury(I)' : EL[cat].name + (VARIABLE[cat] ? `(${ROMAN[q]})` : '');
      return { cat, q, a, an, p, b, name: `${cn} ${name}`, catKey: `${cat}^${q > 1 ? q : ''}+`, anKey: `${an}^${p > 1 ? p : ''}-` };
    }
    return null;
  }
  // [verdict, reason]; verdict: 'soluble', 'insoluble' or 'slightly soluble'
  function solubility(cat, an, q = 0) {
    const A1 = ['Li', 'Na', 'K', 'Rb', 'Cs', 'NH4'], yes = r => ['soluble', r], no = r => ['insoluble', r];
    if (cat === 'H') return yes('acids are dissolved');
    if (cat === 'Li' && ['PO4', 'CO3', 'F'].includes(an)) return ['slightly soluble', 'group 1 salts dissolve, but Li₃PO₄, Li₂CO₃ and LiF only a little'];
    if (A1.includes(cat)) return yes('all salts of group 1 metals and NH₄⁺ dissolve');
    if (['NO3', 'CH3COO', 'C2H3O2', 'ClO4', 'ClO3', 'HCO3', 'NO2', 'MnO4', 'HSO4', 'H2PO4'].includes(an)) return yes('nitrates, acetates, chlorates, perchlorates and hydrogen salts like these dissolve');
    if (['Cl', 'Br', 'I'].includes(an)) return cat === 'Ag' || cat === 'Hg2' || (cat === 'Cu' && q === 1) || (cat === 'Tl' && q === 1) || (cat === 'Hg' && an === 'I') ? no('chlorides, bromides and iodides dissolve, except with Ag⁺, Hg₂²⁺, Cu⁺ and Pb²⁺') : cat === 'Pb' ? (an === 'I' ? no('PbI₂ is an exception') : ['slightly soluble', 'PbCl₂ and PbBr₂ count as insoluble in the exams: they precipitate']) : yes('chlorides, bromides and iodides dissolve');
    if (an === 'F') return ['Mg', 'Ca', 'Sr', 'Ba', 'Pb'].includes(cat) ? no('fluorides of group 2 and Pb²⁺ don\'t dissolve') : yes('most other fluorides dissolve');
    if (an === 'SO4') return ['Ba', 'Sr', 'Pb', 'Hg2', 'Hg'].includes(cat) ? no('sulfates dissolve, except with Ba²⁺, Sr²⁺, Pb²⁺ and mercury') : ['Ca', 'Ag'].includes(cat) ? ['slightly soluble', 'CaSO₄ and Ag₂SO₄ dissolve a little'] : yes('most sulfates dissolve');
    if (an === 'OH') return cat === 'Ba' ? yes('Ba(OH)₂ is a strong, soluble base') : ['Ca', 'Sr'].includes(cat) ? ['slightly soluble', 'Ca(OH)₂ and Sr(OH)₂ dissolve a little'] : no('hydroxides only dissolve with group 1, NH₄⁺ and Ba²⁺');
    if (an === 'S') return ['Mg', 'Ca', 'Sr', 'Ba'].includes(cat) ? yes('sulfides of group 1, group 2 and NH₄⁺ dissolve') : no('sulfides only dissolve with group 1, group 2 and NH₄⁺');
    if (an === 'CrO4') return ['Mg', 'Ca'].includes(cat) ? yes('MgCrO₄ and CaCrO₄ dissolve') : no('most chromates don\'t dissolve');
    if (an === 'O') return ['Ba', 'Sr', 'Ca'].includes(cat) ? ['slightly soluble', 'reacts with water to the hydroxide'] : no('metal oxides don\'t dissolve in plain water');
    if (['CN', 'SCN', 'S2O3', 'Cr2O7'].includes(an)) return ['Ag', 'Pb', 'Hg2', 'Cu', 'Zn', 'Ni', 'Cd'].includes(cat) && an !== 'S2O3' && an !== 'Cr2O7' ? no('cyanides and thiocyanates of these metals don\'t dissolve') : yes('no common exception');
    return no('carbonates, phosphates, oxalates, sulfites and similar only dissolve with group 1 and NH₄⁺');
  }
  const join = (cat, q, an, p) => { const g = Number(gcd(BigInt(q), BigInt(p))), a = p / g, b = q / g, w = (x, n) => n === 1 ? x : /^[A-Z][a-z]?$/.test(x) ? x + n : `(${x})${n}`; return { text: w(cat, a) + w(an, b), a, b }; };

  // ---- Electron configurations ----
  const ORDER = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split(' '), CAP = { s: 2, p: 6, d: 10, f: 14 }, LS = 'spdf';
  const EXC = { Cr: '3d5 4s1', Cu: '3d10 4s1', Nb: '4d4 5s1', Mo: '4d5 5s1', Ru: '4d7 5s1', Rh: '4d8 5s1', Pd: '4d10 5s0', Ag: '4d10 5s1', La: '4f0 5d1', Ce: '4f1 5d1', Gd: '4f7 5d1', Pt: '4f14 5d9 6s1', Au: '4f14 5d10 6s1', Ac: '5f0 6d1', Th: '5f0 6d2', Pa: '5f2 6d1', U: '5f3 6d1', Np: '5f4 6d1', Cm: '5f7 6d1' };
  const NOBLE = ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn'];
  function config(sym, charge = 0) {
    const el = EL[sym] || fail(`There is no element "${sym}"`), c = {};
    let n = el.Z;
    for (const o of ORDER) { if (!n) break; const k = Math.min(n, CAP[o[1]]); c[o] = k; n -= k; }
    for (const x of (EXC[sym] || '').split(' ').filter(Boolean)) { const m = /^(\d\w)(\d+)$/.exec(x); c[m[1]] = Number(m[2]); }
    if (charge > el.Z) fail(`${sym} only has ${el.Z} electrons`);
    // Cations lose the outermost shell first (4s before 3d); anions fill up the next free place.
    for (let k = 0; k < charge; k++) { const o = Object.keys(c).filter(o => c[o]).sort((a, b) => b[0] - a[0] || LS.indexOf(b[1]) - LS.indexOf(a[1]))[0]; c[o]--; }
    for (let k = 0; k < -charge; k++) { const o = ORDER.find(o => (c[o] || 0) < CAP[o[1]]); c[o] = (c[o] || 0) + 1; }
    for (const o of Object.keys(c)) if (!c[o]) delete c[o];
    const sorted = Object.keys(c).sort((a, b) => a[0] - b[0] || LS.indexOf(a[1]) - LS.indexOf(b[1]));
    const count = { s: 0, p: 0, d: 0, f: 0 }; let unpaired = 0, total = 0;
    for (const o of sorted) { const k = c[o], orb = CAP[o[1]] / 2; count[o[1]] += k; total += k; unpaired += k <= orb ? k : 2 * orb - k; }
    let core = '';
    for (const g of NOBLE) { if (EL[g].Z > total || (EL[g].Z === total && (!charge && sym === g))) continue; const cg = config0(g); if (Object.entries(cg).every(([o, k]) => c[o] === k)) core = g; }
    const cc = core ? config0(core) : {};
    const rest = sorted.filter(o => !(o in cc)), top = Math.max(...sorted.map(o => Number(o[0])));
    const val = !charge ? valence(sym) : sorted.filter(o => Number(o[0]) === top).reduce((s, o) => s + c[o], 0);
    return { sym, charge, c, sorted, count, unpaired, total, core, rest, valence: val, top };
  }
  const config0 = g => { const c = {}; let n = EL[g].Z; for (const o of ORDER) { if (!n) break; const k = Math.min(n, CAP[o[1]]); c[o] = k; n -= k; } return c; };
  const orb = (c, list) => list.map(o => `${o}<sup>${c.c[o]}</sup>`).join(' ');
  // Group number 1-18 (0 for the f-block)
  function groupNo(sym) {
    const Z = EL[sym].Z;
    if (Z === 1) return 1; if (Z === 2) return 18;
    for (const [a, b] of [[3, 10], [11, 18]]) if (Z <= b) return Z - a < 2 ? Z - a + 1 : Z - a + 11;
    for (const a of [19, 37]) if (Z < a + 18) return Z - a + 1;
    for (const a of [55, 87]) if (Z < a + 32) { const k = Z - a; return k < 2 ? k + 1 : k < 16 ? (k === 2 ? 3 : 0) : k - 13; }
    return 0;
  }
  const period = sym => { const Z = EL[sym].Z; return Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : Z <= 36 ? 4 : Z <= 54 ? 5 : Z <= 86 ? 6 : 7; };
  const valence = sym => { const g = groupNo(sym); return sym === 'He' ? 2 : g > 12 ? g - 10 : g; };

  // ---- Shapes (VSEPR) ----
  const SHAPES = {
    '2,0': ['linear', '180°'], '2,1': ['bent', 'a little less than 120°'], '2,2': ['bent', 'less than 109.5° (104.5° in water)'], '2,3': ['linear', '180°'],
    '3,0': ['trigonal planar', '120°'], '3,1': ['trigonal pyramidal', 'less than 109.5° (107° in NH₃)'], '3,2': ['T-shaped', 'a little less than 90°'],
    '4,0': ['tetrahedral', '109.5°'], '4,1': ['seesaw', 'less than 90° and 120°'], '4,2': ['square planar', '90°'],
    '5,0': ['trigonal bipyramidal', '90° and 120°'], '5,1': ['square pyramidal', 'a little less than 90°'], '6,0': ['octahedral', '90°'], '1,0': ['linear', ''], '1,1': ['linear', ''], '1,2': ['linear', ''], '1,3': ['linear', ''], '7,0': ['pentagonal bipyramidal', '72° and 90°'],
  };
  const DOMAINS = { 1: ['linear', ''], 2: ['linear', 'sp'], 3: ['trigonal planar', 'sp²'], 4: ['tetrahedral', 'sp³'], 5: ['trigonal bipyramidal', 'sp³d'], 6: ['octahedral', 'sp³d²'], 7: ['pentagonal bipyramidal', 'sp³d³'] };
  const SYMMETRIC = new Set(['2,0', '2,3', '3,0', '4,0', '4,2', '5,0', '6,0', '7,0']);
  function vsepr(input) {
    const f = formula(input), els = Object.keys(f.atoms), V = els.reduce((s, e) => s + valence(e) * f.atoms[e], 0) - f.charge;
    const heavy = els.filter(e => e !== 'H');
    const nHeavy = heavy.reduce((s, e) => s + f.atoms[e], 0);
    let A, X = {}, hOnO = 0;
    if (heavy.length === 1 && f.atoms[heavy[0]] > 1) {
      if (f.atoms.H || f.atoms[heavy[0]] === 2) fail(f.atoms.H ? `${f.key} has more than one central atom. Give each one below: its bonded atoms and lone pairs.` : 'Two equal atoms: linear, bond angle 180° does not apply, nonpolar.');
      A = heavy[0]; X[A] = f.atoms[A] - 1;
    } else {
      if (f.text === 'SiO2') fail('SiO₂ is a network solid, not a molecule: every Si has 4 single bonds to O (tetrahedral, sp³).');
      const c = f.text === 'N2O' ? ['N'] : heavy.filter(e => f.atoms[e] === 1).sort((a, b) => (EL[a].en ?? 9) - (EL[b].en ?? 9));
      if (!c.length) fail(`${f.key} has more than one central atom. Give each one below: its bonded atoms and lone pairs.`);
      A = c[0];
      for (const e of els) if (e !== A) X[e] = f.atoms[e];
      if (f.text === 'N2O') X.N = 1;
      if (heavy.length > 1 && A === 'C' && nHeavy > 2 && f.atoms.H > 0 && !f.atoms.O && heavy.some(e => ['N'].includes(e))) fail(`${f.key} has more than one central atom. Give each one below.`);
      // In oxoacids the hydrogens sit on oxygens
      if (X.H && X.O >= X.H && A !== 'O') { hOnO = X.H; delete X.H; }
      // HClO, HBrO: O is in the middle
      if (hOnO && X.O === 1 && els.length === 3 && ['Cl', 'Br', 'I'].includes(A)) { X = { H: 1, [A]: 1 }; A = 'O'; hOnO = 0; }
    }
    if ((groupNo(A) >= 3 && groupNo(A) <= 12) || groupNo(A) === 0) fail(`${A} is a transition metal: use the Complex ion calculator instead of VSEPR.`);
    const nH = X.H || 0, nX = Object.values(X).reduce((a, b) => a + b, 0), big = nX - nH;
    if (!nX) fail('Give a molecule with more than one atom');
    const rest = V - 8 * big - 2 * nH;
    let lone = rest / 2, note = '';
    if (rest < 0) { lone = 0; note = `${Math.abs(rest) / 2} multiple bond${rest < -2 ? 's' : ''} needed to give every atom an octet`; }
    if (nX === 1 && rest < 0) lone = 0;
    const radical = rest > 0 && rest % 2 !== 0;
    const lp = Math.ceil(Math.max(0, lone));
    const res = shape(nX, lp);
    // Electrons around the centre when all outer atoms have octets and only single bonds are drawn
    const single = 2 * nX + 2 * Math.max(0, lone);
    const p = period(A);
    let octet;
    if (single > 8) octet = `expanded octet: ${single} electrons around ${A}`;
    else if (single === 8) octet = `octet on ${A} with only single bonds`;
    else if (radical) octet = `radical: an odd number of electrons, so ${A} has no octet`;
    else if (['B', 'Be', 'Al'].includes(A)) octet = `electron deficient: only ${single} electrons around ${A}`;
    else { octet = `octet on ${A} with ${(8 - single) / 2} extra bond${single < 6 ? 's' : ''} (double or triple)`; }
    const kinds = Object.keys(X).length + (hOnO ? 1 : 0);
    const polar = f.charge ? null : nX === 1 ? kinds > 0 && !X[A] : !(SYMMETRIC.has(`${nX},${lp}`) && kinds === 1);
    const order = single < 8 && !['B', 'Be', 'Al', 'H'].includes(A) && !radical ? (nX + (8 - single) / 2) / nX : 1;
    const fcSingle = valence(A) - 2 * Math.max(0, lone) - nX;
    return { ...res, f, A, X, nX, lone: lp, V, radical, octet, note, polar, p, hOnO, order: big && kinds === 1 && !nH && !hOnO ? order : null, fcSingle, single };
  }
  function shape(nX, lp) {
    const s = SHAPES[`${nX},${lp}`], d = DOMAINS[nX + lp];
    if (!s || !d) fail(`${nX} bonded atoms and ${lp} lone pairs is not a shape in the VSEPR table`);
    return { nX, lone: lp, shape: s[0], angle: s[1], domains: nX + lp, egeo: d[0], hyb: d[1], sym: SYMMETRIC.has(`${nX},${lp}`) };
  }

  // ---- Complex ions ----
  // ligand: [charge, field (2 strong, 1 middle, 0 weak), binding places, name]
  const LIG = { CN: [-1, 2, 1, 'cyanido'], CO: [0, 2, 1, 'carbonyl'], NO2: [-1, 2, 1, 'nitrito'], en: [0, 2, 2, 'ethylenediamine'], phen: [0, 2, 2, 'phenanthroline'], bipy: [0, 2, 2, 'bipyridine'], NH3: [0, 1, 1, 'ammine'], py: [0, 1, 1, 'pyridine'], NCS: [-1, 0, 1, 'isothiocyanato'], SCN: [-1, 0, 1, 'thiocyanato'], H2O: [0, 0, 1, 'aqua'], OH2: [0, 0, 1, 'aqua'], C2O4: [-2, 0, 2, 'oxalato'], ox: [-2, 0, 2, 'oxalato'], OH: [-1, 0, 1, 'hydroxido'], F: [-1, 0, 1, 'fluorido'], Cl: [-1, 0, 1, 'chlorido'], Br: [-1, 0, 1, 'bromido'], I: [-1, 0, 1, 'iodido'], S2O3: [-2, 0, 1, 'thiosulfato'], EDTA: [-4, 1, 6, 'EDTA'], edta: [-4, 1, 6, 'EDTA'] };
  function complex(input, wantSpin = '') {
    let s = String(input).trim().replace(/−|–/g, '-').replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/\s+/g, '');
    const m = /^\[([A-Z][a-z]?)(.*)\](?:\^?(\d*)([+-]))?(.*)$/.exec(s);
    if (!m) fail('Write the complex in square brackets with its charge, for example [Fe(CN)6]3- or [Co(en)2Cl2]+');
    const M = m[1]; let body = m[2], q = m[4] ? Number(m[3] || 1) * Number(m[4] + '1') : 0;
    if (!EL[M]) fail(`There is no element "${M}"`);
    if (m[5]) {   // [Co(NH3)4Cl2]Cl: counter-ions give the charge
      const c = /^(\(?)([A-Z][A-Za-z0-9]*?)\)?(\d*)$/.exec(m[5]);
      const an = ANIONS.map(a => new RegExp(`^(?:\\(${a[0]}\\)|${a[0]})(\\d*)$`).exec(m[5]) && [a, Number(new RegExp(`(\\d*)$`).exec(m[5].replace(new RegExp(`^\\(?${a[0]}\\)?`), ''))[1] || 1)]).find(Boolean);
      if (!c || !an) fail(`Can't read "${m[5]}" after the bracket`);
      q = an[0][1] * an[1];
    }
    const lig = {}, names = Object.keys(LIG).sort((a, b) => b.length - a.length);
    while (body) {
      let hit = null;
      for (const n of names) {
        const r = new RegExp(`^(?:\\(${n}\\)(\\d*)|${n}(\\d*))`).exec(body);
        if (r) { hit = [n, Number(r[1] || r[2] || 1), r[0].length]; break; }
      }
      if (!hit) fail(`Unknown ligand at "${body}". Known: ${Object.keys(LIG).join(', ')}`);
      lig[hit[0]] = (lig[hit[0]] || 0) + hit[1]; body = body.slice(hit[2]);
    }
    const L = Object.entries(lig); if (!L.length) fail('No ligands inside the brackets');
    const ox = q - L.reduce((a, [n, k]) => a + LIG[n][0] * k, 0), cn = L.reduce((a, [n, k]) => a + LIG[n][2] * k, 0);
    const field = L.reduce((a, [n, k]) => a + LIG[n][1] * LIG[n][2] * k, 0) / cn;
    // Co3+ is low spin with every ligand in the course except fluoride
    const r = dMetal(M, ox, cn, M === 'Co' && ox === 3 && !lig.F ? Math.max(field, 1.3) : field, wantSpin);
    return { ...r, lig: L.map(([n, k]) => ({ n, k, charge: LIG[n][0], dent: LIG[n][2], name: LIG[n][3], field: LIG[n][1] })), q, isomers: isomers(L.map(([n, k]) => [n, k, LIG[n][2]]), r.geometry) };
  }
  function dMetal(M, ox, cn, field, wantSpin = '', geo = '') {
    const g = groupNo(M); if (g < 3 || g > 12) fail(`${M} is not a d-block metal`);
    const d = g - ox; if (d < 0 || d > 10) fail(`${M} can't have oxidation number ${oxText(ox)}`);
    const heavy = period(M) > 4;
    const geometry = geo || (cn === 6 ? 'octahedral' : cn === 4 ? (d === 8 && (heavy || field > 1.2) || d === 9 && field >= 1 ? 'square planar' : 'tetrahedral') : cn === 2 ? 'linear' : `coordination number ${cn}`);
    const matters = geometry === 'octahedral' && d >= 4 && d <= 7;
    const strong = field > 1.2 || heavy;
    const spin = !matters ? '' : wantSpin || (strong ? 'low' : 'high');
    let t2g, eg, unpaired;
    const fill = (k, n) => k <= n ? k : 2 * n - k;
    if (geometry === 'octahedral') {
      if (spin === 'low' || d <= 3) { t2g = Math.min(d, 6); eg = d - t2g; } else if (d >= 8) { t2g = 6; eg = d - 6; } else { t2g = 3 + Math.max(0, d - 5); eg = 2; if (d === 4) { t2g = 3; eg = 1; } }
      unpaired = fill(t2g, 3) + fill(eg, 2);
    } else if (geometry === 'square planar') unpaired = d === 8 ? 0 : d === 9 ? 1 : fill(d, 5);
    else if (geometry === 'tetrahedral') { eg = d <= 2 ? d : d <= 5 ? 2 : Math.min(4, d - 3); t2g = d - eg; unpaired = fill(d, 5); }
    else unpaired = fill(d, 5);
    const cfse = geometry === 'octahedral' ? -.4 * t2g + .6 * eg : null;
    return { M, ox, d, cn, geometry, spin, matters, t2g, eg, unpaired, cfse, mu: Math.sqrt(unpaired * (unpaired + 2)) };
  }
  // Number of stereoisomers, for the patterns in the course: [count, text]
  function isomers(L, geometry) {
    const mono = L.filter(x => x[2] === 1).map(x => x[1]).sort((a, b) => b - a).join(''), bi = L.filter(x => x[2] === 2).map(x => x[1]).sort((a, b) => b - a).join('');
    if (geometry === 'tetrahedral') return mono === '1111' ? [2, 'four different ligands: two mirror images'] : [1, 'tetrahedral: all positions are next to each other, so no cis and trans'];
    if (geometry === 'square planar') return { 4: [1, 'one form'], 31: [1, 'one form'], 22: [2, 'cis and trans'], 211: [2, 'cis and trans'], 1111: [3, 'three forms'] }[mono] || (bi ? [1, 'one form'] : null);
    if (geometry === 'octahedral') return bi ? { '3|': [2, 'two mirror images'], '2|2': [3, 'trans, and cis as two mirror images'], '2|11': [3, 'trans, and cis as two mirror images'], '1|4': [1, 'one form'] }[`${bi}|${mono}`] || null
      : { 6: [1, 'one form'], 51: [1, 'one form'], 42: [2, 'cis and trans'], 411: [2, 'cis and trans'], 33: [2, 'fac and mer'], 321: [3, 'three forms'], 222: [6, 'five geometric forms, one of them as two mirror images'] }[mono] || null;
    return geometry === 'linear' ? [1, 'one form'] : null;
  }

  // ---- Solving for one number ----
  // The x between a and b where f changes sign
  function bisect(f, a, b, n = 200) {
    let fa = f(a); if (fa === 0) return a; const fb = f(b); if (fb === 0) return b;
    if (!(Math.sign(fa) !== Math.sign(fb))) return NaN;
    for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) return m; if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; }
    return (a + b) / 2;
  }
  // Where a reaction ends. sp: [{ nu: + products − reactants, c0 }], K. Returns the extent x (c = c0 + nu·x).
  function extent(sp, K) {
    let lo = -Infinity, hi = Infinity;
    for (const { nu, c0 } of sp) if (nu > 0) lo = Math.max(lo, -c0 / nu); else if (nu < 0) hi = Math.min(hi, -c0 / nu);
    if (!Number.isFinite(lo)) lo = -1e6; if (!Number.isFinite(hi)) hi = 1e6;
    if (!(hi > lo)) return NaN;
    const g = x => sp.reduce((s, { nu, c0 }) => s + nu * Math.log(Math.max(c0 + nu * x, 1e-320)), 0) - Math.log(K);
    // Search from each end on a log scale, since the extent can be tiny or almost complete
    const span = hi - lo, end = 1e-40;
    const near0 = bisect(u => g(lo + span * 10 ** u), Math.log10(end), Math.log10(.5));
    if (Number.isFinite(near0)) return lo + span * 10 ** near0;
    const near1 = bisect(u => g(hi - span * 10 ** u), Math.log10(end), Math.log10(.5));
    return Number.isFinite(near1) ? hi - span * 10 ** near1 : NaN;
  }
  // pH from the charge balance: strong: sum of strong-ion charges (Na+ − Cl−) in M; weak: [{ c, K, q }] with q the charge of the acid form
  function pH(strong, weak = [], Kw = 1e-14) {
    const f = p => { const h = 10 ** -p; return h - Kw / h + strong + weak.reduce((s, { c, K, q }) => s + c * (q * h + (q - 1) * K) / (h + K), 0); };
    return bisect(f, -2, 16);
  }

  // ---- Straight lines and lists of numbers ----
  function fit(x, y) {
    const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
    const sxx = x.reduce((s, a) => s + (a - mx) ** 2, 0), sxy = x.reduce((s, a, i) => s + (a - mx) * (y[i] - my), 0), syy = y.reduce((s, b) => s + (b - my) ** 2, 0);
    const a = sxy / sxx, b = my - a * mx;
    return { a, b, r2: syy === 0 ? 1 : sxy * sxy / (sxx * syy) };
  }
  // Numbers separated by spaces, semicolons or new lines (a comma between digits without a space is a decimal comma when no point is used)
  function list(s) {
    s = String(s ?? '').replace(/−|–/g, '-').replace(/\s*[·×]\s*10\^?\(?(-?\d+)\)?/g, 'e$1');
    s = s.replace(/,\s/g, ' '); if (s.includes('.')) s = s.replace(/,/g, ' '); else s = s.replace(/(\d),(\d)/g, '$1.$2');
    return s.split(/[\s;]+/).filter(Boolean).map(Number).filter(Number.isFinite);
  }

  // ---- Hess: numbers k with Σ k·reaction = target ----
  function hess(steps, target) {
    const attempt = key => {
      const all = [target, ...steps].flatMap(r => [...r.left, ...r.right]).map(x => key(x.f)), sp = [...new Set(all)];
      const vec = r => sp.map(s => r.right.filter(x => key(x.f) === s).reduce((a, x) => a + x.n, 0) - r.left.filter(x => key(x.f) === s).reduce((a, x) => a + x.n, 0));
      const cols = steps.map(vec), t = vec(target);
      const { A, piv } = rref(sp.map((_, i) => [...cols.map(c => c[i]), t[i]]));
      if (piv.includes(steps.length)) return null;
      const k = steps.map(() => 0); piv.forEach((c, i) => { const [n, d] = A[i][steps.length]; k[c] = Number(n) / Number(d); });
      return k;
    };
    const k = attempt(f => `${f.key}(${f.state})`); if (k) return { k, note: '' };
    const k2 = attempt(f => f.key); if (k2) return { k: k2, note: 'The states (s, l, g) didn\'t match, so they were ignored. Check that this is right, for example H₂O(l) against H₂O(g).' };
    return null;
  }

  // ---- Tables ----
  // Entries of the thermodynamic table for a formula, those with its state first
  function thermo(f) {
    const k = f.key.replace(/\*/g, '·'), norm = { CH3CO2H: 'CH3COOH', CH3CH2OH: 'C2H5OH', HCO3H: 'H2CO3' };
    const same = x => x === k || norm[x] === k || norm[k] === x;
    const rows = D.thermo.filter(r => same(r[0])).map(([key, state, form, dH, dG, S]) => ({ key, state, form, dH, dG, S }));
    const order = f.state ? [f.state] : ['s', 'l', 'g', 'aq'];
    return rows.sort((a, b) => (a.state === f.state ? 0 : 1) - (b.state === f.state ? 0 : 1) || order.indexOf(a.state) - order.indexOf(b.state) || (a.form === 'diamond' || /alpha|yellow|black/.test(a.form) ? 1 : 0) - (b.form === 'diamond' || /alpha|yellow|black/.test(b.form) ? 1 : 0));
  }
  const halves = D.e0.map(([text, E], i) => { const r = equation(text); return { i, text, E, r, n: r.left.find(x => x.f === ELECTRON).n }; });
  const kspOf = f => D.ksp.find(([k]) => k === f || k.replace(/·.*/, '') === f.replace(/·.*/, ''))?.[1];

  return { D, EL, R, RATM, F, NA, H, C0, EV, fmt, num, expr, formula, mass, show, esc, equation, side, balance, isBalanced, eqHtml, coef, oxidation, oxText, electrons, salt, ANIONS, METALS, solubility, join, config, orb, groupNo, period, valence, vsepr, shape, LIG, complex, dMetal, isomers, bisect, extent, pH, fit, list, hess, thermo, halves, kspOf, nullspace, ELECTRON, NEG };
})();
