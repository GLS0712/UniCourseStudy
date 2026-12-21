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
//   lim    optional { name: [lowest, highest] } for the solutions to keep (angles in degrees go 0..180,
//          or −180..180 with ±, unless lim says otherwise)
//   def    optional starting values, { name: value } (in the variable's SI unit)
//   ex     optional example, { name: value }, filled in by the Example button
//   post   optional function(values) returning extra text under the result (e.g. a verdict)
//   cmp    compendium sections that explain it, ['force-incline', ...]
//   py     the Python functions it covers, ['forces.py:incline_pull_force', ...]
//   note   optional one-line hint under the title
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

  function parseVar(name, spec) {
    const [sym, label, unitRaw = ''] = spec.split('|');
    const neg = /(^|\s)±/.test(unitRaw), max = /(^|\s)max$/.test(unitRaw);
    const unit = unitRaw.replace(/(^|\s)max$/, '').replace(/(^|\s)±/g, '').trim();
    return { name, sym, label, unit, units: UNITS[unit] || null, neg, max };
  }

  // Compile a card: its variables, and each equation as a function of all variables returning [lhs, rhs].
  function compile(card, scopeFn) {
    const vars = Object.entries(card.v).map(([n, s]) => ({ ...parseVar(n, s), lim: card.lim?.[n] }));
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
    return { card, vars, eqs, refresh };
  }

  const resid = (eq, vals) => { try { const [a, b] = eq.f(vals); const d = a - b, s = Math.max(Math.abs(a), Math.abs(b)); return { d, s, ok: Number.isFinite(d) }; } catch { return { ok: false }; } };
  const holds = (eq, vals, tol = 1e-6) => { const r = resid(eq, vals); return r.ok && Math.abs(r.d) <= tol * r.s + 1e-300; };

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
    const bad = C.eqs.filter(eq => eq.used.every(n => n in vals) && !holds(eq, vals, 2e-3));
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
      .replace(/\^\(?(-?[\d.]+)\)?/g, (m, p) => SUP[p] || '^' + p).replace(/\*/g, '·');
    s = s.replace(/\b[A-Za-z_]\w*\b/g, w => sym[w] !== undefined ? sym[w] : w);
    return esc(s);
  }

  // ---- A card in the page ----
  function html(card, C, esc, opts) {
    const fields = C.vars.map(v => {
      const u = v.units ? `<select data-u="${esc(v.name)}" aria-label="Unit of ${esc(v.label)}">${v.units.map(([n]) => `<option>${esc(n)}</option>`).join('')}</select>` : '';
      return `<div class="field"><label for="fc-${esc(card.id)}-${esc(v.name)}"><b class="sym">${esc(v.sym)}</b> ${esc(v.label)}${!v.units && v.unit ? `<span class="unit">${esc(v.unit)}</span>` : ''}</label>
<div class="input-unit-row"><input id="fc-${esc(card.id)}-${esc(v.name)}" data-v="${esc(v.name)}" type="text" inputmode="decimal" autocomplete="off" placeholder="?"><input class="unc-in" data-s="${esc(v.name)}" type="text" inputmode="decimal" autocomplete="off" placeholder="± uncertainty" aria-label="Uncertainty of ${esc(v.label)}" title="Uncertainty (±) of ${esc(v.label)}, in the same unit">${u}</div></div>`;
    }).join('');
    return `<div class="card fcard" id="fc-${esc(card.id)}" data-fc="${esc(card.id)}"${card.cmp ? ` data-cmp="${esc(card.cmp.join(' '))}"` : ''}>
<div class="card-head"><h2 class="card-title">${esc(card.title)}</h2><span class="card-sub">${esc(card.note || 'Fill in what you know; the blanks are calculated.')}</span><div class="card-refs fc-refs"></div></div>
<div class="f-eqs">${C.eqs.map(e => `<code>${pretty(e.text, C, esc)}</code>`).join('')}</div>
<div class="form-grid">${fields}</div>
<div class="btn-row"><button class="btn btn-sm" type="button" data-act="clear">Clear</button>${card.ex ? '<button class="btn btn-sm" type="button" data-act="ex">Example</button>' : ''}</div>
<div class="out-box fc-out" aria-live="polite"></div><div class="fc-py"></div></div>`;
  }

  // Wire up one card in the page. getG() gives the g chosen in the sidebar.
  function attach(el, C, esc, getG) {
    const inputs = [...el.querySelectorAll('input[data-v]')];
    const sigIn = n => el.querySelector(`input[data-s="${n}"]`);
    const uncOn = () => !!el.closest('.unc-on');
    const unitOf = n => el.querySelector(`select[data-u="${n}"]`)?.value;
    const V = n => C.vars.find(v => v.name === n);
    const parse = s => { s = s.trim().replace(',', '.').replace(/·10\^/g, 'e').replace(/×10\^/g, 'e'); if (!s) return NaN; const x = Number(s); if (Number.isFinite(x)) return x; try { return evalMath(s); } catch { return NaN; } };
    const x0 = n => parse(inputs.find(i => i.dataset.v === n).value);
    const setValues = (vals = {}) => { for (const [n, x] of Object.entries(vals)) { const i = inputs.find(i => i.dataset.v === n); if (i) i.value = fmt(fromSI(V(n), x, unitOf(n), getG()), 6); } };
    setValues(C.card.def);
    const out = el.querySelector('.fc-out');
    function run() {
      C.refresh();
      const given = {};
      for (const i of inputs) {
        if ('auto' in i.dataset) continue;
        const x = parse(i.value);
        if (Number.isFinite(x)) given[i.dataset.v] = toSI(V(i.dataset.v), x, unitOf(i.dataset.v), getG());
      }
      for (const i of inputs) if ('auto' in i.dataset) { i.value = ''; delete i.dataset.auto; i.classList.remove('calc'); }
      // σ of the given values, in SI units (a σ box next to a calculated value is filled in by us, so it is skipped)
      const sig = {};
      for (const i of el.querySelectorAll('input[data-s]')) {
        const n = i.dataset.s;
        if ('auto' in i.dataset) { i.value = ''; delete i.dataset.auto; i.classList.remove('calc'); continue; }
        if (!uncOn() || !(n in given)) continue;
        const s = Math.abs(parse(i.value));
        if (s > 0) { const u = unitOf(n), g = getG(); sig[n] = Math.abs(toSI(V(n), x0(n) + s, u, g) - toSI(V(n), x0(n), u, g)); }
      }
      if (!Object.keys(given).length) { out.innerHTML = ''; return; }
      const r = solve(C, given);
      const P = Object.keys(sig).length ? propagate(C, given, r, sig) : null;
      const lines = [];
      for (const i of inputs) {
        const n = i.dataset.v;
        if (n in given || !(n in r.vals)) continue;
        const v = V(n), u = unitOf(n) || v.unit;
        i.value = fmt(fromSI(v, r.vals[n], unitOf(n), getG()), 6); i.dataset.auto = ''; i.classList.add('calc');
        const alt = r.others[n] ? ` <span class="alt">(other solution${r.others[n].length > 1 ? 's' : ''}: ${r.others[n].map(x => fmt(fromSI(v, x, unitOf(n), getG()))).join(', ')})</span>` : '';
        const s = P?.unc[n];
        if (s > 0) {
          // σ in the unit shown (also right for °C, where only the offset differs)
          const xs = fromSI(v, r.vals[n], unitOf(n), getG()), su = Math.abs(fromSI(v, r.vals[n] + s, unitOf(n), getG()) - xs);
          const si = sigIn(n); if (si) { si.value = '± ' + fmt(su, 3); si.dataset.auto = ''; si.classList.add('calc'); }
          lines.push(`<div class="fc-line"><b>${esc(v.sym)} = ${esc(roundUnc(xs, su))} ${esc(u)}</b>${alt}<small>unrounded ${fmt(xs)} ± ${fmt(su, 3)}, from ${pretty(r.how[n], C, esc)}</small></div>`);
        } else
        lines.push(`<div class="fc-line"><b>${esc(v.sym)} = ${fmt(fromSI(v, r.vals[n], unitOf(n), getG()))} ${esc(u)}</b>${alt}<small>from ${pretty(r.how[n], C, esc)}</small></div>`);
      }
      const missing = C.vars.filter(v => !(v.name in r.vals));
      let h = lines.join('');
      if (missing.length && missing.length < C.vars.length) h += `<p class="fc-need">${lines.length ? 'To find the rest, fill' : 'Fill'} in more values (not found yet: ${missing.map(v => esc(v.sym)).join(', ')}).</p>`;
      if (P) h += `<p class="fc-unc">± from ${Object.keys(sig).map(n => esc(V(n).sym)).join(', ')}: independent uncertainties, σ = √Σ(∂f/∂x·σₓ)², rounded with the 1-2-3 rule.${P.failed.length ? ` Could not propagate ${P.failed.map(n => esc(V(n).sym)).join(', ')} (no nearby solution when nudged).` : ''}</p>`;
      if (r.bad.length) h += `<p class="fc-bad">These don't agree with the values you gave: ${r.bad.map(e => pretty(e.text, C, esc)).join('; ')}. Clear one of the values.</p>`;
      if (C.card.post) { try { const p = C.card.post(r.vals, fmt); if (p) h += `<p class="fc-post">${esc(p)}</p>`; } catch {} }
      out.innerHTML = h;
      out.className = 'out-box fc-out' + (r.bad.length ? ' warn' : lines.length ? ' ok' : '');
    }
    el.addEventListener('input', e => { const i = e.target.closest('input[data-v], input[data-s]'); if (i) { delete i.dataset.auto; i.classList.remove('calc'); run(); } });
    el.addEventListener('change', e => { if (e.target.closest('select[data-u]')) run(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      for (const i of el.querySelectorAll('input[data-v], input[data-s]')) { i.value = ''; delete i.dataset.auto; i.classList.remove('calc'); }
      // Clear goes back to the starting values; Example fills in the example on top of them.
      setValues(C.card.def);
      if (b.dataset.act === 'ex') setValues(C.card.ex);
      run();
    });
    run();
    return run;
  }

  return { UNITS, compile, solve, propagate, roundUnc, html, attach, pretty, fmt };
})();
