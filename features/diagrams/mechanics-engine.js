// The equation solver behind the Mechanics builder of the Diagram Studio (features/diagrams/mechanics.js draws it).
// It has no drawing or page code, so scripts/check.mjs can run it too.
//
//   MECH.solve(scene)   works out a scene: {ok, errors, warns, notes, symbols, answer, outputs, steps}
//   MECH.layout(scene)  where everything is drawn: {id: {x, y, ...}}
//
// How it works
// 1. Algebra. Every quantity is an exact fraction of polynomials in the letters (m, g, sin θ, ...), so answers come
//    out as formulas, and a letter that cancels really disappears.
// 2. Ropes. Each part that moves has one coordinate: along its surface (positive up the slope, or to the right on a
//    flat one) or straight down when it hangs; a pulley or disc that is turned by a rope also has an angle (positive
//    anticlockwise). A rope with constant length is one linear equation between the velocities. A rope that runs over
//    a pulley with mass is cut there into two pieces, because the tension is different on each side.
// 3. Motion. With the rope equations used to remove coordinates, M·a = Q for the ones that are left (virtual work, so
//    tensions drop out). Tensions follow from Newton's 2nd law for each part afterwards.
// 4. The letter asked for is found from the equation it is in; ± is linear propagation, √Σ(∂f/∂x·σ)².
//
// A scene:
//   mode   'ropes' or 'spin'
//   objs   ropes: blocks, round bodies, pulleys, surfaces, fixed points and ropes (see mechanics.js, "New things")
//   parts  spin: the parts that end up turning together
//   vals   {letter: {v: 'text', u: '± text'}}: a number (with a unit if you like), or an expression in other letters
//   find   the letter to solve for;  state 'moves' | 'const' | 'verge';  ref id of the body d, v, a belong to
//   sense  'auto' | '+' | '-': which way the ref body moves
//   view   'side', or 'top': seen from above, so gravity does nothing in the drawing
// An electric field (t: 'field') is uniform and everywhere: E, and its direction ang in degrees, anticlockwise from
// the right. A body has a charge q. Fields add up.
// A body on a string from a fixed point swings (solveSwing). The rope then has l (length) and the string's direction
// at the start, a0, and where we look, a1: angles in degrees, anticlockwise from `from`: 'down' or 'right'.
const MECH = (() => {
  // ---------- Polynomials with whole-number coefficients: Map from 'm^1 g^2' to BigInt ----------
  const parsed = new Map();
  const mono = k => {
    let m = parsed.get(k);
    if (!m) { m = k ? k.split(' ').map(t => { const i = t.lastIndexOf('^'); return [t.slice(0, i), +t.slice(i + 1)]; }) : []; parsed.set(k, m); }
    return m;
  };
  const mkey = list => list.filter(t => t[1]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(t => t[0] + '^' + t[1]).join(' ');
  const pc = n => { n = BigInt(n); return n ? new Map([['', n]]) : new Map(); };
  const pv = s => new Map([[s + '^1', 1n]]);
  const pzero = p => p.size === 0;
  const pscale = (p, k) => { const o = new Map(); if (k) for (const [m, c] of p) o.set(m, c * k); return o; };
  function padd(a, b, k = 1n) {
    const o = new Map(a);
    for (const [m, c] of b) { const s = (o.get(m) || 0n) + c * k; if (s) o.set(m, s); else o.delete(m); }
    return o;
  }
  function pmul(a, b) {
    const o = new Map();
    for (const [ma, ca] of a) for (const [mb, cb] of b) {
      const e = new Map(mono(ma));
      for (const [s, n] of mono(mb)) e.set(s, (e.get(s) || 0) + n);
      const k = mkey([...e]), s = (o.get(k) || 0n) + ca * cb;
      if (s) o.set(k, s); else o.delete(k);
    }
    return o;
  }
  const pvars = p => { const s = new Set(); for (const m of p.keys()) for (const [v] of mono(m)) s.add(v); return s; };
  // Coefficients of 1, x, x², ... (each a polynomial in the other letters)
  function pcoef(p, x) {
    const out = [];
    for (const [m, c] of p) {
      const l = mono(m), e = l.find(t => t[0] === x)?.[1] || 0;
      (out[e] ||= new Map()).set(mkey(l.filter(t => t[0] !== x)), c);
    }
    for (let i = 0; i < out.length; i++) out[i] ||= new Map();
    return out;
  }
  const ppow = (x, n) => n ? new Map([[x + '^' + n, 1n]]) : pc(1);
  // a / b when it divides exactly, else null
  function pdiv(a, b) {
    if (pzero(a)) return a;
    const x = [...pvars(b)][0];
    if (x === undefined) {
      const k = b.get(''), o = new Map();
      for (const [m, c] of a) { if (c % k) return null; o.set(m, c / k); }
      return o;
    }
    const cb = pcoef(b, x), lb = cb.length - 1;
    let q = new Map(), r = a;
    while (!pzero(r)) {
      const cr = pcoef(r, x), lr = cr.length - 1;
      if (lr < lb) return null;
      const t = pdiv(cr[lr], cb[lb]);
      if (!t) return null;
      const term = pmul(t, ppow(x, lr - lb));
      q = padd(q, term); r = padd(r, pmul(term, b), -1n);
    }
    return q;
  }
  const igcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const icont = p => { let g = 0n; for (const c of p.values()) g = igcd(g, c); return g; };
  const content = (p, x) => pcoef(p, x).reduce((g, c) => pzero(c) ? g : pgcd(g, c), new Map());
  function pgcd(a, b) {
    if (pzero(a)) return b;
    if (pzero(b)) return a;
    const va = pvars(a), vb = pvars(b);
    if (!va.size || !vb.size) return pc(igcd(icont(a), icont(b)));
    const x = [...va][0];
    if (!vb.has(x)) return pgcd(content(a, x), b);
    const ca = content(a, x), cb = content(b, x);
    let p = pdiv(a, ca), q = pdiv(b, cb);
    if (pcoef(p, x).length < pcoef(q, x).length) [p, q] = [q, p];
    for (;;) {
      // pseudo-remainder of p by q in x
      const cq = pcoef(q, x), lq = cq.length - 1;
      let r = p;
      for (;;) {
        const cr = pcoef(r, x), lr = cr.length - 1;
        if (pzero(r) || lr < lq) break;
        r = padd(pmul(r, cq[lq]), pmul(pmul(cr[lr], ppow(x, lr - lq)), q), -1n);
      }
      if (pzero(r)) break;
      if (!pvars(r).has(x)) { q = pc(1); break; }
      p = q; q = pdiv(r, content(r, x));
    }
    return pmul(pgcd(ca, cb), q);
  }

  // ---------- Fractions of polynomials ----------
  function R(n, d = pc(1)) {
    if (pzero(d)) throw new Error('Division by zero');
    if (pzero(n)) return { n, d: pc(1) };
    const g = pgcd(n, d);
    n = pdiv(n, g); d = pdiv(d, g);
    let plus = 0;
    for (const c of d.values()) plus += c > 0n ? 1 : -1;
    if (plus < 0 || (plus === 0 && [...n.values()].filter(c => c < 0n).length * 2 > n.size)) { n = pscale(n, -1n); d = pscale(d, -1n); }
    return { n, d };
  }
  const rc = (a, b = 1) => R(pc(a), pc(b));
  const rv = s => ({ n: pv(s), d: pc(1) });
  const ZERO = rc(0), ONE = rc(1);
  const rzero = r => pzero(r.n);
  const radd = (a, b) => rzero(a) ? b : rzero(b) ? a : R(padd(pmul(a.n, b.d), pmul(b.n, a.d)), pmul(a.d, b.d));
  const rneg = a => ({ n: pscale(a.n, -1n), d: a.d });
  const rsub = (a, b) => radd(a, rneg(b));
  const rmul = (a, b) => rzero(a) || rzero(b) ? ZERO : R(pmul(a.n, b.n), pmul(a.d, b.d));
  const rdiv = (a, b) => R(pmul(a.n, b.d), pmul(a.d, b.n));
  const rprod = (...l) => l.reduce(rmul, ONE);
  const rsum = l => l.reduce(radd, ZERO);
  const rvars = r => new Set([...pvars(r.n), ...pvars(r.d)]);
  const rconst = r => rvars(r).size ? null : Number(r.n.get('') || 0n) / Number(r.d.get(''));
  function psubst(p, x, r) {
    let out = ZERO;
    for (const c of pcoef(p, x).reverse()) out = radd(rmul(out, r), { n: c, d: pc(1) });
    return out;
  }
  const rsubst = (a, x, r) => rvars(a).has(x) ? rdiv(psubst(a.n, x, r), psubst(a.d, x, r)) : a;
  function peval(p, val) {
    let s = 0;
    for (const [m, c] of p) { let t = Number(c); for (const [v, e] of mono(m)) t *= val(v) ** e; s += t; }
    return s;
  }
  const reval = (r, val) => peval(r.n, val) / peval(r.d, val);
  // An exact fraction from a decimal number
  function rnum(x) {
    if (!Number.isFinite(x)) throw new Error('Not a number');
    const [m, e = '0'] = String(x).split('e'), [i, f = ''] = m.split('.');
    const k = Number(e) - f.length, n = BigInt(i + f);
    return k >= 0 ? R(pc(n * 10n ** BigInt(k))) : R(pc(n), pc(10n ** BigInt(-k)));
  }

  // ---------- Reading what is typed ----------
  const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', theta: 'θ', phi: 'φ', mu: 'μ', omega: 'ω', rho: 'ρ', tau: 'τ' };
  const NAME = /^[\p{L}][\p{L}\p{N}_]*/u;
  const SUBS = '₀₁₂₃₄₅₆₇₈₉';
  const clean = t => String(t ?? '').trim().replace(/µ/g, 'μ').replace(/[₀-₉]/g, c => SUBS.indexOf(c)).replace(/[−–]/g, '-').replace(/[·×]/g, '*')
    .replace(/(\d),(\d)/g, '$1.$2').replace(/²/g, '^2').replace(/³/g, '^3');
  const letter = s => s.replace(/^[a-z]+/, w => GREEK[w] || w);
  // An expression in letters: + − * / ^, brackets, and 2m or 2 m for 2·m
  function parse(text) {
    let s = clean(text);
    const bad = () => { throw new Error(`Can't read "${text}"`); };
    const ws = () => { s = s.trimStart(); };
    const eat = c => { ws(); if (s[0] === c) { s = s.slice(1); return true; } return false; };
    function atom() {
      ws();
      if (eat('(')) { const v = sum(); if (!eat(')')) bad(); return v; }
      let m = s.match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i);
      if (m) { s = s.slice(m[0].length); return rnum(Number(m[0])); }
      m = s.match(NAME);
      if (!m) bad();
      s = s.slice(m[0].length);
      return rv(letter(m[0]));
    }
    function power() {
      const b = atom();
      if (!eat('^')) return b;
      const neg = eat('-'), n = rconst(atom());
      if (!Number.isInteger(n) || n > 6) bad();
      let out = ONE;
      for (let i = 0; i < n; i++) out = rmul(out, b);
      return neg ? rdiv(ONE, out) : out;
    }
    function product() {
      let v = eat('-') ? rneg(power()) : (eat('+'), power());
      for (;;) {
        if (eat('*')) v = rmul(v, power());
        else if (eat('/')) v = rdiv(v, power());
        else { ws(); if (s && /[\p{L}\d(.]/u.test(s[0])) v = rmul(v, power()); else return v; }
      }
    }
    function sum() {
      let v = product();
      for (;;) { if (eat('+')) v = radd(v, product()); else if (eat('-')) v = rsub(v, product()); else return v; }
    }
    const v = sum();
    ws();
    if (s) bad();
    return v;
  }

  // What a letter can stand for: its name, SI unit, and other units you can type after a number
  const KINDS = {
    mass: ['mass', 'kg', { kg: 1, g: 1e-3, mg: 1e-6, t: 1e3, u: 1.66053906660e-27 }],
    len: ['length', 'm', { m: 1, cm: 1e-2, mm: 1e-3, km: 1e3 }],
    ang: ['angle', '°', { '°': 1, deg: 1, rad: 180 / Math.PI }],
    mu: ['friction coefficient', '', {}],
    acc: ['acceleration', 'm/s²', { 'm/s^2': 1 }],
    vel: ['speed', 'm/s', { 'm/s': 1, 'cm/s': 1e-2, 'km/h': 1 / 3.6 }],
    time: ['time', 's', { s: 1, ms: 1e-3, min: 60 }],
    force: ['force', 'N', { N: 1, kN: 1e3, mN: 1e-3 }],
    charge: ['charge', 'C', { C: 1, mC: 1e-3, 'μC': 1e-6, uC: 1e-6, nC: 1e-9, pC: 1e-12, e: 1.602176634e-19 }],
    field: ['electric field', 'N/C', { 'N/C': 1, 'V/m': 1, 'kN/C': 1e3, 'kV/m': 1e3, 'MV/m': 1e6 }],
    inertia: ['moment of inertia', 'kg·m²', { 'kg*m^2': 1, 'kg m^2': 1 }],
    omega: ['angular velocity', 'rad/s', { 'rad/s': 1, rpm: Math.PI / 30, 'rev/s': 2 * Math.PI }],
    energy: ['energy', 'J', { J: 1 }],
    num: ['', '', {}],
  };
  // '8 cm' → 0.08; null when it isn't a plain number (with a unit of this kind)
  function number(text, kind) {
    const m = clean(text).match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(.*)$/i);
    if (!m) return null;
    if (!m[2]) return Number(m[1]);
    const u = KINDS[kind][2];
    return Object.hasOwn(u, m[2]) ? Number((Number(m[1]) * u[m[2]]).toPrecision(15)) : null;
  }

  // ---------- Formulas as HTML ----------
  const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function sym(s) {
    const f = s.match(/^(sin|cos)\((.*)\)$/);
    if (f) return `<span class="mb-fn">${f[1]}</span> ${sym(f[2])}`;
    if (/°$/.test(s)) return s.replace('-', '−');
    const m = s.match(/^(\p{L}+?)_?(\d+|_.*)?$/u);
    if (!m) return `<i>${escH(s.replace('_', ''))}</i>`;
    const base = [...m[1]], sub = (base.length > 1 ? base.slice(1).join('') : '') + (m[2] || '').replace('_', '');
    return `<i>${escH(base[0])}</i>` + (sub ? `<sub>${escH(sub)}</sub>` : '');
  }
  const rank = s => /^(sin|cos)\(/.test(s) ? 9 : /^μ/.test(s) ? 0 : /^[mMI]/.test(s) ? 1 : s === 'g' || /^[qQ]/.test(s) ? 2 : 3;
  const order = l => [...l].sort((a, b) => rank(a[0]) - rank(b[0]) || (a[0] < b[0] ? -1 : 1));
  function monoH(m, c) {
    const parts = order(mono(m)).map(([s, e]) => e === 1 ? sym(s) : /^(sin|cos)\(/.test(s) ? `(${sym(s)})<sup>${e}</sup>` : `${sym(s)}<sup>${e}</sup>`);
    if (c !== 1n || !parts.length) parts.unshift(String(c));
    return parts.join('·');
  }
  function polyH(p, wrap) {
    if (pzero(p)) return '0';
    // common factor first: 2·g·d·(m − M·sin θ)
    let common = null;
    for (const m of p.keys()) {
      const e = new Map(mono(m));
      common = common ? common.map(([s, n]) => [s, Math.min(n, e.get(s) || 0)]).filter(t => t[1]) : [...e];
    }
    const k = icont(p), cm = mkey(common);
    if (p.size === 1) { const [m, c] = [...p][0]; return (c < 0n ? '−' : '') + monoH(m, c < 0n ? -c : c); }
    const inner = pdiv(p, new Map([[cm, k]]));
    const terms = [...inner].sort((a, b) => (a[1] < 0n) - (b[1] < 0n) || mono(a[0]).length - mono(b[0]).length || (a[0] < b[0] ? -1 : 1));
    const body = terms.map(([m, c], i) => (c < 0n ? (i ? ' − ' : '−') : i ? ' + ' : '') + monoH(m, c < 0n ? -c : c)).join('');
    if (cm || k !== 1n) return `${monoH(cm, k)}·(${body})`;
    return wrap ? `(${body})` : body;
  }
  const frac = (a, b) => `<span class="mb-frac"><span>${a}</span><span>${b}</span></span>`;
  // sin² θ + cos² θ = 1, where it makes the formula shorter
  function tidy(r) {
    for (const s of rvars(r)) {
      if (!s.startsWith('sin(')) continue;
      const x = pcoef(r.n, s).length > 2 || pcoef(r.d, s).length > 2;
      if (!x) continue;
      const c2 = pmul(pv('cos' + s.slice(3)), pv('cos' + s.slice(3))), k = padd(pc(1), c2, -1n);
      const swap = p => pcoef(p, s).reduce((sum, c, i) => { let t = pmul(c, ppow(s, i % 2)); for (let j = 1; j < i; j += 2) t = pmul(t, k); return padd(sum, t); }, new Map());
      const q = R(swap(r.n), swap(r.d));
      if (q.n.size + q.d.size < r.n.size + r.d.size) r = q;
    }
    return r;
  }
  function ratH(r, wrap) {
    r = tidy(r);
    const one = r.d.size === 1 && r.d.get('') === 1n;
    if (one) return polyH(r.n, wrap);
    if (![...r.n.values()].some(c => c > 0n)) return '−' + frac(polyH(pscale(r.n, -1n)), polyH(r.d));
    // a plain decimal number reads better than 3/20
    const c = rconst(r);
    if (c !== null && String(c).length <= 5) return String(c);
    return frac(polyH(r.n), polyH(r.d));
  }
  // √ of a formula, with squares taken outside: √(2·R²·g) → R·√(2·g)
  function rootH(r) {
    r = tidy(r);
    let n = r.n, d = r.d;
    const pull = p => {
      let sq = null;
      for (const m of p.keys()) { const e = new Map(mono(m)); sq = sq ? sq.map(([s, k]) => [s, Math.min(k, e.get(s) || 0)]) : [...e]; }
      const half = sq.map(([s, k]) => [s, k >> 1]).filter(t => t[1]);
      return [new Map([[mkey(half), 1n]]), pdiv(p, new Map([[mkey(half.map(([s, k]) => [s, 2 * k])), 1n]]))];
    };
    const [no, ni] = pull(n), [dO, di] = pull(d), o = R(no, dO), i = R(ni, di);
    const one = rconst(o) === 1;
    return rconst(i) === 1 ? ratH(o) : (one ? '' : ratH(o, true) + '·') + sqrtH(ratH(i));
  }
  const sqrtH = h => `<span class="mb-sqrt"><span class="mb-rad">√</span><span>${h}</span></span>`;
  // Several terms with their own signs, not added together: T − m·g·sin θ
  function sumH(terms) {
    // {minus: r} is a term that is written with a minus, whatever is in it: − μ·(m·g − F·sin φ)
    const l = terms.map(t => t.minus ? [true, t.minus] : [...t.n.values()].some(c => c > 0n) ? [false, t] : [true, rneg(t)]).filter(t => !rzero(t[1]));
    if (!l.length) return '0';
    l.sort((a, b) => a[0] - b[0]);
    return l.map(([neg, t], i) => (neg ? (i ? ' − ' : '−') : i ? ' + ' : '') + ratH(t, true)).join('');
  }

  function fmt(x, sig = 4) {
    if (!Number.isFinite(x)) return '—';
    if (Math.abs(x) < 1e-40) return '0';
    const a = Math.abs(x);
    if (a >= 1e5 || a < 1e-3) { const [m, e] = x.toExponential(sig - 1).split('e'); return `${m}·10<sup>${Number(e)}</sup>`.replace('-', '−'); }
    return x.toPrecision(Math.max(sig, Math.floor(Math.log10(a)) + 1)).replace('-', '−');
  }
  function fmtPm(x, u) {
    if (!(u > 0)) return fmt(x);
    const a = Math.max(Math.abs(x), u);
    if (a >= 1e5 || a < 1e-3) {
      const e = Math.floor(Math.log10(a)), k = 10 ** e, d = Math.min(8, Math.max(0, 1 - Math.floor(Math.log10(u / k))));
      return `(${(x / k).toFixed(d)} ± ${(u / k).toFixed(d)})·10<sup>${e}</sup>`.replace('-', '−');
    }
    const d = Math.min(12, Math.max(0, 1 - Math.floor(Math.log10(u))));
    return `${x.toFixed(d)} ± ${u.toFixed(d)}`.replace('-', '−');
  }

  // ---------- Letters and values of a scene ----------
  const MOTION = { d: 'len', v: 'vel', v0: 'vel', t: 'time', a: 'acc' };
  function letters(scene) {
    const kinds = new Map(), rel = new Map(), num = new Map(), err = new Map(), errors = [];
    const note = (s, k) => { if (!kinds.has(s) || kinds.get(s) === 'num') kinds.set(s, k); };
    // An expression in a field of a part. A single letter gets the field's kind.
    function read(text, kind, what) {
      if (!clean(text)) return ZERO;
      const n = number(text, kind);
      if (n !== null) return rnum(n);
      let r;
      try { r = parse(text); } catch (e) { errors.push(`${what}: ${e.message}`); return ZERO; }
      const vs = [...rvars(r)];
      for (const s of vs) {
        if (s in MOTION || s === 'g') errors.push(`${what}: the letter ${s} already means ${s === 'g' ? 'gravity' : KINDS[MOTION[s]][0] + ' of the motion'}. Use another letter.`);
        note(s, vs.length === 1 || kind === 'mass' || kind === 'inertia' ? kind : 'num');
      }
      return r;
    }
    // Values typed for the letters, including letters that only appear in another letter's value
    function values(find) {
      const todo = [...kinds.keys()], done = new Set();
      while (todo.length) {
        const s = todo.shift();
        if (done.has(s)) continue;
        done.add(s);
        const text = scene.vals?.[s]?.v ?? (s === 'g' ? '9.82' : '');
        if (s === find || !clean(text)) continue;
        const n = number(text, kinds.get(s));
        if (n !== null) { num.set(s, n); continue; }
        try {
          const r = parse(text), vs = [...rvars(r)];
          if (vs.length === 1 && vs[0] === s) continue;       // "d" typed for d: known, but only as a letter
          if (!vs.length) { num.set(s, rconst(r)); continue; }
          rel.set(s, r);
          for (const x of vs) { note(x, kinds.get(s)); todo.push(x); }
        } catch (e) { err.set(s, e.message); errors.push(`${s}: ${e.message}`); }
      }
      const seen = new Set(), walk = (s, path) => {
        if (path.has(s)) { errors.push(`${s} is defined by itself. Check the values of ${[...path].join(', ')}.`); rel.delete(s); return; }
        if (seen.has(s) || !rel.has(s)) return;
        path.add(s); for (const x of rvars(rel.get(s))) walk(x, path); path.delete(s); seen.add(s);
      };
      for (const s of [...rel.keys()]) walk(s, new Set());
    }
    // Put in the letters that are defined by others (M = 2m), and the ones that are exactly 0
    function apply(r) {
      for (let i = 0; i < 30; i++) {
        let hit = false;
        for (const s of rvars(r)) {
          const f = s.match(/^(sin|cos)\((.*)\)$/);
          if (f) { if (num.get(f[2]) === 0 && !sigma(f[2])) { r = rsubst(r, s, f[1] === 'sin' ? ZERO : ONE); hit = true; } continue; }
          if (rel.has(s)) { r = rsubst(r, s, rel.get(s)); hit = true; } else if (num.get(s) === 0 && !sigma(s)) { r = rsubst(r, s, ZERO); hit = true; }
        }
        if (!hit) break;
      }
      return r;
    }
    const sigma = s => { const n = number(scene.vals?.[s]?.u ?? '', kinds.get(s) || 'num'); return n > 0 ? n : 0; };
    // Numbers for the letters; `over` replaces some, `extra(s)` supplies the rest
    const valuer = (over, extra) => {
      const val = s => {
        const f = s.match(/^(sin|cos)\((.*)\)$/);
        if (f) return Math[f[1]](val(f[2]) * Math.PI / 180);
        if (/^-?[\d.]+°$/.test(s)) return parseFloat(s);
        if (over && s in over) return over[s];
        if (num.has(s)) return num.get(s);
        if (rel.has(s)) return reval(rel.get(s), val);
        return extra ? extra(s, val) : NaN;
      };
      return val;
    };
    // sin and cos of an angle in degrees
    function trig(text, what) {
      const t = clean(text);
      if (!t) return { sin: ZERO, cos: ONE };
      const n = number(t, 'ang');
      if (n !== null) {
        // sin 30° is just 0.5; most others stay written as sin 25°
        const ex = f => {
          const y = Number(Math[f](n * Math.PI / 180).toFixed(12));
          if (Number.isInteger(2 * y)) return rnum(y);
          const r = rv(`${f}(${Math.abs(n)}°)`);
          return n < 0 && f === 'sin' ? rneg(r) : r;
        };
        return { sin: ex('sin'), cos: ex('cos') };
      }
      const r = read(t, 'ang', what), vs = [...rvars(r)];
      if (vs.length !== 1 || polyKey(r) !== vs[0]) { errors.push(`${what}: write one number or one letter for an angle, and give the letter its value in the list.`); return { sin: ZERO, cos: ONE }; }
      return { sin: rv(`sin(${vs[0]})`), cos: rv(`cos(${vs[0]})`) };
    }
    const polyKey = r => r.d.size === 1 && r.d.get('') === 1n && r.n.size === 1 && [...r.n][0][1] === 1n ? [...r.n][0][0].replace(/\^1$/, '') : '';
    return { kinds, rel, num, err, errors, note, read, trig, values, apply, sigma, valuer };
  }

  // ---------- Solving one equation (E = 0) for one letter ----------
  // Returns {html, f(val), rat?}: the formula and a function that works out its number.
  function solveFor(E, x, kind, val0) {
    let p = E.n;
    if (kind === 'ang') {
      const S = `sin(${x})`, C = `cos(${x})`;
      if (!pvars(p).has(S) && !pvars(p).has(C)) return { cancels: true };
      // a letter in every term (m·g) has no influence: divide it out, so it needs no value
      const com = pcoef(p, S).flatMap(c => pcoef(c, C)).reduce((g, c) => pgcd(g, c), new Map());
      p = pdiv(p, com);
      const f = val => {
        const g = th => peval(p, s => s === S ? Math.sin(th) : s === C ? Math.cos(th) : val(s));
        const H = Math.PI / 2, N = 900, roots = [];
        for (let i = 0; i < N; i++) {
          let a = H * i / N, b = H * (i + 1) / N, ga = g(a), gb = g(b);
          if (!Number.isFinite(ga) || !Number.isFinite(gb)) return NaN;
          if (ga === 0) { if (i) roots.push(a); continue; }
          if (ga * gb >= 0) continue;
          for (let j = 0; j < 60; j++) { const m = (a + b) / 2; if (g(m) * ga > 0) a = m; else b = m; }
          roots.push((a + b) / 2);
        }
        return roots.length ? roots[0] * 180 / Math.PI : NaN;
      };
      const cs = pcoef(p, S);
      if (cs.length <= 2) {
        const [D, B, B2] = pcoef(cs[0], C), A = cs[1] || new Map();
        if (!B2 && !pvars(A).has(C)) {
          const Bp = B || new Map(), Dp = D || new Map();
          if (pzero(Bp)) return { html: `<span class="mb-fn">sin⁻¹</span>(${ratH(R(pscale(Dp, -1n), A))})`, f };
          if (pzero(A)) return { html: `<span class="mb-fn">cos⁻¹</span>(${ratH(R(pscale(Dp, -1n), Bp))})`, f };
          if (pzero(Dp)) return { html: `<span class="mb-fn">tan⁻¹</span>(${ratH(R(pscale(Bp, -1n), A))})`, f };
        }
      }
      return { html: null, eq: polyH(p) + ' = 0', f };
    }
    let c = pcoef(p, x);
    while (c.length > 1 && pzero(c[0])) c.shift();       // x = 0 is not the answer we want
    if (c.length < 2) return { cancels: true };
    const com = c.reduce((g, q) => pgcd(g, q), new Map());
    c = c.map(q => pdiv(q, com));
    if (c.length === 2) { const r = R(pscale(c[0], -1n), c[1]); return { rat: r, html: ratH(r), f: val => reval(r, val) }; }
    if (c.length === 3 && pzero(c[1])) { const r = R(pscale(c[0], -1n), c[2]); return { html: rootH(r), f: val => Math.sqrt(reval(r, val)) }; }
    if (c.length === 3) {
      const roots = val => {
        const [z, y, w] = c.map(q => peval(q, val)), D = Math.sqrt(y * y - 4 * w * z);
        return [(-y + D) / (2 * w), (-y - D) / (2 * w)];
      };
      const pick = val => { const r = roots(val).filter(q => q > 0); return r.length ? Math.min(...r) : roots(val)[0]; };
      const two = roots(val0).filter(q => q > 0).length === 2;
      const b2 = padd(pmul(c[1], c[1]), pscale(pmul(c[2], c[0]), 4n), -1n);
      const sg = Math.abs(pick(val0) - roots(val0)[0]) < 1e-12 * Math.abs(pick(val0)) ? '+' : '−';
      return { html: frac(`${polyH(pscale(c[1], -1n))} ${Number.isFinite(pick(val0)) ? sg : '±'} ${sqrtH(polyH(b2))}`, polyH(pscale(c[2], 2n))), f: pick, two };
    }
    return { html: null, eq: polyH(p) + ' = 0', f: val => {
      const g = q => c.reduceRight((s, k) => s * q + peval(k, val), 0);
      let a = 1e-6, ga = g(a);
      for (let e = -6; e < 7; e += 0.02) {
        let b = 10 ** (e + 0.02), gb = g(b);
        if (ga * gb < 0) { for (let j = 0; j < 80; j++) { const m = (a + b) / 2; if (g(m) * ga > 0) a = m; else b = m; } return (a + b) / 2; }
        a = b; ga = gb;
      }
      return NaN;
    } };
  }

  // The value of a formula and its ± from the letters' ±
  function measure(L, f, extra) {
    const x = f(L.valuer(null, extra));
    let s2 = 0;
    const parts = [];
    if (Number.isFinite(x)) for (const [s, v] of L.num) {
      const u = L.sigma(s);
      if (!u) continue;
      const h = Math.max(Math.abs(v), u) * 1e-5;
      const df = (f(L.valuer({ [s]: v + h }, extra)) - f(L.valuer({ [s]: v - h }, extra))) / (2 * h);
      if (Number.isFinite(df)) { s2 += (df * u) ** 2; if (df) parts.push([s, Math.abs(df * u)]); }
    }
    return { x, u: Math.sqrt(s2), parts };
  }

  // ---------- Where things are drawn (x to the right, y down, in a 640 × 400 box) ----------
  const BLOCK = 44, ROUND = 22, WHEEL = 14, MWHEEL = 18;
  const size = o => o.t === 'block' ? BLOCK / 2 : o.t === 'round' ? ROUND : o.t === 'pulley' ? (o.fixed ? WHEEL : MWHEEL) : 0;
  function drawAngle(scene, o) {
    if (!o.inc) return 0;
    let n = number(o.th, 'ang');
    if (n === null) { const s = letter(clean(o.th)); if (s !== scene.find) n = number(scene.vals?.[s]?.v ?? '', 'ang'); }
    return n > 0 && n < 90 ? n : o.deg || 30;
  }
  // The number of an angle for the drawing: typed, or the value of its letter, else `other`
  function angleOf(scene, text, other) {
    let n = number(text, 'ang');
    if (n === null) { const s = letter(clean(text)); if (s && s !== scene.find) n = number(scene.vals?.[s]?.v ?? '', 'ang'); }
    return n ?? other;
  }
  // A block or ball that hangs in one string from a fixed point: {rope, body, fix}, else null
  function swingOf(scene, id) {
    const find = i => scene.objs.find(o => o.id === i), body = find(id);
    if (!body || !['block', 'round'].includes(body.t) || body.on) return null;
    const l = scene.objs.filter(o => o.t === 'rope' && o.pts.some(p => p.o === id));
    if (l.length !== 1 || l[0].pts.length !== 2 || l[0].pts.some(p => p.at !== 'c')) return null;
    const fix = find(l[0].pts.find(p => p.o !== id)?.o);
    return fix?.t === 'fix' ? { rope: l[0], body, fix } : null;
  }
  function layout(scene) {
    const P = {}, by = Object.fromEntries(scene.objs.map(o => [o.id, o]));
    for (const o of scene.objs) if (o.t === 'surf') {
      const a = drawAngle(scene, o) * Math.PI / 180, k = o.inc && o.up === 'l' ? -1 : 1;
      const dir = [k * Math.cos(a), -Math.sin(a)], nor = [k * -Math.sin(a), -Math.cos(a)];
      P[o.id] = { x: o.x, y: o.y, x2: o.x + dir[0] * o.len, y2: o.y + dir[1] * o.len, dir, nor };
    }
    for (const o of scene.objs) {
      if (o.t === 'surf' || o.t === 'rope') continue;
      const S = P[o.on], st = o.stick && P[o.stick.s];
      if (S) {
        const u = Math.max(0, Math.min(by[o.on].len, o.u)), h = size(o);
        P[o.id] = { x: S.x + S.dir[0] * u + S.nor[0] * h, y: S.y + S.dir[1] * u + S.nor[1] * h, dir: S.dir, nor: S.nor };
      } else if (st) {
        const e = o.stick.e ? by[o.stick.s].len : 0;
        P[o.id] = { x: st.x + st.dir[0] * (e + o.stick.a) + st.nor[0] * o.stick.n, y: st.y + st.dir[1] * (e + o.stick.a) + st.nor[1] * o.stick.n };
      } else P[o.id] = { x: o.x, y: o.y, dir: [0, 1] };
    }
    // Things that swing: where the string starts, and where we look (end)
    const placed = new Set();
    for (const o of scene.objs) {
      const s = swingOf(scene, o.id);
      if (!s) continue;
      const { rope: r, fix } = s, O = P[fix.id], L = r.len || 130, a0 = angleOf(scene, r.a0 || '0', r.g0 ?? 0), a1 = angleOf(scene, r.a1 || '0', r.g1 ?? 0);
      const at = a => { const t = (r.from === 'right' ? a : a - 90) * Math.PI / 180; return { x: O.x + L * Math.cos(t), y: O.y - L * Math.sin(t), t }; };
      const p = at(a0), k = a1 < a0 ? -1 : 1;
      P[o.id] = { x: p.x, y: p.y, dir: [-k * Math.sin(p.t), -k * Math.cos(p.t)], nor: [Math.cos(p.t), -Math.sin(p.t)], end: at(a1), O, L, t0: p.t, t1: at(a1).t };
      placed.add(o.id);
    }
    // Things that hang are drawn straight below what they hang from
    const swings = new Set(placed);
    for (let pass = 0; pass < 2; pass++) for (const r of scene.objs) if (r.t === 'rope') for (const [i, j] of [[0, 1], [r.pts.length - 1, r.pts.length - 2]]) {
      const a = r.pts[i], b = r.pts[j], o = by[a?.o], q = by[b?.o];
      if (!o || !q || !P[q.id] || !['block', 'round', 'pulley'].includes(o.t) || o.fixed || o.on || swings.has(o.id) || (pass === 0 && placed.has(o.id))) continue;
      if (q.on || P[q.id].y > P[o.id].y || (placed.has(o.id) && pass === 0)) continue;
      if (pass === 1 && !(q.t !== 'pulley' || !q.fixed)) continue;
      const mid = j > 0 && j < r.pts.length - 1, wheel = q.t === 'pulley' && (mid || b.at !== 'c');
      const own = a.at === 'rim' ? size(o) : 0, side = P[o.id].x >= P[q.id].x ? 1 : -1;
      P[o.id].x = P[q.id].x + side * ((wheel ? wheelR(q, b.at) : 0) + own);
      placed.add(o.id);
    }
    // Seen from above, a charge that nothing holds moves along the field
    const fields = scene.objs.filter(o => o.t === 'field');
    if (scene.view === 'top' && fields.length === 1) for (const o of scene.objs) if ((o.t === 'block' || o.t === 'round') && !o.on && clean(o.q) && !scene.objs.some(r => r.t === 'rope' && r.pts.some(p => p.o === o.id))) {
      const a = angleOf(scene, fields[0].ang || '0', fields[0].deg ?? 0) * Math.PI / 180;
      P[o.id].dir = [Math.cos(a), -Math.sin(a)]; P[o.id].nor = [Math.sin(a), Math.cos(a)]; P[o.id].free = fields[0].ang || '0';
    }
    return P;
  }
  // A rope wound on a wheel at p that leaves towards q: +1 when turning anticlockwise lets rope out
  function windSign(p, q) {
    const up = Math.abs(q.y - p.y) > Math.abs(q.x - p.x) && q.y < p.y;
    return (q.x < p.x ? 1 : -1) * (up ? -1 : 1);
  }
  // A rope from a over the wheel b to c: +1 when it runs anticlockwise round the wheel
  const turnSign = (a, b, c) => (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x) < 0 ? 1 : -1;
  const wheelR = (o, at) => at === 'in' ? size(o) * 0.55 : size(o);

  // ---------- Blocks, wheels, pulleys and ropes ----------
  const SHAPE = { cyl: [1, 2], hoop: [1, 1], ball: [2, 5], shell: [2, 3] };
  // The electric field, right and up
  function fieldOf(L, scene) {
    let x = ZERO, y = ZERO;
    for (const o of scene.objs) if (o.t === 'field') {
      const E = L.read(o.E, 'field', `${o.name}, strength`), a = L.trig(o.ang, `${o.name}, direction`);
      if (rzero(E)) L.errors.push(`${o.name} needs a strength: a letter or a number.`);
      x = radd(x, rmul(E, a.cos)); y = radd(y, rmul(E, a.sin));
    }
    return { x, y };
  }

  // A body on a string from a fixed point, in a circle: energy gives the speed, and Newton's 2nd law towards the
  // fixed point gives the tension, T + F·(−u) = m·v²/l with u the direction of the string from the fixed point.
  function solveSwing(scene, { rope, body, fix }) {
    const L = letters(scene), warns = [], notes = [], steps = [], outputs = [], find = scene.find;
    const Tn = letter(clean(rope.T)) || 'T', still = (scene.state || 'moves') !== 'moves', O = fix.name;
    const E = fieldOf(L, scene), m = L.read(body.m, 'mass', `${body.name}, mass`), Q = L.read(body.q, 'charge', `${body.name}, charge`);
    const F = L.read(body.F, 'force', `${body.name}, force`), l = L.read(rope.l, 'len', `${rope.name}, length`);
    const dir = (text, what) => { const a = L.trig(text, what); return rope.from === 'right' ? [a.cos, a.sin] : [a.sin, rneg(a.cos)]; };
    let u0 = dir(rope.a0, still ? `${rope.name}, angle` : `${rope.name}, angle at the start`), u1 = still ? u0 : dir(rope.a1, `${rope.name}, angle where we look`);
    if (rzero(m)) L.errors.push(`${body.name} needs a mass: a letter or a number.`);
    if (rzero(l) && !still) L.errors.push(`${rope.name} needs a length: a letter or a number.`);
    if (scene.view !== 'top' && !rzero(m)) L.note('g', 'acc');
    L.note(Tn, 'force');
    if (!still) { L.note('v', 'vel'); L.note('v0', 'vel'); }
    L.values(find);
    const P = layout(scene);
    const out = () => ({ ok: false, errors: L.errors, warns, notes, outputs, steps, P, swing: true, symbols: [...L.kinds].map(([s, kind]) => ({ s, kind, err: L.err.get(s) })), ropes: [Tn] });
    if (L.errors.length) return out();

    const ap = L.apply, two = rc(2), M = ap(m), len = ap(l);
    u0 = u0.map(ap); u1 = u1.map(ap);
    // The constant forces, each [right, up]
    const forces = [
      ['Electric force', [ap(rmul(Q, E.x)), ap(rmul(Q, E.y))]],
      ['Gravity', [ZERO, scene.view === 'top' ? ZERO : rneg(rmul(M, ap(rv('g'))))]],
      ['The push', [ZERO, ap(body.Fdir === '-' ? F : rneg(F))]],
    ].filter(f => !f[1].every(rzero));
    if (scene.objs.some(o => o.t === 'field') && rzero(Q)) notes.push(`${body.name} has no charge, so the field does nothing to it.`);
    const dot = (a, b) => radd(rmul(a[0], b[0]), rmul(a[1], b[1])), tot = [0, 1].map(i => rsum(forces.map(f => f[1][i])));
    const typed = s => clean(scene.vals?.[s]?.v) !== '' && s !== find, given = s => typed(s) ? ap(rv(s)) : null;
    const line = (label, html) => ({ label, html }), val0 = L.valuer(null, null);
    const ratAns = r => ({ rat: r, html: ratH(r), f: val => reval(r, val) });
    const rootAns = r => rzero(r) ? ratAns(ZERO) : { html: rootH(r), f: val => Math.sqrt(reval(r, val)) };
    let ans = null, fail = null;
    const solveParam = conds => {
      const has = c => [find, `sin(${find})`, `cos(${find})`].some(s => rvars(c).has(s)), hit = conds.filter(c => c && has(c));
      for (const c of hit) { const s = solveFor(c, find, L.kinds.get(find), val0); if (!s.cancels) { ans = s; return; } }
      if (hit.length || conds.some(Boolean)) fail = `${find} cancels out of the equations, so it can't be found from this (any value gives the same motion).`;
      else fail = `To find ${find}, give the speed v or the tension ${Tn} a value (or type its own letter to keep it as a letter).`;
    };
    const asked = find && L.kinds.has(find), T0 = given(Tn);
    const extra = (s, val) => s === find && ans ? ans.f(val) : NaN;
    const sub = r => ans?.rat && find !== Tn && !(find in MOTION) ? rsubst(r, find, ans.rat) : r;
    const give = (label, kind, r) => { const s = sub(r), k = measure(L, val => reval(s, val), extra); outputs.push({ label, kind, html: ratH(s), ...k }); return k.x; };
    const root = (label, kind, r) => { const s = sub(r); outputs.push({ label, kind, html: rzero(s) ? '0' : rootH(s), ...measure(L, val => Math.sqrt(reval(s, val)), extra) }); };
    // The size of a force. Along one axis it is just the component, written without the sign.
    const size1 = f => f.some(rzero) ? (r => [...r.n.values()].filter(c => c < 0n).length * 2 > r.n.size ? rneg(r) : r)(rzero(f[0]) ? f[1] : f[0]) : null;
    const magnitude = (label, f) => {
      const one = size1(f);
      if (!one) { root(label, 'force', dot(f, f)); return; }
      const s = sub(one); outputs.push({ label, kind: 'force', html: ratH(s), ...measure(L, val => Math.abs(reval(s, val)), extra) });
    };
    const done = dirs => finish({ out: out(), L, ans, fail, find, extra, warns, dirs, dof: 1 });
    // Is something wrong whatever the letters without a number are? (test gives true for "wrong")
    const always = test => {
      for (let k = 0; k < 12; k++) if (!test(L.valuer(null, (s, val) => {
        if (s === find && ans) return ans.f(val);
        let h = k * 7919; for (const c of s) h = (h * 31 + c.codePointAt(0)) % 100003;
        return L.kinds.get(s) === 'ang' ? 5 + h % 80 : [0.2, 0.7, 1, 2, 6][h % 5];
      }))) return false;
      return true;
    };

    if (still) {
      const balance = radd(rmul(tot[0], u0[1]), rneg(rmul(tot[1], u0[0]))), T2 = dot(tot, tot);
      steps.push({ title: 'At rest: the string points along the total force', lines: [
        line('Along the string', `${sym(Tn)} = ${sumH(forces.map(f => dot(f[1], u0)))}`), line('Across the string', `${sumH(forces.map(f => radd(rmul(f[1][0], u0[1]), rneg(rmul(f[1][1], u0[0])))))} = 0`)] });
      if (asked) {
        if (find === Tn) { const one = size1(tot); ans = one ? { ...ratAns(one), f: val => Math.abs(reval(one, val)) } : rootAns(T2); }
        else solveParam([rzero(balance) ? null : balance, T0 && rsub(rmul(T0, T0), T2)]);
      }
      const open = [...rvars(balance)].map(s => s.replace(/^(sin|cos)\((.*)\)$/, '$2')).filter(s => s !== find && !Number.isFinite(val0(s)));
      if (open.length) {
        // letters without a value: say what has to be true, as the angle when that is one of them
        const a = open.find(s => L.kinds.get(s) === 'ang'), s = !ans?.rat || find === Tn ? a && solveFor(balance, a, 'ang', val0) : null;
        if (s?.html) notes.push(`${sym(a)} is not free to choose: ${sym(a)} = ${s.html}.`);
      } else if (!fail && always(val => { const b = reval(balance, val), t = Math.sqrt(reval(T2, val)); return !(Math.abs(b) <= 2e-3 * t); })) warns.push('It is not at rest at this angle: the forces across the string do not balance. Choose the angle as the letter to find.');
      else if (!fail && always(val => reval(dot(tot, u0), val) < 0)) warns.push('The total force points towards the fixed point here, so the string would be slack.');
      if (find !== Tn && !T0) magnitude(`${sym(Tn)}, tension`, tot);
      return done({});
    }

    const v0 = given('v0') || (find === 'v0' ? rv('v0') : ZERO), v = given('v');
    const works = forces.map(f => rmul(len, dot(f[1], [rsub(u1[0], u0[0]), rsub(u1[1], u0[1])]))), W = rsum(works);
    const kin = radd(rmul(v0, v0), rdiv(rmul(two, W), M));                     // v² from energy
    const v2 = v && find !== 'v' ? rmul(v, v) : kin;
    const Tat = (w, u) => radd(rdiv(rmul(M, w), len), dot(tot, u)), T = Tat(v2, u1);
    if (asked) {
      if (find === 'v') ans = rootAns(kin);
      else if (find === Tn) ans = ratAns(T);
      else solveParam([v && rsub(rmul(v, v), kin), T0 && rsub(T0, T), T0 && v && rsub(T0, Tat(kin, u1))]);
    }
    const half = rprod(rc(1, 2), M), V = rv('v');
    steps.push({ title: 'Energy: the string is at right angles to the motion, so it does no work', lines: [
      ...forces.map((f, i) => line(`Work: ${f[0].toLowerCase()}`, ratH(works[i]))),
      line('', `${ratH(rprod(half, V, V))} = ${sumH([rprod(half, v0, v0), ...works])}`)] });
    if (rzero(kin)) { if (!v) notes.push('It starts at rest and no work is done on it, so v = 0 there.'); }
    else steps.push({ title: 'So, where we look', lines: [line('', `<i>m</i>·<i>v</i><sup>2</sup> = `.replace('<i>m</i>', ratH(M, true)) + ratH(rmul(M, kin)))] });
    steps.push({ title: `Newton’s 2nd law, towards ${escH(O)}`, lines: [line('', `${sumH([rv(Tn), ...forces.map(f => rneg(dot(f[1], u1)))])} = ${ratH(rdiv(rprod(M, V, V), len))}`), line('', `${sym(Tn)} = ${ratH(T)}`)] });

    if (find !== 'v') { if (v && find !== 'v0' && !ans) root('<i>v</i> from energy', 'vel', kin); else if (!v) root('<i>v</i>, speed where we look', 'vel', kin); }
    if (find !== Tn && !T0) give(`${sym(Tn)}, tension where we look`, 'force', T);
    give(`${sym(Tn)} at the start`, 'force', Tat(rmul(v0, v0), u0));
    give(`Acceleration towards ${escH(O)}, <i>v</i><sup>2</sup>/<i>l</i>`, 'acc', rdiv(v2, len));
    forces.forEach(f => magnitude(f[0], f[1]));

    // Along the way: does it get there, and does the string stay tight?
    if (!fail) {
      const p = P[body.id];
      const along = (val, what) => {
        const N = 60, F2 = tot.map(r => reval(r, val)), a = Math.atan2(reval(u0[1], val), reval(u0[0], val)), mm = reval(M, val), ll = reval(len, val), s = reval(v0, val) ** 2;
        // the angle to go through, from the numbers of the angles
        const turn = p.t1 - p.t0, big = Math.abs(F2[0]) + Math.abs(F2[1]) || 1;
        for (let i = 1; i <= N; i++) {
          const b = a + turn * i / N, c = [Math.cos(b), Math.sin(b)], w = s + 2 * ll / mm * (F2[0] * (c[0] - Math.cos(a)) + F2[1] * (c[1] - Math.sin(a)));
          if (what === 'reach' ? w * mm / ll < -1e-6 * big : mm * w / ll + F2[0] * c[0] + F2[1] * c[1] < -1e-6 * big) return true;
        }
        return false;
      };
      if (always(val => along(val, 'reach'))) warns.push('It never gets to the position you look at: it stops and turns back first. Check the field’s direction, the sign of the charge, the two positions, or give it a speed v0.');
      else if (always(val => along(val, 'slack'))) warns.push('The string goes slack on the way, so it leaves the circle before it gets there.');
    }
    return done({ [body.id]: 1 });
  }

  function solveRopes(scene) {
    const L = letters(scene), warns = [], notes = [], steps = [], outputs = [];
    const by = Object.fromEntries(scene.objs.map(o => [o.id, o])), P = layout(scene), G = rv('g');
    const pos = id => [P[id].x, -P[id].y], E = fieldOf(L, scene), side = scene.view !== 'top';
    const ropes = scene.objs.filter(o => o.t === 'rope');
    const movers = scene.objs.filter(o => ['block', 'round'].includes(o.t) || (o.t === 'pulley' && !o.fixed));
    const state = scene.state || 'moves', find = scene.find;
    const out = () => ({
      ok: false, errors: L.errors, warns, notes, outputs, steps, P,
      symbols: [...L.kinds].map(([s, kind]) => ({ s, kind, err: L.err.get(s) })), ropes: ropes.map((r, i) => tName(r, i)),
    });
    const tName = (r, i) => letter(clean(r.T)) || 'T' + (i + 1);

    // Each part: its coordinate(s), inertia and forces (every force a separate term, for the written-out equations)
    const X = [], lin = {}, rot = {};
    const cut = o => o.t === 'pulley' && o.shape && o.shape !== 'none';      // a pulley with mass: the rope is cut there
    const inertia = (o, m, r) => o.shape === 'custom' ? L.read(o.I, 'inertia', `${o.name}, I`) : SHAPE[o.shape] ? rprod(rc(...SHAPE[o.shape]), m, r, r) : ZERO;
    const wound = o => ropes.some(r => r.pts.some((p, i) => p.o === o.id && (i === 0 || i === r.pts.length - 1) && p.at !== 'c'));
    for (const o of scene.objs) {
      if (['surf', 'rope', 'fix', 'field'].includes(o.t)) continue;
      const mob = movers.includes(o), S = by[o.on], round = o.t !== 'block';
      const isRolling = o.t === 'round' && S && o.roll;
      const turns = o.t === 'pulley' ? cut(o) || wound(o) : o.t === 'round' && !S && wound(o);
      if (o.t === 'round' && S && !o.roll && wound(o)) L.errors.push(`${o.name}: a rope around the rim only works when it rolls. Set it to roll, or fasten the rope to the centre.`);
      const m = o.t === 'pulley' && (!o.shape || o.shape === 'none') && o.fixed ? ZERO : L.read(o.m, 'mass', `${o.name}, mass`);
      if (mob && o.t !== 'pulley' && rzero(m)) L.errors.push(`${o.name} needs a mass: a letter or a number.`);
      const needR = turns || (isRolling && o.shape === 'custom');
      const r = needR ? L.read(o.r, 'len', `${o.name}, radius`) : round && clean(o.r) ? L.read(o.r, 'len', `${o.name}, radius`) : ZERO;
      if (needR && rzero(r)) L.errors.push(`${o.name} needs a radius: a letter or a number.`);
      const I = turns || isRolling ? inertia(o, m, needR ? r : ONE) : ZERO;
      if (turns && (o.shape !== 'none' && o.shape) && rzero(I)) L.errors.push(`${o.name} needs a ${o.shape === 'custom' ? 'moment of inertia' : 'mass'}: a letter or a number.`);
      if (mob) {
        const c = { o, kind: 'lin', m, r, name: o.name, terms: [], N: null, mu: null, roll: isRolling };
        c.inertia = isRolling ? radd(m, o.shape === 'custom' ? rdiv(I, rmul(r, r)) : I) : m;
        if (!rzero(m) && side) L.note('g', 'acc');
        const grav = side ? rmul(m, G) : ZERO, q = o.t === 'pulley' ? ZERO : L.read(o.q, 'charge', `${o.name}, charge`);
        const F = L.read(o.F, 'force', `${o.name}, force`), sg = o.Fdir === '-' ? rneg(ONE) : ONE;
        if (S) {
          const tr = S.inc ? L.trig(S.th, `${S.name}, angle`) : { sin: ZERO, cos: ONE };
          const fa = rzero(F) ? { sin: ZERO, cos: ONE } : L.trig(o.Fang, `${o.name}, angle of the force`);
          const k = S.inc && S.up === 'l' ? -1 : 1;
          if (S.inc && !clean(S.th)) L.errors.push(`${S.name} needs an angle: a letter or a number.`);
          c.terms.push({ k: 'grav', f: rneg(rmul(grav, tr.sin)) }, { k: 'el', f: rmul(q, radd(rmul(E.x, k > 0 ? tr.cos : rneg(tr.cos)), rmul(E.y, tr.sin))) }, { k: 'push', f: rprod(sg, F, fa.cos) });
          c.N = rsub(rsub(rmul(grav, tr.cos), rmul(F, fa.sin)), rmul(q, radd(rmul(E.x, k > 0 ? rneg(tr.sin) : tr.sin), rmul(E.y, tr.cos))));
          c.mu = L.read(S.mu, 'mu', `${S.name}, friction`);
        } else if (P[o.id].free) {
          if (!rzero(F)) L.errors.push(`${o.name}: a push on a charge that moves freely along the field isn't supported. Write it as a second force on a surface instead.`);
          c.terms.push({ k: 'el', f: rmul(q, L.read(scene.objs.find(f => f.t === 'field').E, 'field', 'E')) });
        }
        else {
          if (!rzero(rmul(q, E.x))) L.errors.push(ropes.some(r => r.pts.some(p => p.o === o.id)) ? `The field pushes ${o.name} sideways, so its rope would not be vertical. Hang it from a fixed point instead, or turn the field.` : `The field pushes ${o.name} sideways while it falls, so it doesn't move along a straight line that this can follow. Put it on a surface, hang it from a fixed point, or choose "From above, no gravity".`);
          c.terms.push({ k: 'grav', f: grav }, { k: 'el', f: rneg(rmul(q, E.y)) }, { k: 'push', f: rmul(sg, F) });
        }
        lin[o.id] = X.push(c) - 1;
      }
      if (turns) {
        const c = { o, kind: 'rot', r, inertia: I, name: o.name, terms: [] };
        c.r2 = ropes.some(q => q.pts.some(p => p.o === o.id && p.at === 'in')) ? L.read(o.r2, 'len', `${o.name}, inner radius`) : ZERO;
        rot[o.id] = X.push(c) - 1;
      }
    }
    if (state === 'moves') for (const [s, k] of Object.entries(MOTION)) L.note(s, k);
    if (!movers.length) { L.values(find); return { ...out(), empty: true }; }

    // Rope pieces: Σ c·(velocity) = 0, with the same tension along the whole piece
    const pieces = [];
    ropes.forEach((rope, ri) => {
      const pts = rope.pts.filter(p => by[p.o]);
      if (pts.length < 2) return;
      const mine = [];
      let cur = { rope, c: new Map() };
      const add = (piece, i, r) => piece.c.set(i, radd(piece.c.get(i) || ZERO, r));
      const drum = (piece, p, q) => {               // rope wound on p.o, leaving towards q
        const o = by[p.o], i = rot[p.o];
        if (i === undefined || p.at === 'c') return;
        const s = windSign(P[p.o], P[q.o]);
        const rad = p.at === 'in' ? X[i].r2 : X[i].r;
        if (rzero(rad)) L.errors.push(`${o.name} needs an inner radius: a letter or a number.`);
        add(piece, i, s > 0 ? rneg(rad) : rad);
      };
      drum(cur, pts[0], pts[1]);
      for (let k = 0; k + 1 < pts.length; k++) {
        const a = pts[k], b = pts[k + 1];
        for (const [me, other] of [[a, b], [b, a]]) {
          const i = lin[me.o];
          if (i === undefined) continue;
          const dir = [P[me.o].dir[0], -P[me.o].dir[1]], [x, y] = pos(me.o), [u, w] = pos(other.o);
          const along = (u - x) * dir[0] + (w - y) * dir[1], len = Math.hypot(u - x, w - y) || 1;
          if (Math.abs(along) / len < 0.5) L.errors.push(`Rope ${ri + 1} is drawn across the direction ${by[me.o].name} moves in. Move the pulley so the rope is ${by[me.o].on ? 'parallel to the surface' : 'vertical'}.`);
          const end = me === pts[0] || me === pts[pts.length - 1];
          const k2 = X[i].roll && end && me.at === 'rim' ? rc(2) : ONE;
          add(cur, i, along > 0 ? rneg(k2) : k2);
        }
        if (k + 2 < pts.length) {
          if (by[b.o].t !== 'pulley') L.errors.push(`Rope ${ri + 1} can only run over pulleys between its two ends.`);
          if (cut(by[b.o])) {
            const i = rot[b.o], o = turnSign(P[a.o], P[b.o], P[pts[k + 2].o]);
            add(cur, i, o > 0 ? X[i].r : rneg(X[i].r));
            mine.push(cur); cur = { rope, c: new Map() };
            add(cur, i, o > 0 ? rneg(X[i].r) : X[i].r);
          }
        }
      }
      drum(cur, pts[pts.length - 1], pts[pts.length - 2]);
      mine.push(cur);
      mine.forEach((p, k) => {
        p.T = tName(rope, ri) + (mine.length > 1 ? 'abcdef'[k] : '');
        L.note(p.T, 'force');
        const seg = mine.length > 1 ? ` (piece ${k + 1})` : '';
        p.name = `Rope ${ri + 1}${seg}`;
        pieces.push(p);
      });
    });
    const Ts = new Set(pieces.map(p => p.T));
    if (Ts.size < pieces.length) L.errors.push('Two ropes have the same letter for their tension. Give each rope its own.');
    L.values(find);
    if (L.errors.length) return out();

    for (const c of X) {
      for (const k of ['inertia', 'm', 'r', 'r2', 'N', 'mu']) if (c[k]) c[k] = L.apply(c[k]);
      for (const t of c.terms) t.f = L.apply(t.f);
    }
    for (const p of pieces) for (const [i, r] of p.c) p.c.set(i, L.apply(r));

    // Use the rope equations to write every velocity with as few as possible: x = Σ B·q
    const ref = lin[scene.ref] !== undefined ? lin[scene.ref] : lin[movers.find(o => o.t !== 'pulley')?.id ?? movers[0].id];
    const cols = X.map((_, i) => i).sort((a, b) => cost(a) - cost(b));
    function cost(i) { return i === ref ? 9 : X[i].kind === 'rot' ? 0 : X[i].o.t === 'pulley' ? 1 : X[i].N ? 3 : 2; }
    const rows = pieces.map(p => X.map((_, i) => p.c.get(i) || ZERO)), pivots = new Map();
    for (const c of cols) {
      const free = rows.filter(r => !r.used && !rzero(r[c]));
      if (!free.length) continue;
      const row = free.sort((a, b) => a.filter(z => !rzero(z)).length - b.filter(z => !rzero(z)).length)[0];
      const k = row[c];
      for (let j = 0; j < row.length; j++) row[j] = rdiv(row[j], k);
      row.used = true;
      for (const r of rows) if (r !== row && !rzero(r[c])) { const q = r[c]; for (let j = 0; j < r.length; j++) r[j] = rsub(r[j], rmul(q, row[j])); }
      pivots.set(c, row);
    }
    const q = X.map((_, i) => i).filter(i => !pivots.has(i)).sort((a, b) => (b === ref) - (a === ref)), n = q.length;
    const B = X.map((_, i) => q.map(j => i === j ? ONE : pivots.has(i) ? rneg(pivots.get(i)[j]) : ZERO));
    const moves = i => B[i].some(b => !rzero(b));
    if (!moves(ref)) notes.push(`${X[ref].name} is held still by the ropes, so this is a balance of forces (a = 0).`);

    // Which way does everything move? Without friction, with stand-in numbers for letters that have none.
    let guessed = false;
    const GUESS = { mass: 1, len: 0.1, ang: 30, mu: 0.1, acc: 1, force: 5, inertia: 0.01 };
    const stand = L.valuer(null, s => { guessed = true; return GUESS[L.kinds.get(s)] ?? 1; });
    const pull = val => {                  // accelerations without friction, or null when they aren't determined
      const Mn = q.map((_, a) => q.map((_, b) => X.reduce((s, c, i) => rzero(B[i][a]) || rzero(B[i][b]) ? s : s + reval(rprod(c.inertia, B[i][a], B[i][b]), val), 0)));
      const Qn = q.map((_, a) => X.reduce((s, c, i) => rzero(B[i][a]) ? s : s + reval(rmul(rsum(c.terms.map(t => t.f)), B[i][a]), val), 0));
      const qn = gaussN(Mn, Qn);
      return qn && X.map((_, i) => B[i].reduce((s, b, a) => rzero(b) ? s : s + reval(b, val) * qn[a], 0));
    };
    const free = pull(stand);
    if (!free) { L.errors.push('A part without mass can move freely, so its acceleration is not determined. Give it a mass, or connect it with a rope.'); return out(); }
    const auto = free[ref] < -1e-12 ? -1 : 1;
    const sg = scene.sense === '+' ? 1 : scene.sense === '-' ? -1 : auto;
    // Does the direction depend on the stand-in numbers? Try others.
    let unsure = Math.abs(free[ref]) < 1e-12;
    if (guessed) for (let k = 1; k < 25 && !unsure; k++) {
      const other = L.valuer(null, s => {
        let h = k * 7919; for (const c of s) h = (h * 31 + c.codePointAt(0)) % 100003;
        return L.kinds.get(s) === 'ang' ? 5 + h % 80 : (GUESS[L.kinds.get(s)] ?? 1) * [0.1, 0.4, 1, 3, 12][h % 5];
      });
      const f = pull(other);
      unsure = !f || Math.sign(f[ref]) !== Math.sign(free[ref]);
    }
    const rubs = X.some((c, i) => c.N && !c.roll && !rzero(c.mu) && moves(i));
    const sense = X.map((_, i) => {
      if (!moves(i)) return 0;
      if (n === 1) return Math.sign(reval(B[i][0], stand)) * sg || 1;
      return (free[i] < -1e-12 ? -1 : 1) * (sg === auto ? 1 : -1);
    });
    const way = i => { const c = X[i], S = by[c.o.on]; const s = sense[i] > 0; return P[c.o.id].free ? (s ? 'along the field' : 'against the field') : !S ? (s ? 'down' : 'up') : S.inc ? (s ? 'up the slope' : 'down the slope') : (s ? 'to the right' : 'to the left'); };
    if (unsure && (rubs || state === 'moves') && scene.sense !== '+' && scene.sense !== '-' && moves(ref)) notes.push(`Assumed that ${X[ref].name} moves ${way(ref)}. Choose the direction yourself if that's wrong.`);

    // Friction on the parts that slide
    X.forEach((c, i) => {
      if (!c.N || c.roll || rzero(c.mu)) return;
      if (!moves(i)) { notes.push(`Friction on ${c.name} is left out, because the ropes hold it still.`); return; }
      c.fr = rmul(c.mu, c.N);
      c.terms.push({ k: 'fric', f: sense[i] > 0 ? rneg(c.fr) : c.fr });
    });

    // M·a = Q
    const Q = q.map((_, a) => rsum(X.map((c, i) => rzero(B[i][a]) ? ZERO : rmul(rsum(c.terms.map(t => t.f)), B[i][a]))));
    const still = state !== 'moves' || !moves(ref);
    let A = q.map(() => ZERO);
    if (state === 'moves' && n) {
      const M = q.map((_, a) => q.map((_, b) => rsum(X.map((c, i) => rprod(c.inertia, B[i][a], B[i][b])))));
      A = gauss(M, Q);
    }
    const acc = X.map((_, i) => rsum(B[i].map((b, a) => rmul(b, A[a]))));
    const aRef = sg > 0 ? acc[ref] : rneg(acc[ref]);

    // Tensions from Newton's 2nd law for each part: Σ T·c = F − m·a
    const tens = solveTensions();
    function solveTensions() {
      const eq = X.map((c, i) => ({ l: pieces.map(p => p.c.get(i) || ZERO), r: rsub(rsum(c.terms.map(t => t.f)), rmul(c.inertia, acc[i])) }))
        .filter(e => e.l.some(z => !rzero(z)));
      const sol = pieces.map(() => null), used = new Map();
      for (;;) {
        let best = null;
        for (const e of eq) if (!e.used) {
          const nz = e.l.filter(z => !rzero(z)).length;
          if (nz && (!best || nz * 100 + e.r.n.size + e.r.d.size < best.k)) best = { e, k: nz * 100 + e.r.n.size + e.r.d.size };
        }
        if (!best) break;
        const e = best.e, j = e.l.findIndex(z => !rzero(z)), k = e.l[j];
        e.used = true; used.set(j, e);
        e.l = e.l.map(z => rdiv(z, k)); e.r = rdiv(e.r, k);
        for (const o of eq) if (o !== e && !rzero(o.l[j])) { const z = o.l[j]; o.l = o.l.map((w, i) => rsub(w, rmul(z, e.l[i]))); o.r = rsub(o.r, rmul(z, e.r)); }
      }
      for (const [j, e] of used) if (e.l.every((z, i) => i === j || rzero(z))) sol[j] = e.r;
      return sol;
    }

    // ---------- The question ----------
    const val0 = L.valuer(null, null);
    const typed = s => clean(scene.vals?.[s]?.v) !== '' && s !== find;
    const M = s => typed(s) ? L.apply(rv(s)) : null;       // a motion quantity that is given, else null
    let v0 = M('v0') || (find === 'v0' ? rv('v0') : ZERO), d = M('d'), v = M('v'), t = M('t');
    const aGiven = M('a');
    let ans = null, eqUsed = null, fail = null;
    const ratAns = r => ({ rat: r, html: ratH(r), f: val => reval(r, val) });
    const rootAns = r => {                                  // √r, or a plain formula when r is a square of one
      const c = rconst(r); if (c === 0) return ratAns(ZERO);
      return { html: rootH(r), f: val => Math.sqrt(reval(r, val)) };
    };
    const two = rc(2), pieceOf = pieces.findIndex(p => p.T === find);
    const conds = [];                                       // equations E = 0 that tie the letters together
    if (still) q.forEach((_, a) => { if (!rzero(Q[a])) conds.push({ E: Q[a], name: 'balance' }); });
    else {
      const ka = aGiven || (d && t ? rdiv(rmul(two, rsub(d, rmul(v0, t))), rmul(t, t)) : d && v ? rdiv(rsub(rmul(v, v), rmul(v0, v0)), rmul(two, d)) : v && t ? rdiv(rsub(v, v0), t) : null);
      if (ka && !(find in MOTION)) conds.push({ E: rsub(aRef, ka), name: 'motion', ka });
      if (ka && !(find in MOTION) && aGiven && d && t) notes.push('More motion values are given than needed. The acceleration a is used.');
    }
    pieces.forEach((p, i) => { if (typed(p.T) && tens[i]) conds.push({ E: rsub(tens[i], L.apply(rv(p.T))), name: 'tension', p }); });

    if (find && L.kinds.has(find)) {
      if (find in MOTION) {
        if (still) fail = 'The acceleration is 0 here. Choose another letter to find.';
        else if (find === 'a') ans = ratAns(aRef);
        else if (find === 'v') { if (d || !t) { d ||= rv('d'); ans = rootAns(radd(rmul(v0, v0), rprod(two, aRef, d))); } else ans = ratAns(radd(v0, rmul(aRef, t))); }
        else if (find === 'd') { if (v && !t) ans = ratAns(rdiv(rsub(rmul(v, v), rmul(v0, v0)), rmul(two, aRef))); else { t ||= rv('t'); ans = ratAns(radd(rmul(v0, t), rprod(rc(1, 2), aRef, t, t))); } }
        else if (find === 't') {
          if (v && !d) ans = ratAns(rdiv(rsub(v, v0), aRef));
          else { d ||= rv('d'); ans = rzero(v0) ? rootAns(rdiv(rmul(two, d), aRef)) : solveFor(rsub(radd(rmul(v0, rv('t')), rprod(rc(1, 2), aRef, rv('t'), rv('t'))), d), 't', 'time', val0); }
        } else if (find === 'v0') {
          if (v && t) ans = ratAns(rsub(v, rmul(aRef, t)));
          else if (d && t) ans = ratAns(rsub(rdiv(d, t), rprod(rc(1, 2), aRef, t)));
          else { d ||= rv('d'); const w = v || ZERO; if (!v) notes.push('No final speed v is given, so it is taken as 0 (it stops after d).'); ans = rootAns(rsub(rmul(w, w), rprod(two, aRef, d))); v = w; }
        }
        if (ans?.cancels) fail = `${find} cancels out of the equation.`;
      } else if (pieceOf >= 0) {
        if (tens[pieceOf]) ans = ratAns(tens[pieceOf]);
        else fail = 'This tension is not determined: more than one set of tensions would give the same motion.';
      } else {
        const kind = L.kinds.get(find);
        const has = E => rvars(E).has(find) || rvars(E).has(`sin(${find})`) || rvars(E).has(`cos(${find})`);
        const hit = conds.filter(c => has(c.E));
        for (const c of hit) { const s = solveFor(c.E, find, kind, val0); if (!s.cancels) { ans = s; eqUsed = c; break; } }
        if (!ans) {
          if (hit.length || (conds.length && conds.some(c => c.name !== 'tension'))) fail = `${find} cancels out of the equations, so it can't be found from this (any value gives the same motion).`;
          else fail = `To find ${find}, say something about the motion: type a, or two of d, v and t (or a tension). Or choose "constant speed" above.`;
        }
      }
    }
    const extra = (s, val) => s === find && ans ? ans.f(val) : NaN;
    // The other balance equations must hold too
    for (const c of conds) if (still && c !== eqUsed && c.name === 'balance') {
      let E = c.E;
      if (ans?.rat && !Ts.has(find) && !(find in MOTION)) E = rsubst(E, find, ans.rat);
      if (rzero(E)) continue;
      const x = reval(E, L.valuer(null, extra)), scale = Math.max(1e-9, ...[...X.keys()].map(i => Math.abs(reval(rsum(X[i].terms.filter(t => t.k === 'grav').map(t => t.f)), L.valuer(null, extra))) || 0));
      if (!Number.isFinite(x)) notes.push(`This also has to be true: ${polyH(E.n)} = 0.`);
      else if (Math.abs(x) > 1e-3 * scale) warns.push('With these values the forces do not balance, so it can\'t be at constant speed or at rest. Check the values, or choose "Accelerates".');
    }

    // ---------- Written out ----------
    const T = pieces.map(p => rv(p.T));
    const aName = i => {
      if (still || !moves(i)) return null;
      if (n === 1) { const k = rmul(B[i][0], rc(sg * sense[i])); return rmul(k, rv('a')); }
      return i === ref ? rv('a') : rv((X[i].kind === 'rot' ? 'α_' : 'a_') + (1 + X.indexOf(X[i])));
    };
    const line = (label, html) => ({ label, html });
    const kin = [];
    X.forEach((c, i) => {
      if (i === ref || (c.kind === 'lin' && c.o.t === 'pulley' && rzero(c.inertia) && n > 1)) return;
      if (n > 1 || !moves(ref)) return;
      const k = rmul(B[i][0], rc(sg * sense[i] || 1));
      kin.push(line(c.name, moves(i) ? `${c.kind === 'rot' ? '<i>ω</i>' : 'speed'} = ${ratH(rmul(k, rv('v')))}, ${c.kind === 'rot' ? (sense[i] > 0 ? 'anticlockwise' : 'clockwise') : way(i)}` : 'does not move'));
    });
    if (n > 1) pieces.forEach(p => kin.push(line(p.name, sumH([...p.c].map(([i, r]) => rmul(r, rv((X[i].kind === 'rot' ? 'ω_' : 'v_') + (i + 1))))) + ' = 0')));
    X.forEach((c, i) => { if (c.roll && moves(i)) kin.push(line(c.name, `rolls without slipping: <i>ω</i> = speed / ${rzero(c.r) ? '<i>r</i>' : ratH(c.r)}`)); });
    if (kin.length) steps.push({ title: n > 1 ? 'The ropes keep their length' : `Speeds, when ${escH(X[ref].name)} has speed v`, lines: [
      ...(n > 1 ? [line('', X.map((c, i) => `${sym((c.kind === 'rot' ? 'ω_' : 'v_') + (i + 1))}: ${escH(c.name)}`).join(', ') + ' (positive down, up a slope, to the right, anticlockwise)')] : []), ...kin] });

    const newton = [];
    X.forEach((c, i) => {
      const s = rc(sense[i] || 1), a = aName(i);
      const tt = pieces.map((p, k) => p.c.has(i) ? rneg(rprod(s, T[k], p.c.get(i))) : ZERO);
      if (rzero(c.inertia) && tt.every(rzero)) return;
      const rhs = sumH([...c.terms.map(z => z.k === 'fric' ? { minus: c.fr } : rmul(s, z.f)), ...tt]);
      newton.push(line(c.name, `${a && !rzero(c.inertia) ? ratH(rmul(c.inertia, a)) : '0'} = ${rhs}`));
    });
    if (newton.length) steps.push({ title: 'Newton’s 2nd law, along the motion', lines: newton,
      foot: X.some(c => c.roll) ? 'For something that rolls, I/r² is added to the mass, so the friction that makes it turn is already counted.' : '' });

    if (!still && n === 1) {
      const D = d || rv('d'), V = rv('v'), left = [], right = [];
      const works = [];
      X.forEach((c, i) => { if (moves(i)) for (const z of c.terms) if (!rzero(z.f)) { if (z.k === 'fric') right.push(rprod(c.fr, B[i][0], rc(sg * sense[i]), D)); else works.push(rprod(z.f, B[i][0], rc(sg), D)); } });
      for (const w of works) { const neg = ![...w.n.values()].some(z => z > 0n); (neg ? right : left).push(neg ? rneg(w) : w); }
      X.forEach((c, i) => { if (moves(i) && !rzero(c.inertia)) {
        const parts = c.roll ? [c.m, rsub(c.inertia, c.m)] : [c.inertia];
        for (const m of parts) { const K = rprod(rc(1, 2), m, B[i][0], B[i][0]); right.push(rprod(K, V, V)); if (!rzero(v0)) left.push(rprod(K, v0, v0)); }
      } });
      steps.push({ title: 'Energy: work and energy lost = energy gained', lines: [line('', `${sumH(left)} = ${sumH(right)}`)] });
      steps.push({ title: 'Acceleration', lines: [line('', `<i>a</i> = ${ratH(aRef)}`)] });
    } else if (!still) steps.push({ title: `Acceleration of ${escH(X[ref].name)}`, lines: [line('', `<i>a</i> = ${ratH(aRef)}`)] });
    if (eqUsed?.name === 'motion' && !aGiven) steps.push({ title: 'Acceleration from the motion', lines: [line('', `<i>a</i> = ${ratH(eqUsed.ka)}`)] });

    // ---------- Everything else that follows ----------
    const sub = r => ans?.rat && r && !(find in MOTION) && !Ts.has(find) ? rsubst(r, find, ans.rat) : r;
    const give = (label, kind, r, key) => {
      if (!r) return null;
      const s = sub(r), m = measure(L, val => reval(s, val), extra);
      outputs.push({ label, kind, html: ratH(s), ...m, key });
      return m.x;
    };
    const wayOf = moves(ref) ? ` of ${escH(X[ref].name)}, ${way(ref)}` : '';
    if (!still && find !== 'a') give(`<i>a</i>${wayOf}`, 'acc', aRef, 'a');
    if (!still && n === 1 && find !== 'v') {
      // the final speed, when the motion values give it
      const val = L.valuer(null, extra), f = val => {
        const g = s => s === find || !typed(s) ? (s === 'v0' ? (find === 'v0' ? extra('v0', val) : 0) : s === find ? extra(s, val) : NaN) : val(s);
        const a = reval(aRef, val), w = g('v0');
        if (typed('v')) return NaN;
        return Number.isFinite(g('d')) ? Math.sqrt(w * w + 2 * a * g('d')) : w + a * g('t');
      };
      const m = measure(L, f, extra);
      if (Number.isFinite(m.x) && Number.isFinite(f(val))) outputs.push({ label: `<i>v</i>${wayOf}`, kind: 'vel', html: '', ...m });
    }
    pieces.forEach((p, i) => {
      if (find === p.T) { if (ans && ans.f(val0) < -1e-9) warns.push(`${p.name} would have to push. A rope can only pull, so it goes slack.`); return; }
      if (!tens[i]) return;
      const x = give(`${sym(p.T)}, ${p.name.toLowerCase()}`, 'force', tens[i]);
      if (x < -1e-9) warns.push(`${p.name} would have to push. A rope can only pull, so it goes slack.`);
    });
    X.forEach((c, i) => {
      if (!c.N) return;
      const x = give(`<i>N</i> on ${escH(c.name)}`, 'force', c.N);
      if (x < -1e-9) warns.push(`${c.name} would lift off its surface.`);
      if (c.fr) give(`Friction on ${escH(c.name)}`, 'force', c.fr);
      if (c.roll) {
        // the static friction that makes it turn: m·a = other forces + f
        const others = rsum([...c.terms.map(z => z.f), ...pieces.map((p, k) => p.c.has(i) && tens[k] ? rneg(rmul(tens[k], c.o && rimEnd(p, c.o) ? rdiv(p.c.get(i), two) : p.c.get(i))) : ZERO)]);
        const f = rsub(rmul(c.m, acc[i]), others);
        const val = L.valuer(null, extra), sign = reval(f, val) < 0 ? -1 : 1, fs = sign < 0 ? rneg(f) : f;
        give(`Friction that makes ${escH(c.name)} roll`, 'force', fs);
        if (!rzero(c.N)) {
          const need = rdiv(fs, c.N), x = give(`Smallest <i>μ</i> so ${escH(c.name)} doesn’t slip`, 'mu', need), mu = reval(c.mu, val);
          if (!rzero(c.mu) && x > mu * (1 + 1e-9)) warns.push(`${c.name} would slip: rolling needs μ ≥ ${fmt(x, 3)}, but the surface has ${fmt(mu, 3)}.`);
        }
      }
    });
    function rimEnd(p, o) { const l = p.rope.pts; return [l[0], l[l.length - 1]].some(e => e.o === o.id && e.at === 'rim'); }

    // Friction strong enough to stop it from starting?
    if (!still && rubs && rzero(v0)) {
      const val = L.valuer(null, extra);
      X.forEach((c, i) => { if (c.fr && reval(acc[i], val) * sense[i] < -1e-9) warns.push(`Friction on ${c.name} is larger than the force that pulls it, so it doesn't start to move this way from rest. If it already has a speed, type v0.`); });
    }
    return finish({ out: out(), L, ans, fail, find, extra, warns, dirs: Object.fromEntries(X.map((c, i) => [c.o.id + (c.kind === 'rot' ? ':rot' : ''), sense[i]])), dof: n });
  }

  function gaussN(M, Q) {
    const n = Q.length, A = M.map((r, i) => [...r, Q[i]]), tiny = 1e-13 * Math.max(0, ...M.flat().map(Math.abs));
    for (let c = 0; c < n; c++) {
      let p = c;
      for (let r = c; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (!(Math.abs(A[p][c]) > tiny)) return null;
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < n; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= k * A[c][j]; }
    }
    return A.map((r, i) => r[n] / r[i]);
  }
  function gauss(M, Q) {
    const n = Q.length, A = M.map((r, i) => [...r, Q[i]]);
    for (let c = 0; c < n; c++) {
      const p = A.findIndex((r, i) => i >= c && !rzero(r[c]));
      [A[c], A[p]] = [A[p], A[c]];
      const k = A[c][c];
      A[c] = A[c].map(z => rdiv(z, k));
      for (let r = 0; r < n; r++) if (r !== c && !rzero(A[r][c])) { const z = A[r][c]; A[r] = A[r].map((w, j) => rsub(w, rmul(z, A[c][j]))); }
    }
    return A.map(r => r[n]);
  }

  // ---------- Parts that end up turning together (angular momentum) ----------
  const SPIN = { disc: [1, 2], ring: [1, 1], ball: [2, 5], shell: [2, 3], rodc: [1, 12], rode: [1, 3], point: [1, 1] };
  function solveSpin(scene) {
    const L = letters(scene), warns = [], notes = [], steps = [], outputs = [], find = scene.find;
    const out = () => ({ ok: false, errors: L.errors, warns, notes, outputs, steps, symbols: [...L.kinds].map(([s, kind]) => ({ s, kind, err: L.err.get(s) })), ropes: [] });
    const parts = scene.parts.map(p => {
      const what = p.name;
      const at = r => p.shape === 'custom' ? L.read(p.I, 'inertia', `${what}, I`) : rprod(rc(...SPIN[p.shape]), L.read(p.m, 'mass', `${what}, mass`), r, r);
      const r = p.shape === 'custom' ? ZERO : L.read(p.r, 'len', `${what}, ${/^rod/.test(p.shape) ? 'length' : 'radius'}`);
      const r2 = p.shape !== 'custom' && clean(p.r2) ? L.read(p.r2, 'len', `${what}, radius after`) : r;
      const I = at(r), I2 = p.shape !== 'custom' ? at(r2) : clean(p.I2) ? L.read(p.I2, 'inertia', `${what}, I after`) : I;
      if (rzero(I)) L.errors.push(`${what} needs ${p.shape === 'custom' ? 'a moment of inertia' : 'a mass and a ' + (/^rod/.test(p.shape) ? 'length' : 'radius')}: letters or numbers.`);
      const byV = p.shape === 'point' && p.by === 'v';
      const w = byV ? (rzero(r) ? ZERO : rdiv(L.read(p.v, 'vel', `${what}, speed`), r)) : L.read(p.w, 'omega', `${what}, ω before`);
      return { p, I, I2, w };
    });
    const wf = L.read(scene.after || 'ω', 'omega', 'ω after');
    L.values(find);
    if (!parts.length) return { ...out(), empty: true };
    if (L.errors.length) return out();
    for (const q of parts) for (const k of ['I', 'I2', 'w']) q[k] = L.apply(q[k]);
    const W = L.apply(wf), before = parts.map(q => rmul(q.I, q.w)), after = parts.map(q => rmul(q.I2, W));
    const E = rsub(rsum(before), rsum(after)), val0 = L.valuer(null, null);
    let ans = null, fail = null;
    if (find && L.kinds.has(find)) {
      const s = solveFor(E, find, L.kinds.get(find), val0);
      if (s.cancels) fail = `${find} cancels out of the equation, so it can't be found from this.`; else ans = s;
    }
    const extra = (s, val) => s === find && ans ? ans.f(val) : NaN;
    const line = (label, html) => ({ label, html });
    steps.push({ title: 'Moment of inertia', lines: parts.map(q => line(q.p.name, `<i>I</i> = ${ratH(q.I)}` + (rzero(rsub(q.I, q.I2)) ? '' : `, after: ${ratH(q.I2)}`))) });
    steps.push({ title: 'Angular momentum is conserved (no torque from outside)', lines: [line('', `${sumH(before)} = ${rzero(W) ? '0' : ratH(rsum(parts.map(q => q.I2)), true) + '·' + ratH(W, true)}`)] });
    const sub = r => ans?.rat ? rsubst(r, find, ans.rat) : r;
    const half = rc(1, 2), K1 = rmul(half, rsum(parts.map(q => rprod(q.I, q.w, q.w)))), K2 = rprod(half, rsum(parts.map(q => q.I2)), W, W);
    const give = (label, kind, r) => { const s = sub(r); outputs.push({ label, kind, html: ratH(s), ...measure(L, val => reval(s, val), extra) }); };
    give('Angular momentum <i>L</i>', 'num', rsum(before));
    outputs[0].unit = 'kg·m²/s';
    give('Kinetic energy before', 'energy', K1);
    give('Kinetic energy after', 'energy', K2);
    if (!rzero(K1)) { give('Energy after / before', 'num', rdiv(K2, K1)); }
    return finish({ out: out(), L, ans, fail, find, extra, warns, dof: 1 });
  }

  function finish({ out, L, ans, fail, find, extra, warns, dirs, dof }) {
    const res = { ...out, ok: !fail, dirs, dof, find };
    if (fail) res.errors = [...res.errors, fail];
    if (ans) {
      const kind = L.kinds.get(find), m = measure(L, ans.f);
      res.answer = { s: find, name: sym(find), kind, html: ans.html, eq: ans.eq, ...m };
      const missing = new Set();             // the letters in the formula that have no number yet
      if (ans.two) out.notes.push('The equation has two positive solutions. The smallest one is shown.');
      if (Number.isFinite(m.x) && m.x < 0 && !['a', 'v0'].includes(find) && !['omega', 'charge', 'field'].includes(kind) && !/^T/.test(find)) warns.push(`The answer is negative, so this can't happen with these values and this direction. Try the other direction.`);
      if (!Number.isFinite(m.x)) {
        ans.f(L.valuer(null, s => { missing.add(s); return 1; }));
        // every letter in the formula has a number, but the answer doesn't exist (√ of a negative, no angle, division by 0)
        if (!missing.size) warns.push('No solution with these values. Check them, and the direction of motion.');
      }
      res.answer.missing = [...missing];
    }
    return res;
  }

  // The part that d, v and a belong to: a body that swings is solved by itself
  function solveBodies(scene) {
    const bodies = scene.objs.filter(o => o.t === 'block' || o.t === 'round'), swings = new Map(bodies.map(o => [o.id, swingOf(scene, o.id)]).filter(s => s[1]));
    const ref = scene.objs.some(o => o.id === scene.ref) ? scene.ref : bodies[0]?.id;
    if (swings.has(ref)) return solveSwing(scene, swings.get(ref));
    const gone = new Set([...swings].flatMap(([id, s]) => [id, s.rope.id]));
    return solveRopes({ ...scene, objs: scene.objs.filter(o => !gone.has(o.id)) });
  }
  const solve = scene => {
    try { return scene.mode === 'spin' ? solveSpin(scene) : solveBodies(scene); }
    catch (e) { return { ok: false, errors: [e.message], warns: [], notes: [], outputs: [], steps: [], symbols: [], ropes: [] }; }
  };
  return { solve, layout, KINDS, fmt, fmtPm, sym, number, letter, clean, size, wheelR, windSign, turnSign, swingOf, angleOf, drawAngle, MOTION };
})();
