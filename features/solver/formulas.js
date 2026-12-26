// Formula cards for the Solver: each card is a set of equations. Fill in the values you know, leave the rest
// blank, and every blank that can be worked out is calculated as you type (by solving one equation at a time
// for its one unknown, numerically, until nothing more can be found).
//
// A course's data file sets FORMULAS['<id>'] = [card, ...]. A card:
//   mod    the solver topic it goes in (e.g. 'mod-forces')
//   id     short id, unique in the course (used in the address and by the compendium)
//   title  card title
//   v      the variables: { name: 'symbol|label|unit' }. The unit picks the unit menu (see UNITS below); any
//          other text is shown as a fixed unit, '' for none. Add ' ±' to the unit when the value can be negative,
//          and ' max' when the largest solution is the right one (e.g. the lowest point of a bungee jump).
//   eq     equations as text, 'a*b = c', with ^ for powers. Angles in degrees use sind/cosd/tand/asind/...
//          The calculator constants (g, G, R, kB, e, eps0, mu0, ...) can be used by name; so variable names
//          must not be one of those (use r or Rr for a radius, cs for a specific heat, En for an energy ...).
//   units  optional unit menus of the course's own, { unit: [[name, factor], ...] } in the format of UNITS below
//   lim    optional { name: [lowest, highest] } for the solutions to keep (angles in degrees go 0..180,
//          or −180..180 with ±, unless lim says otherwise)
//   def    optional starting values, { name: value } (in the variable's SI unit)
//   ex     optional example, { name: value }, filled in by the Example button
//   post   optional function(values) returning extra text under the result (e.g. a verdict)
//   cmp    compendium sections that explain it, ['force-incline', ...]
//   py     the Python functions it covers, ['forces.py:incline_pull_force', ...]
//   note   optional one-line hint under the title
//   pick   optional { name: list } for a variable whose number stands for a choice (a shape, a kind of gas, a
//          direction): the box becomes a menu, so nobody has to know that 1.5 means a ruler. A list is
//          { items: [[value, 'text'], ...], other: 'text' }: the values are in the variable's SI unit, and other is
//          the menu entry that brings the number box back (leave it out if only the items make sense).
//   layout optional: how to group the card's boxes, so values that belong together are next to each other. It only
//          moves the boxes: ids, equations and results are not touched. For a card without one, the course's list
//          SOLVERS['<id>'].layout[card id] is used (courses/10060-physics/solver-layout.js). The format:
//            { groups: [group, ...], short: { equation number: 'text' }, eqs: 'top' or 'groups' }
//          A group is { title, note, items: ['m', 'v'] }, boxes under a heading, or a table with one row for each
//          object (or before / after) and one column for each kind of value:
//            { title: 'Bodies', cols: ['Mass', 'Speed'], rows: [['Body 1', 'm1', 'v1'], ['Body 2', 'm2', 'v2']] }
//          '-' leaves a cell empty and '=text' writes text in it. optional: true dims a row while its first value is
//          0. check: { title, unit, f([row's values], all values, g) } adds a last column worked out for each row
//          (a number in SI units, or text), to see which object has a wrong number.
//          short: text shown instead of a long equation (numbered from 0 in eq). eqs: 'groups' puts each equation
//          under the last group it uses a value of; that is the default when there is no table.
//
// Uncertainties: with the ± switch of the Solver on (class unc-on on the page), every variable also gets a σ box.
// Fill in σ for the values you know, and each calculated value gets its uncertainty by linear propagation for
// independent inputs, σ_f = √Σ(∂f/∂x·σ_x)², with the partial derivatives found numerically by solving again with
// each input nudged a little up and down (along the same chain of equations, so the same root is followed).
const FORMULAS = {};

const FormulaCards = (() => {
  // Units: the SI unit first, then [name, how many SI units one of it is]. 'K' also has °C (with an offset).
  const UNITS = {
    m: [['m', 1], ['km', 1e3], ['cm', 1e-2], ['mm', 1e-3], ['µm', 1e-6], ['nm', 1e-9]],
    s: [['s', 1], ['ms', 1e-3], ['µs', 1e-6], ['min', 60], ['h', 3600], ['day', 86400], ['year', 3.15576e7]],
    'm/s': [['m/s', 1], ['km/h', 1 / 3.6], ['cm/s', 1e-2], ['km/s', 1e3]],
    'm/s²': [['m/s²', 1], ['cm/s²', 1e-2], ['g', 'g']],
    kg: [['kg', 1], ['g', 1e-3], ['mg', 1e-6], ['tonne', 1e3], ['u', 1.66053906660e-27]],
    N: [['N', 1], ['kN', 1e3], ['mN', 1e-3], ['µN', 1e-6]],
    J: [['J', 1], ['kJ', 1e3], ['MJ', 1e6], ['kWh', 3.6e6], ['eV', 1.602176634e-19], ['MeV', 1.602176634e-13], ['cal', 4.184]],
    W: [['W', 1], ['kW', 1e3], ['MW', 1e6], ['mW', 1e-3], ['hp', 745.7]],
    Pa: [['Pa', 1], ['kPa', 1e3], ['MPa', 1e6], ['GPa', 1e9], ['bar', 1e5], ['atm', 101325]],
    'm³': [['m³', 1], ['L', 1e-3], ['mL', 1e-6], ['cm³', 1e-6]],
    'm²': [['m²', 1], ['cm²', 1e-4], ['mm²', 1e-6], ['km²', 1e6]],
    K: [['K', 1], ['°C', 'C']],
    deg: [['°', 1], ['rad', 180 / Math.PI]],
    rad: [['rad', 1], ['rev', 2 * Math.PI], ['°', Math.PI / 180]],
    'rad/s': [['rad/s', 1], ['rpm', 2 * Math.PI / 60], ['rev/s', 2 * Math.PI], ['°/s', Math.PI / 180]],
    'rad/s²': [['rad/s²', 1], ['rev/s²', 2 * Math.PI]],
    Hz: [['Hz', 1], ['kHz', 1e3], ['rpm', 1 / 60]],
    C: [['C', 1], ['mC', 1e-3], ['µC', 1e-6], ['nC', 1e-9], ['pC', 1e-12], ['e', 1.602176634e-19]],
    V: [['V', 1], ['kV', 1e3], ['mV', 1e-3], ['MV', 1e6]],
    A: [['A', 1], ['mA', 1e-3], ['µA', 1e-6], ['kA', 1e3]],
    'Ω': [['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6], ['mΩ', 1e-3]],
    T: [['T', 1], ['mT', 1e-3], ['µT', 1e-6], ['nT', 1e-9], ['gauss', 1e-4]],
    'N/C': [['N/C', 1], ['kN/C', 1e3], ['MN/C', 1e6]],
    'C/m²': [['C/m²', 1], ['µC/m²', 1e-6], ['nC/m²', 1e-9]],
    'kg/m³': [['kg/m³', 1], ['g/cm³', 1e3]],
    'kg·m²': [['kg·m²', 1], ['g·cm²', 1e-7]],
    'N·m': [['N·m', 1]],
    'kg·m/s': [['kg·m/s', 1]],
    mol: [['mol', 1], ['mmol', 1e-3]],
    'kg/mol': [['kg/mol', 1], ['g/mol', 1e-3]],
    'J/K': [['J/K', 1], ['kJ/K', 1e3]],
    '%': [['%', 1]],
    'J/kg': [['J/kg', 1], ['kJ/kg', 1e3], ['MJ/kg', 1e6]],
    'kg/s': [['kg/s', 1], ['g/s', 1e-3], ['kg/h', 1 / 3600]],
    'Wb': [['Wb', 1], ['mWb', 1e-3], ['µWb', 1e-6]],
    'J/m³': [['J/m³', 1], ['kJ/m³', 1e3], ['MJ/m³', 1e6]],
  };
  const RESERVED = new Set('g g0 G c R kB NA e me mp mn u eps0 mu0 kC sigma atm ME RE MS AU MM RM cw cice Lf Lv rhow rhoair pi PI E ans sin cos tan asin acos atan atan2 sind cosd tand asind acosd atand sqrt cbrt abs exp ln log log10 pow min max floor ceil round erf ellipK'.split(' '));

  // Error function and the complete elliptic integral K(k) (for the exact pendulum period).
  const erf = x => { const t = 1 / (1 + 0.3275911 * Math.abs(x)); const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; };
  const ellipK = k => { let a = 1, b = Math.sqrt(1 - k * k); for (let i = 0; i < 30; i++) [a, b] = [(a + b) / 2, Math.sqrt(a * b)]; return Math.PI / (2 * a); };

  function parseVar(name, spec, own) {
    const [sym, label, unitRaw = ''] = spec.split('|');
    const neg = /(^|\s)±/.test(unitRaw), max = /(^|\s)max$/.test(unitRaw);
    const unit = unitRaw.replace(/(^|\s)max$/, '').replace(/(^|\s)±/g, '').trim();
    return { name, sym, label, unit, units: own?.[unit] || UNITS[unit] || null, neg, max };
  }

  // Compile a card: its variables, and each equation as a function of all variables returning [lhs, rhs].
  function compile(card, scopeFn) {
    const vars = Object.entries(card.v).map(([n, s]) => ({ ...parseVar(n, s, card.units), lim: card.lim?.[n] }));
    const names = vars.map(v => v.name);
    const clash = names.filter(n => RESERVED.has(n));
    if (clash.length) console.warn(`Formula card ${card.id}: variable names ${clash.join(', ')} clash with constants`);
    const ck = Object.keys({ ...scopeFn(), erf, ellipK }).filter(k => !names.includes(k));
    let cv = [];
    const refresh = () => { const s = { ...scopeFn(), erf, ellipK }; cv = ck.map(k => s[k]); };
    refresh();
    const eqs = card.eq.map(text => {
      const [l, r] = text.split('=').map(s => s.trim().replace(/\^/g, '**'));
      if (r === undefined) throw new Error(`Formula card ${card.id}: "${text}" has no =`);
      const fn = new Function(...ck, ...names, `return [(${l}), (${r})];`);
      const used = names.filter(n => new RegExp(`(^|[^\\w.])${n}(?![\\w])`).test(text));
      return { text, used, f: vals => fn(...cv, ...names.map(n => vals[n])) };
    });
    for (const [i, text] of Object.entries(card.layout?.short || {})) if (eqs[i]) eqs[i].short = text;
    return { card, vars, eqs, refresh };
  }

  const resid = (eq, vals) => { try { const [a, b] = eq.f(vals); const d = a - b, s = Math.max(Math.abs(a), Math.abs(b)); return { d, s, ok: Number.isFinite(d) }; } catch { return { ok: false }; } };
  const holds = (eq, vals, tol = 1e-6) => { const r = resid(eq, vals); return r.ok && Math.abs(r.d) <= tol * r.s + 1e-300; };

  // How big the equation is: the most it changes when one of its values is set to 0. Needed when a side
  // is exactly 0 (v^2 with v = 0), where round-off in the other side is not a contradiction.
  const size = (eq, vals) => { const { d } = resid(eq, vals); return Math.max(0, ...eq.used.map(n => { const r = resid(eq, { ...vals, [n]: 0 }); return r.ok ? Math.abs(r.d - d) : 0; })); };
  const clashes = (eq, vals) => { const r = resid(eq, vals); return !holds(eq, vals, 2e-3) && !(r.ok && Math.abs(r.d) <= 1e-9 * size(eq, vals)); };

  // All roots of one equation in one unknown x: scan for sign changes (log-spaced for magnitudes,
  // linear for angles in degrees), then bisect, and keep the roots where the equation really holds.
  function roots(eq, vals, v) {
    const f = x => { const r = resid(eq, { ...vals, [v.name]: x }); return r.ok ? r.d : NaN; };
    const pts = [];
    const [lo, hi] = v.lim || (v.unit === 'deg' ? (v.neg ? [-180, 180] : [0, 180]) : [-Infinity, Infinity]);
    if (v.unit === 'deg') { for (let x = lo; x <= hi + 1e-9; x += 0.25) pts.push(x); }
    else {
      const mags = []; for (let k = -40; k <= 40; k += 0.08) mags.push(10 ** k);
      if (v.neg) pts.push(...mags.slice().reverse().map(x => -x));
      pts.push(0, ...mags);
    }
    const found = [];
    // A root is real if the equation holds there, or if f is tiny next to its values at the ends of the
    // scan step (so a side that is 0 still works); a sign change at a pole fails both tests.
    const add = (x, f0) => { const t = { ...vals, [v.name]: x }; if ((holds(eq, t) || Math.abs(f(x)) <= 1e-9 * f0) && !found.some(y => Math.abs(y - x) <= 1e-7 * Math.max(Math.abs(x), Math.abs(y), 1e-300))) found.push(x); };
    let px = pts[0], pf = f(px);
    if (pf === 0) add(px, 1);
    for (let i = 1; i < pts.length; i++) {
      const x = pts[i], fx = f(x);
      if (fx === 0) add(x, 1);
      else if (Number.isFinite(pf) && Number.isFinite(fx) && Math.sign(pf) !== Math.sign(fx) && pf !== 0) {
        let a = px, b = x, fa = pf;
        for (let k = 0; k < 200; k++) { const m = (a + b) / 2, fm = f(m); if (!Number.isFinite(fm)) break; if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; if (a === m && b === m) break; }
        add((a + b) / 2, Math.max(Math.abs(pf), Math.abs(fx)));
      }
      px = x; pf = fx;
    }
    return found.filter(x => x >= lo - 1e-9 && x <= hi + 1e-9);
  }

  // Solve: repeat until stuck: take an equation with exactly one unknown, find its roots and pick one
  // (positive first; the one that also fits the other equations; the smallest, or the largest for 'max').
  function solve(C, given) {
    const vals = { ...given }, how = {}, others = {}, chain = [];
    let progress = true;
    while (progress) {
      progress = false;
      for (const eq of C.eqs) {
        const unknown = eq.used.filter(n => !(n in vals));
        if (unknown.length !== 1) continue;
        const v = C.vars.find(x => x.name === unknown[0]);
        let rs = roots(eq, vals, v);
        if (!rs.length) continue;
        const fits = x => C.eqs.filter(e => e !== eq && e.used.every(n => n in vals || n === v.name) && e.used.includes(v.name)).every(e => holds(e, { ...vals, [v.name]: x }));
        const good = rs.filter(fits); if (good.length) rs = good;
        const pos = rs.filter(x => x > 0), zero = rs.filter(x => x === 0), neg = rs.filter(x => x < 0);
        const order = (v.max ? pos.sort((a, b) => b - a) : pos.sort((a, b) => a - b)).concat(zero, v.max ? neg.sort((a, b) => a - b) : neg.sort((a, b) => b - a));
        vals[v.name] = order[0];
        how[v.name] = eq.text;
        chain.push(v.name);
        if (order.length > 1) others[v.name] = order.slice(1, 4);
        progress = true;
      }
    }
    // Over-determined: a check with a loose tolerance, since typed values are rounded.
    const bad = C.eqs.filter(eq => eq.used.every(n => n in vals) && clashes(eq, vals));
    return { vals, how, others, bad, chain };
  }

  // The root of one equation in one unknown closest to x0 (secant steps from x0), or NaN.
  function near(eq, vals, n, x0) {
    const f = x => { const r = resid(eq, { ...vals, [n]: x }); return r.ok ? r.d : NaN; };
    let a = x0, fa = f(a), b = x0 + (Math.abs(x0) * 1e-7 || 1e-12), fb = f(b);
    for (let i = 0; i < 80 && Number.isFinite(fa) && Number.isFinite(fb); i++) {
      if (fb === 0 || fb === fa) break;
      const c = b - fb * (b - a) / (fb - fa);
      a = b; fa = fb; b = c; fb = f(b);
      if (Math.abs(b - a) <= 1e-14 * Math.abs(b) + 1e-300) break;
    }
    return Number.isFinite(b) && holds(eq, { ...vals, [n]: b }, 1e-9) ? b : NaN;
  }
  // Solves again with changed givens, along the chain of equations the first solve used, starting each
  // unknown at its first value. Returns the values, or null if a step has no root near the old one.
  function resolve(C, given, r) {
    const vals = { ...given };
    for (const n of r.chain) {
      const eq = C.eqs.find(e => e.text === r.how[n]);
      const x = near(eq, vals, n, r.vals[n]);
      if (!Number.isFinite(x)) return null;
      vals[n] = x;
    }
    return vals;
  }
  // Linear propagation of independent uncertainties. sig: { name: σ } for given values (SI units).
  // Returns { unc: { name: σ } for the calculated values, failed: [names of inputs that could not be nudged] }.
  function propagate(C, given, r, sig) {
    const unc = {}, failed = [];
    for (const n of r.chain) unc[n] = 0;
    for (const [n, s] of Object.entries(sig)) {
      if (!(s > 0) || !(n in given)) continue;
      const h = Math.max(s * 1e-4, Math.abs(given[n]) * 1e-9, 1e-300);
      const up = resolve(C, { ...given, [n]: given[n] + h }, r), dn = resolve(C, { ...given, [n]: given[n] - h }, r);
      if (!up || !dn) { failed.push(n); continue; }
      for (const m of r.chain) { const d = (up[m] - dn[m]) / (2 * h) * s; if (Number.isFinite(d)) unc[m] += d * d; }
    }
    for (const m of r.chain) unc[m] = Math.sqrt(unc[m]);
    return { unc, failed };
  }
  // The course's rounding rule: the uncertainty to 1 significant digit, or 2 if its first digit is 1, 2 or 3,
  // and the value to the same decimal place. Returns the text 'x ± σ'.
  function roundUnc(x, s) {
    if (!Number.isFinite(x) || !(s > 0)) return fmt(x);
    let ex = Math.floor(Math.log10(s));
    const first = Math.floor(s / 10 ** ex + 1e-9);
    let dec = (first <= 3 ? 1 : 0) - ex;
    // Rounding σ up can give a new leading digit (0.96 → 1.0): round again with that.
    const sr = Math.round(s * 10 ** dec) / 10 ** dec;
    if (Math.floor(Math.log10(sr)) > ex) { ex++; dec = (Math.floor(sr / 10 ** ex + 1e-9) <= 3 ? 1 : 0) - ex; }
    const r = y => {
      if (dec >= 0) return (Math.round(y * 10 ** dec) / 10 ** dec).toFixed(dec);
      const q = 10 ** -dec; return String(Math.round(y / q) * q);
    };
    const big = Math.abs(x) >= 1e6 || (Math.abs(x) < 1e-3 && s < 1e-3);
    if (big) {
      const p = Math.floor(Math.log10(Math.max(Math.abs(x), s))), k = 10 ** p, d = Math.max(0, dec + p);
      return `(${(Math.round(x / k * 10 ** d) / 10 ** d).toFixed(d)} ± ${(Math.round(s / k * 10 ** d) / 10 ** d).toFixed(d)})·10^${p}`;
    }
    return `${r(x)} ± ${r(s)}`;
  }

  // ---- Showing numbers and equations ----
  const fmt = (x, sig = 5) => {
    if (!Number.isFinite(x)) return '';
    if (x === 0) return '0';
    const a = Math.abs(x);
    if (a >= 1e6 || a < 1e-3) return x.toExponential(sig - 1).replace(/\.?0+e/, 'e').replace('e+', 'e');
    return String(Number(x.toPrecision(sig)));
  };
  const toSI = (v, x, u, g) => {
    if (!v.units) return x;
    const f = (v.units.find(([n]) => n === u) || v.units[0])[1];
    return f === 'C' ? x + 273.15 : f === 'g' ? x * g : x * f;
  };
  const fromSI = (v, x, u, g) => {
    if (!v.units) return x;
    const f = (v.units.find(([n]) => n === u) || v.units[0])[1];
    return f === 'C' ? x - 273.15 : f === 'g' ? x / g : x / f;
  };
  const SUP = { '2': '²', '3': '³', '4': '⁴', '-1': '⁻¹', '-2': '⁻²', '1.5': '^1.5', '0.5': '^½' };
  function pretty(text, C, esc) {
    const sym = Object.fromEntries(C.vars.map(v => [v.name, v.sym]));
    let s = text.replace(/\b(sind|cosd|tand|asind|acosd|atand)\(/g, (_, f) => f.slice(0, -1) + '(')
      .replace(/\bsqrt\(/g, '√(').replace(/\bpi\b/g, 'π').replace(/\beps0\b/g, 'ε₀').replace(/\bmu0\b/g, 'μ₀')
      .replace(/\bkB\b/g, 'k_B').replace(/\bNA\b/g, 'N_A').replace(/\bsigma\b/g, 'σ_SB').replace(/\bkC\b/g, 'k')
      .replace(/\^(?:\((-?[\d.]+)\)|(-?[\d.]+))/g, (m, a, b) => SUP[a ?? b] || '^' + (a ?? b)).replace(/\*/g, '·');
    s = s.replace(/\b[A-Za-z_]\w*\b/g, w => sym[w] !== undefined ? sym[w] : w);
    return esc(s);
  }

  // ---- Choices instead of numbers (card.pick) ----
  // Which item of a list has the value x: its index, or -1. The tolerance is for values rounded to 6 digits.
  const pickIndex = (list, x, tol = 1e-5) => list.items.findIndex(([y]) => Math.abs(x - y) <= tol * Math.abs(y));
  const pickName = (list, x, tol) => list?.items[pickIndex(list, x, tol)]?.[1] || '';
  // The menu's entries. Its value is an item's index, 'x' for "other", or '' for "not given" (only if blank is set).
  const pickOptions = (list, esc, blank) => (blank ? `<option value="">${esc(blank)}</option>` : '')
    + list.items.map(([, text], i) => `<option value="${i}">${esc(text)}</option>`).join('')
    + (list.other ? `<option value="x">${esc(list.other)}</option>` : '');

  // The same menu for a number input of a course's own calculators (SOLVERS[...].picks). The input stays, hidden while
  // an item is chosen, and still holds the number, so the calculator reads it as before. Whatever sets the input
  // (an example button, a past exam) moves the menu along. when: [select, value] uses the menu only while that select
  // has that value. changed() is called after a choice.
  function pickInput(inp, list, esc, { when, changed } = {}) {
    const field = inp.closest('.field'), box = inp.closest('.unc-wrap') || inp;
    const sel = document.createElement('select');
    sel.className = 'pick';
    sel.innerHTML = pickOptions(list, esc);
    sel.setAttribute('aria-label', field?.querySelector('label')?.textContent.trim() || inp.id);
    box.before(sel);
    const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
    const show = () => {
      const on = !when || when[0].value === when[1];
      sel.hidden = !on;
      box.hidden = on && sel.value !== 'x';
    };
    const sync = () => {
      const s = native.get.call(inp).trim(), k = s === '' ? -1 : pickIndex(list, Number(s));
      sel.value = k < 0 ? 'x' : String(k);
      show();
    };
    Object.defineProperty(inp, 'value', { configurable: true, get() { return native.get.call(this); }, set(v) { native.set.call(this, v); sync(); } });
    sel.addEventListener('change', () => {
      if (sel.value !== 'x') {
        native.set.call(inp, String(list.items[sel.value][0]));
        const s = box !== inp && box.querySelector('.unc-in'); if (s) s.value = '';   // a choice has no uncertainty
      }
      show();
      if (sel.value === 'x') { inp.focus(); inp.select(); }
      changed?.();
    });
    when?.[0].addEventListener('change', sync);
    sync();
  }

  // An equation as shown on the page: its short text (layout.short) if it has one.
  const show = (eq, C, esc) => eq.short ? esc(eq.short) : pretty(eq.text, C, esc);

  // ---- Groups of boxes (card.layout; the format is at the top) ----
  // Moves the boxes of a card into its groups. find(name) gives the .field of a name (a variable of a formula card, or
  // the id of an input in the course's own cards). eqs: a formula card's equations, in the order of its .f-eqs.
  // Returns the table rows, for the check column and the dimmed rows: [{ group, names, el, out }].
  const cells = g => g.rows ? g.rows.flatMap(r => r.slice(1)) : g.items;
  const isBox = n => n !== '-' && !n.startsWith('=');
  function arrange(cardEl, layout, find, esc, eqs) {
    const rows = [], secs = [];
    for (const g of layout.groups) {
      const fields = new Map(cells(g).filter(isBox).map(n => [n, find(n)]));
      const first = [...fields.values()].find(Boolean); if (!first) continue;
      const sec = document.createElement('section');
      sec.className = 'fg';
      sec.innerHTML = `<h3 class="fg-h">${esc(g.title)}</h3>${g.note ? `<p class="fg-note">${esc(g.note)}</p>` : ''}`;
      first.closest('.form-grid').before(sec);
      if (g.rows) {
        const n = g.cols.length + (g.check ? 1 : 0), t = document.createElement('div');
        t.className = `fg-table fg-c${Math.min(n, 5)}`;
        t.style.setProperty('--cols', n);
        t.innerHTML = `<div class="fg-head" aria-hidden="true"><span></span>${[...g.cols, ...(g.check ? [g.check.title] : [])].map(x => `<span>${esc(x)}</span>`).join('')}</div>`;
        for (const [name, ...ns] of g.rows) {
          const r = document.createElement('div');
          r.className = 'fg-row'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', name);
          r.innerHTML = `<span class="fg-name">${esc(name)}</span>`;
          for (const x of ns) {
            if (isBox(x)) { if (fields.get(x)) r.append(fields.get(x)); }
            else r.insertAdjacentHTML('beforeend', `<span class="fg-text">${x === '-' ? '' : esc(x.slice(1))}</span>`);
          }
          if (g.check) r.insertAdjacentHTML('beforeend', `<div class="fg-check"><span>${esc(g.check.title)}</span><output></output></div>`);
          t.append(r);
          rows.push({ group: g, names: ns, el: r, out: r.querySelector('output') });
        }
        sec.append(t);
        if (n > 2) cardEl.classList.add('fg-wide');
      } else {
        const grid = document.createElement('div');
        grid.className = 'form-grid';
        grid.append(...[...fields.values()].filter(Boolean));
        sec.append(grid);
      }
      secs.push({ sec, names: [...fields.keys()] });
    }
    for (const grid of cardEl.querySelectorAll('.form-grid')) if (!grid.children.length) grid.remove();
    const box = eqs && cardEl.querySelector('.f-eqs');
    if (box) {
      const codes = [...box.children], seen = new Set();
      const split = (layout.eqs || (layout.groups.some(g => g.rows) ? 'top' : 'groups')) === 'groups';
      eqs.forEach((e, i) => {
        if (seen.has(codes[i].textContent)) { codes[i].remove(); return; }   // two equations with the same short text
        seen.add(codes[i].textContent);
        const to = split && secs.findLast(s => e.used.some(n => s.names.includes(n)));
        if (!to) return;
        let list = to.sec.querySelector('.f-eqs');
        if (!list) { list = document.createElement('div'); list.className = 'f-eqs'; to.sec.querySelector('.form-grid, .fg-table').before(list); }
        list.append(codes[i]);
      });
      if (!box.children.length) box.remove();
    }
    return rows;
  }
  // After a calculation: the check column, and the rows that are not used.
  function updateRows(rows, vals, g) {
    for (const { group, names, el, out } of rows) {
      const own = names.map(n => isBox(n) ? vals[n] : undefined);
      if (group.optional) el.classList.toggle('off', own[0] === 0);
      if (!out) continue;
      const ready = names.every((n, i) => !isBox(n) || own[i] !== undefined);
      const x = ready && !(group.optional && own[0] === 0) ? group.check.f(own, vals, g) : '';
      out.textContent = typeof x === 'number' ? (Number.isFinite(x) ? `${fmt(x, 4)} ${group.check.unit || ''}`.trim() : '') : x || '';
    }
  }

  // ---- A card in the page ----
  function html(card, C, esc, opts) {
    const fields = C.vars.map(v => {
      const u = v.units ? `<select data-u="${esc(v.name)}" aria-label="Unit of ${esc(v.label)}">${v.units.map(([n]) => `<option>${esc(n)}</option>`).join('')}</select>` : '';
      const id = `fc-${esc(card.id)}-${esc(v.name)}`, list = card.pick?.[v.name];
      const pick = list ? `<select class="pick" id="${id}-pick" data-pick="${esc(v.name)}">${pickOptions(list, esc, 'Not given: calculate it')}</select>\n` : '';
      return `<div class="field"><label for="${id}${list ? '-pick' : ''}"><b class="sym">${esc(v.sym)}</b> <span class="lb">${esc(v.label)}</span>${!v.units && v.unit ? `<span class="unit">${esc(v.unit)}</span>` : ''}</label>
${pick}<div class="input-unit-row"><input id="${id}"${list ? ` aria-label="${esc(v.label)}, number"` : ''} data-v="${esc(v.name)}" type="text" inputmode="decimal" autocomplete="off" placeholder="?"><input class="unc-in" data-s="${esc(v.name)}" type="text" inputmode="decimal" autocomplete="off" placeholder="± uncertainty" aria-label="Uncertainty of ${esc(v.label)}" title="Uncertainty (±) of ${esc(v.label)}, in the same unit">${u}</div></div>`;
    }).join('');
    return `<div class="card fcard" id="fc-${esc(card.id)}" data-fc="${esc(card.id)}"${card.cmp ? ` data-cmp="${esc(card.cmp.join(' '))}"` : ''}>
<div class="card-head"><h2 class="card-title">${esc(card.title)}</h2><span class="card-sub">${esc(card.note || 'Fill in what you know; the blanks are calculated.')}</span><div class="card-refs fc-refs"></div></div>
<div class="f-eqs">${C.eqs.map(e => `<code>${show(e, C, esc)}</code>`).join('')}</div>
<div class="form-grid">${fields}</div>
<div class="btn-row"><button class="btn btn-sm" type="button" data-act="clear">Clear</button>${card.ex ? '<button class="btn btn-sm" type="button" data-act="ex">Example</button>' : ''}</div>
<div class="out-box fc-out" aria-live="polite"></div><div class="fc-py"></div></div>`;
  }

  // Wire up one card in the page. getG() gives the g chosen in the sidebar.
  function attach(el, C, esc, getG) {
    const rows = C.card.layout ? arrange(el, C.card.layout, n => el.querySelector(`input[data-v="${n}"]`)?.closest('.field'), esc, C.eqs) : [];
    // In the order of the variables, wherever the boxes were moved to.
    const inputs = C.vars.map(v => el.querySelector(`input[data-v="${v.name}"]`));
    const eqOf = n => { const text = r_.how[n]; return show(C.eqs.find(e => e.text === text), C, esc); };
    let r_ = null;   // the last solution
    const sigIn = n => el.querySelector(`input[data-s="${n}"]`);
    const uncOn = () => !!el.closest('.unc-on');
    const unitOf = n => el.querySelector(`select[data-u="${n}"]`)?.value;
    const V = n => C.vars.find(v => v.name === n);
    const parse = s => { s = s.trim().replace(',', '.').replace(/·10\^/g, 'e').replace(/×10\^/g, 'e'); if (!s) return NaN; const x = Number(s); if (Number.isFinite(x)) return x; try { return evalMath(s); } catch { return NaN; } };
    const x0 = n => parse(inputs.find(i => i.dataset.v === n).value);
    const setValues = (vals = {}) => { for (const [n, x] of Object.entries(vals)) { const i = inputs.find(i => i.dataset.v === n); if (i) i.value = fmt(fromSI(V(n), x, unitOf(n), getG()), 6); } };
    // Menus (card.pick): the chosen item's exact value counts, and its number box is hidden.
    const picks = new Map([...el.querySelectorAll('select[data-pick]')].map(s => [s.dataset.pick, s]));
    const picked = n => { const s = picks.get(n); return s && s.value !== '' && s.value !== 'x' ? C.card.pick[n].items[s.value][0] : undefined; };
    const showPick = n => {
      const i = inputs.find(i => i.dataset.v === n);
      i.closest('.input-unit-row').hidden = picked(n) !== undefined;
      i.readOnly = !C.card.pick[n].other;
    };
    // Moves the menu to the number in the box (after an example, Clear, or a change from outside).
    const syncPick = n => {
      const s = picks.get(n); if (!s) return;
      const i = inputs.find(i => i.dataset.v === n), x = parse(i.value), list = C.card.pick[n];
      const k = Number.isFinite(x) ? pickIndex(list, toSI(V(n), x, unitOf(n), getG())) : -1;
      s.value = !i.value.trim() ? '' : k >= 0 ? String(k) : list.other ? 'x' : '';
      showPick(n);
    };
    const syncPicks = () => picks.forEach((_, n) => syncPick(n));
    setValues(C.card.def);
    syncPicks();
    const out = el.querySelector('.fc-out');
    function run() {
      C.refresh();
      const given = {};
      for (const i of inputs) {
        if ('auto' in i.dataset) continue;
        const p = picked(i.dataset.v);
        if (p !== undefined) { given[i.dataset.v] = p; continue; }
        const x = parse(i.value);
        if (Number.isFinite(x)) given[i.dataset.v] = toSI(V(i.dataset.v), x, unitOf(i.dataset.v), getG());
      }
      for (const i of inputs) if ('auto' in i.dataset) { i.value = ''; delete i.dataset.auto; i.classList.remove('calc'); }
      // σ of the given values, in SI units (a σ box next to a calculated value is filled in by us, so it is skipped)
      const sig = {};
      for (const i of C.vars.map(v => sigIn(v.name))) {
        const n = i.dataset.s;
        if ('auto' in i.dataset) { i.value = ''; delete i.dataset.auto; i.classList.remove('calc'); continue; }
        if (!uncOn() || !(n in given) || picked(n) !== undefined) continue;
        const s = Math.abs(parse(i.value));
        if (s > 0) { const u = unitOf(n), g = getG(); sig[n] = Math.abs(toSI(V(n), x0(n) + s, u, g) - toSI(V(n), x0(n), u, g)); }
      }
      if (!Object.keys(given).length) { out.innerHTML = ''; updateRows(rows, given, getG()); return; }
      const r = r_ = solve(C, given);
      updateRows(rows, r.vals, getG());
      const P = Object.keys(sig).length ? propagate(C, given, r, sig) : null;
      const lines = [];
      for (const i of inputs) {
        const n = i.dataset.v;
        if (n in given || !(n in r.vals)) continue;
        const v = V(n), u = unitOf(n) || v.unit;
        i.value = fmt(fromSI(v, r.vals[n], unitOf(n), getG()), 6); i.dataset.auto = ''; i.classList.add('calc');
        const alt = r.others[n] ? ` <span class="alt">(other solution${r.others[n].length > 1 ? 's' : ''}: ${r.others[n].map(x => fmt(fromSI(v, x, unitOf(n), getG()))).join(', ')})</span>` : '';
        // A calculated value close to an item (the given values are rounded): say which one.
        const name = pickName(C.card.pick?.[n], r.vals[n], 5e-3), is = name ? ` <span class="alt">≈ ${esc(name)}</span>` : '';
        const s = P?.unc[n];
        if (s > 0) {
          // σ in the unit shown (also right for °C, where only the offset differs)
          const xs = fromSI(v, r.vals[n], unitOf(n), getG()), su = Math.abs(fromSI(v, r.vals[n] + s, unitOf(n), getG()) - xs);
          const si = sigIn(n); if (si) { si.value = '± ' + fmt(su, 3); si.dataset.auto = ''; si.classList.add('calc'); }
          lines.push(`<div class="fc-line"><b>${esc(v.sym)} = ${esc(roundUnc(xs, su))} ${esc(u)}</b>${is}${alt}<small>unrounded ${fmt(xs)} ± ${fmt(su, 3)}, from ${eqOf(n)}</small></div>`);
        } else
        lines.push(`<div class="fc-line"><b>${esc(v.sym)} = ${fmt(fromSI(v, r.vals[n], unitOf(n), getG()))} ${esc(u)}</b>${is}${alt}<small>from ${eqOf(n)}</small></div>`);
      }
      const missing = C.vars.filter(v => !(v.name in r.vals));
      let h = lines.join('');
      if (missing.length && missing.length < C.vars.length) h += `<p class="fc-need">${lines.length ? 'To find the rest, fill' : 'Fill'} in more values (not found yet: ${missing.map(v => esc(v.sym)).join(', ')}).</p>`;
      if (P) h += `<p class="fc-unc">± from ${Object.keys(sig).map(n => esc(V(n).sym)).join(', ')}: independent uncertainties, σ = √Σ(∂f/∂x·σₓ)², rounded with the 1-2-3 rule.${P.failed.length ? ` Could not propagate ${P.failed.map(n => esc(V(n).sym)).join(', ')} (no nearby solution when nudged).` : ''}</p>`;
      if (r.bad.length) h += `<p class="fc-bad">These don't agree with the values you gave: ${[...new Set(r.bad.map(e => show(e, C, esc)))].join('; ')}. Clear one of the values.</p>`;
      if (C.card.post) { try { const p = C.card.post(r.vals, fmt); if (p) h += `<p class="fc-post">${esc(p)}</p>`; } catch {} }
      out.innerHTML = h;
      out.className = 'out-box fc-out' + (r.bad.length ? ' warn' : lines.length ? ' ok' : '');
    }
    el.addEventListener('input', e => { const i = e.target.closest('input[data-v], input[data-s]'); if (!i) return;
      delete i.dataset.auto; i.classList.remove('calc');
      const n = i.dataset.v, s = picks.get(n);
      // Typing in a menu's number box means "other"; a change while the box is hidden comes from outside.
      if (s) { if (picked(n) !== undefined) syncPick(n); else if (i.value.trim() && C.card.pick[n].other) s.value = 'x'; }
      run();
    });
    el.addEventListener('change', e => {
      const s = e.target.closest('select[data-pick]');
      if (s) {
        const n = s.dataset.pick, i = inputs.find(i => i.dataset.v === n), x = picked(n), si = sigIn(n);
        for (const b of [i, si]) if (b) { b.value = ''; delete b.dataset.auto; b.classList.remove('calc'); }
        if (x !== undefined) setValues({ [n]: x });
        showPick(n);
        run();
        if (s.value === 'x') i.focus();
      } else if (e.target.closest('select[data-u]')) run();
    });
    el.addEventListener('click', e => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      for (const i of el.querySelectorAll('input[data-v], input[data-s]')) { i.value = ''; delete i.dataset.auto; i.classList.remove('calc'); }
      // Clear goes back to the starting values; Example fills in the example on top of them.
      setValues(C.card.def);
      if (b.dataset.act === 'ex') setValues(C.card.ex);
      syncPicks();
      run();
    });
    run();
    return run;
  }

  return { UNITS, compile, solve, propagate, roundUnc, html, attach, arrange, pretty, show, fmt, pickInput, pickName };
})();
