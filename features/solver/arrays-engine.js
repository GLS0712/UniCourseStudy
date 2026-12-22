// The maths of the Solver's Data arrays calculator (arrays.js is the page). No page needed, so npm run check can use it.
//
//   read(text)         Arrays out of anything pasted: k = np.array([1.2, 1.5]), a whole question with such lines in it,
//                      a table or a column copied from Excel, CSV. Returns { cols: [{ name, unit, vals, bad }], notes }.
//                      A value that can't be read is NaN and is named in bad; it is never left out silently.
//   parse(text)        A formula as a tree ('^' or '**', np.exp, 2pi, π, √ all work). names(tree), value(tree, vals).
//   fit(kind, x, y)    Fits a relation from MODELS. fitFormula(...) fits the unknown letters of any formula.
//   rows(...)          Solves an equation for its one unknown letter, once for every row.
//   area, slope, stats Area under the data, slope at each point, mean and spread.
//   py(tree)           The tree as Python (numpy).
const DataArrays = (() => {
  // ---------- Reading arrays ----------
  const tidy = s => String(s ?? '').replace(/([\u{1D400}-\u{1D7FF}])\1/gu, '$1').replace(/[\u{1D400}-\u{1D7FF}]/gu, c => c.normalize('NFKC'))
    .replace(/[−–‐‑]/g, '-').replace(/[\u00a0\u2007\u202f]/g, ' ').replace(/\r\n?/g, '\n').replace(/µ/g, 'μ').replace(/𝛼/gu, 'α');
  const NUM = /^[+-]?(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i;
  // One number: '1.2', '1,2' (Danish), '1.234,5', '1.2e-3', '1.2·10^-3', '2/3'. Otherwise NaN.
  function number(text, comma) {
    let s = text.trim();
    if (comma && /^[+-]?\d{1,3}(\.\d{3})+,\d+$/.test(s)) s = s.replace(/\./g, '');
    const p = s.match(/^(.+?)\s*[·*×x]\s*10\s*(?:\^|\*\*)?\s*\(?([+-]?\d+)\)?$/);
    if (p && NUM.test(p[1])) return Number(`${p[1].replace(',', '.')}e${Number(p[2])}`);
    if (NUM.test(s)) return Number(s.replace(',', '.'));
    if (/^[\d.\s()+\-*/e]+$/i.test(s) && /\d/.test(s)) { try { return value(parse(s), {}); } catch { return NaN; } }
    return NaN;
  }
  const column = (name, unit, tokens, comma) => {
    const bad = [], vals = tokens.map(t => { const x = t.trim() === '' || /^(nan|none|null|-)$/i.test(t.trim()) ? NaN : number(t, comma); if (!Number.isFinite(x) && t.trim() && !/^(nan|none|null|-)$/i.test(t.trim())) bad.push(t.trim()); return x; });
    while (vals.length && Number.isNaN(vals.at(-1)) && !tokens[vals.length - 1].trim()) vals.pop();
    return { name, unit, vals, bad };
  };
  // A list in one line: '1.2, 1.5' or '1,2 1,5' or '1,2; 1,5'
  function list(s) {
    s = s.trim().replace(/^[,;\s]+|[,;\s]+$/g, '');
    if (!s) return [[], false];
    if (s.includes(';')) return [s.split(';'), true];
    // Commas inside numbers, with only spaces between the numbers: decimal commas
    if (/^\S+(\s+\S+)+$/.test(s) && !/,\s/.test(s) && /\d,\d/.test(s) && !/\./.test(s) && s.split(/\s+/).every(t => (t.match(/,/g) || []).length <= 1)) return [s.split(/\s+/), true];
    return [s.includes(',') ? s.split(/,/) : s.split(/\s+/), false];
  }
  const label = s => {
    const m = s.trim().replace(/^["']|["']$/g, '').match(/^(.*?)\s*(?:[([]\s*([^)\]]*)\s*[)\]]|\/\s*(\S+))?\s*:?$/);
    return [m[1].trim(), (m[2] ?? m[3] ?? '').trim()];
  };
  // Letters only, so the name can be used in a formula: 'Oscillation time' → Oscillation_time
  const ident = s => { const t = s.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, ''); return /^\p{N}/u.test(t) ? '_' + t : t; };

  function read(text) {
    const s = tidy(text), cols = [], notes = [];
    // name = np.array([...]), name = [...], also inside a question; and * or / a number after it
    const call = String.raw`(?:(?:np|numpy)\s*\.\s*)?`;
    const re = new RegExp(String.raw`(?:([\p{L}_][\p{L}\p{N}_]*)\s*=\s*)?(?:${call}(?:array|asarray)\s*\(\s*|(?<=[=\s]|^))\[([^\[\]]*)\](?:\s*,\s*dtype\s*=\s*[\w.]+)?\s*\)?(?:\s*([*/])\s*([\d.]+(?:e[+-]?\d+)?(?:\s*\*\*\s*-?\d+)?))?|([\p{L}_][\p{L}\p{N}_]*)\s*=\s*${call}(linspace|arange)\s*\(([^()]*)\)`, 'giu');
    for (const m of s.matchAll(re)) {
      if (m[6]) {
        const [a, b, c] = m[7].split(',').map(t => number(t));
        const vals = m[6].toLowerCase() === 'linspace' ? Array.from({ length: Math.min(1e4, c || 50) }, (_, i) => a + (b - a) * i / ((c || 50) - 1))
          : Array.from({ length: Math.min(1e4, Math.max(0, Math.ceil(((b ?? a) - (b === undefined ? 0 : a)) / (c || 1) - 1e-9))) }, (_, i) => (b === undefined ? 0 : a) + i * (c || 1));
        cols.push({ name: m[5], unit: '', vals: vals.map(x => +x.toPrecision(12)), bad: [] });
        continue;
      }
      const [tokens, comma] = list(m[2]);
      if (!tokens.length || !/\d/.test(m[2])) continue;
      const c = column(m[1] || '', '', tokens, comma);
      if (m[3]) {
        const k = value(parse(m[4]), {});
        c.vals = c.vals.map(x => m[3] === '*' ? x * k : x / k);
        notes.push(`${c.name || 'The array'} was ${m[3] === '*' ? 'multiplied' : 'divided'} by ${m[4]}, as written after it.`);
      }
      cols.push(c);
    }
    if (cols.length) return { cols, notes };
    if (/\[\s*\[/.test(s)) return { cols, notes: ['A table inside one array ([[...], [...]]) can’t be read. Paste one array at a time.'] };
    return table(s, notes);
  }

  // A table (columns or rows), a single column, or a single line of numbers.
  function table(s, notes) {
    let lines = s.split('\n').filter(l => l.trim());
    if (!lines.length) return { cols: [], notes };
    // Several lines, each 'name = 1.2, 1.5'
    if (lines.length > 1 && lines.every(l => /^\s*[^\d\s=:;,+-][^=:;,]*[=:]/.test(l))) return { cols: lines.flatMap(l => table(l, notes).cols), notes };
    const tab = lines.some(l => l.includes('\t')), semi = !tab && lines.some(l => l.includes(';'));
    if (lines.length === 1 && !tab) {
      const m = lines[0].match(/^\s*([^\d\s=:;,+-][^=:;,]*?)\s*[=:]\s*(.*)$/), [tokens, comma] = list((m ? m[2] : lines[0]).replace(/^\[|\]$/g, ''));
      const [name, unit] = m ? label(m[1]) : ['', ''];
      return { cols: tokens.length ? [column(ident(name), unit, tokens, comma)] : [], notes };
    }
    if (!tab) lines = lines.map(l => l.trim());
    // Which character separates the columns, and is a comma a decimal comma?
    let split, comma;
    const body = lines.slice(1);
    if (tab || semi) { split = l => l.split(tab ? '\t' : ';'); comma = true; }
    else if (body.every(l => /^[+-]?\d+,\d+(e[+-]?\d+)?$/i.test(l) || NUM.test(l.replace(',', '.'))) && !lines[0].includes(',') || lines.every(l => /^[+-]?\d+(,\d+)?(e[+-]?\d+)?$/i.test(l))) {
      split = l => [l]; comma = true;
      if (lines.some(l => /^[+-]?\d+,\d+(e[+-]?\d+)?$/i.test(l))) notes.push('The commas were read as decimal commas (1,2 = 1.2).');
    } else if (lines.every(l => /,\s|,$/.test(l) || !l.includes(',')) && lines.some(l => l.includes(','))) { split = l => l.replace(/,$/, '').split(','); comma = false; }
    else if (lines.some(l => /\d,\d/.test(l)) && lines.some(l => /\S\s+\S/.test(l)) && !lines.some(l => /\d\.\d/.test(l))) { split = null; comma = true; }
    else if (lines.some(l => l.includes(','))) { split = l => l.split(','); comma = false; }
    else { split = null; comma = false; }
    split ||= l => l.replace(/\s+(?=[([][^)\]]*[)\]])/g, '').split(/\s+/);
    let rows = lines.map(l => split(l).map(c => c.trim().replace(/^"(.*)"$/, '$1')));
    const isNum = c => Number.isFinite(number(c, comma)), some = r => r.some(isNum);
    const n = Math.max(...rows.map(r => r.length));
    // Names first in every row, numbers after them: the table lies on its side
    if (n > 2 && rows.every(r => r[0] && !isNum(r[0].replace(/[=:]$/, '')) && some(r.slice(1))))
      return { cols: rows.map(r => { const [name, unit] = label(r[0].replace(/[=:]$/, '')); return column(ident(name), unit, r.slice(1), comma); }), notes };
    rows = rows.map(r => [...r, ...Array(n - r.length).fill('')]);
    let head = null;
    if (!some(rows[0]) && rows[0].some(Boolean)) head = rows.shift();
    // A line of units under the names
    let units = [];
    if (head && rows.length > 1 && !some(rows[0]) && rows[0].some(Boolean)) units = rows.shift().map(u => u.replace(/^[([]|[)\]]$/g, ''));
    const cols = Array.from({ length: n }, (_, j) => {
      const [name, unit] = head ? label(head[j]) : ['', ''];
      return column(ident(name), units[j] || unit, rows.map(r => r[j]), comma);
    }).filter(c => c.vals.length);
    return { cols, notes };
  }

  // ---------- Formulas ----------
  // Trees: { t: 'n', v } a number, { t: 'v', n } a letter, { t: 'f', n, a } a function, { t: op, a, b }, { t: 'neg', a }.
  const D = Math.PI / 180;
  const FN = { sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs, exp: Math.exp, ln: Math.log, log: Math.log, log10: Math.log10, sin: Math.sin, cos: Math.cos, tan: Math.tan,
    asin: Math.asin, acos: Math.acos, atan: Math.atan, arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    sind: x => Math.sin(x * D), cosd: x => Math.cos(x * D), tand: x => Math.tan(x * D), asind: x => Math.asin(x) / D, acosd: x => Math.acos(x) / D, atand: x => Math.atan(x) / D };
  const PY = { ln: 'np.log', log: 'np.log', abs: 'np.abs', asin: 'np.arcsin', acos: 'np.arccos', atan: 'np.arctan' };
  const SUP = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-' };
  function parse(text) {
    const s = tidy(text).replace(/[⁻⁰¹²³⁴-⁹]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')').replace(/[·×⋅∙]/g, '*').replace(/√\s*(?=\()/g, 'sqrt').replace(/√\s*([\p{L}\p{N}_.]+)/gu, 'sqrt($1)')
      .replace(/\b(?:np|numpy|math|sp|sympy)\s*\.\s*(?=[a-z])/gi, '').replace(/π/g, 'pi');
    const tok = [];
    const re = /\s*(?:(\d+(?:\.\d*)?(?:e[+-]?\d+)?|\.\d+(?:e[+-]?\d+)?)|([\p{L}_][\p{L}\p{N}_']*)|(\*\*|[-+*/^()]))/iuy;
    let i = 0; const end = s.trimEnd().length;
    while (i < end) {
      re.lastIndex = i; const m = re.exec(s);
      if (!m) throw new Error(`I can’t read “${s.slice(i).trim().slice(0, 12)}” in the formula.${/^\s*,/.test(s.slice(i)) ? ' Use a point in decimal numbers.' : ''}`);
      // 2e with no exponent is the number 2 times the letter e: the number pattern stops before it
      tok.push(m[1] !== undefined ? ['n', Number(m[1])] : m[2] !== undefined ? ['v', m[2]] : [m[3] === '**' ? '^' : m[3]]);
      i = re.lastIndex;
    }
    let k = 0;
    const at = t => tok[k]?.[0] === t, eat = t => at(t) && ++k;
    const need = t => { if (!eat(t)) throw new Error(k < tok.length ? 'The formula has a sign or a bracket in the wrong place.' : 'The formula stops too early, or a bracket is not closed.'); };
    const sum = () => { let a = prod(); for (;;) { if (eat('+')) a = { t: '+', a, b: prod() }; else if (eat('-')) a = { t: '-', a, b: prod() }; else return a; } };
    const prod = () => { let a = unary(); for (;;) { if (eat('*')) a = { t: '*', a, b: unary() }; else if (eat('/')) a = { t: '/', a, b: unary() }; else if (at('n') || at('v') || at('(')) a = { t: '*', a, b: power() }; else return a; } };
    const unary = () => eat('-') ? { t: 'neg', a: unary() } : eat('+') ? unary() : power();
    const power = () => { const a = atom(); return eat('^') ? { t: '^', a, b: unary() } : a; };
    const atom = () => {
      if (at('n')) return { t: 'n', v: tok[k++][1] };
      if (at('v')) {
        const n = tok[k++][1];
        if (FN[n] && at('(')) { k++; const a = sum(); need(')'); return { t: 'f', n, a }; }
        if (FN[n]) throw new Error(`${n} needs brackets: ${n}(...).`);
        return { t: 'v', n };
      }
      need('('); const a = sum(); need(')'); return a;
    };
    if (!tok.length) throw new Error('One side of the formula is empty.');
    const tree = sum();
    if (k < tok.length) throw new Error('The formula has a sign or a bracket in the wrong place.');
    return tree;
  }
  function names(e, out = new Set()) { if (e.t === 'v') { if (e.n !== 'pi') out.add(e.n); } else { if (e.a) names(e.a, out); if (e.b) names(e.b, out); } return out; }
  function value(e, v) {
    switch (e.t) {
      case 'n': return e.v;
      case 'v': return e.n in v ? v[e.n] : e.n === 'pi' ? Math.PI : NaN;
      case 'f': return FN[e.n](value(e.a, v));
      case 'neg': return -value(e.a, v);
      case '+': return value(e.a, v) + value(e.b, v);
      case '-': return value(e.a, v) - value(e.b, v);
      case '*': return value(e.a, v) * value(e.b, v);
      case '/': return value(e.a, v) / value(e.b, v);
      default: return value(e.a, v) ** value(e.b, v);
    }
  }
  // Names Python accepts: no lowered digits, no reserved words
  const pyName = n => { const s = n.normalize('NFKC').replace(/'/g, '_'); return /^(lambda|in|is|if|as|or|and|not|def|for|from|del|None|True|False|np|pd|plt|print)$/.test(s) ? s + '_' : s; };
  function py(e) {
    const P = { '+': 1, '-': 1, '*': 2, '/': 2, neg: 3, '^': 4 }, p = x => P[x.t] || 9;
    const w = (x, min) => p(x) < min ? `(${py(x)})` : py(x);
    switch (e.t) {
      case 'n': return String(e.v);
      case 'v': return e.n === 'pi' ? 'np.pi' : pyName(e.n);
      case 'f': return /^a?(sin|cos|tan)d$/.test(e.n) ? (e.n[0] === 'a' && e.n !== 'abs' ? `np.degrees(np.arc${e.n.slice(1, -1)}(${py(e.a)}))` : `np.${e.n.slice(0, -1)}(np.radians(${py(e.a)}))`) : `${PY[e.n] || 'np.' + e.n}(${py(e.a)})`;
      case 'neg': return '-' + w(e.a, 3);
      case '^': return `${w(e.a, 5)}**${w(e.b, 3)}`;
      default: return `${w(e.a, p(e))} ${e.t} ${w(e.b, p(e) + (e.t === '-' || e.t === '/' ? 1 : 0))}`;
    }
  }
  // 'y = ...' → [left, right]; without '=' → [null, right]
  function equation(text) {
    const p = String(text).split(/=+/);
    if (p.length > 2) throw new Error('Use one = in the formula.');
    if (!String(text).trim()) throw new Error('Type a formula first.');
    return p.length === 2 ? [parse(p[0]), parse(p[1])] : [null, parse(p[0])];
  }

  // ---------- Least squares ----------
  // min |A·p − b|, A as a list of columns. Returns { p, cov (for σ = 1), rank: false when the columns depend on each other }.
  function lsq(A, b) {
    const n = A.length, Q = A.map(c => [...c]), R = A.map(() => Array(n).fill(0)), r = [...b], qb = [];
    const dot = (u, v) => { let s = 0; for (let i = 0; i < u.length; i++) s += u[i] * v[i]; return s; };
    let rank = true;
    for (let j = 0; j < n; j++) {
      const n0 = Math.sqrt(dot(Q[j], Q[j]));
      for (let pass = 0; pass < 2; pass++) for (let i = 0; i < j; i++) { const h = dot(Q[i], Q[j]); R[i][j] += h; for (let k = 0; k < b.length; k++) Q[j][k] -= h * Q[i][k]; }
      const nj = Math.sqrt(dot(Q[j], Q[j]));
      R[j][j] = nj;
      if (!(nj > 1e-9 * n0) || !Number.isFinite(nj)) { rank = false; R[j][j] = Infinity; Q[j].fill(0); qb.push(0); continue; }
      for (let k = 0; k < b.length; k++) Q[j][k] /= nj;
      const h = dot(Q[j], r); qb.push(h);
      for (let k = 0; k < b.length; k++) r[k] -= h * Q[j][k];
    }
    const back = v => { const p = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { let s = v[i]; for (let j = i + 1; j < n; j++) s -= p[j] ? R[i][j] * p[j] : 0; p[i] = s / R[i][i]; } return p; };
    const inv = A.map((_, j) => back(A.map((_, i) => i === j ? 1 : 0)));          // the columns of R⁻¹
    const cov = A.map((_, i) => A.map((_, j) => inv.reduce((s, c) => s + c[i] * c[j], 0)));
    return { p: back(qb), cov, rank };
  }
  const sumsq = l => l.reduce((s, x) => s + x * x, 0), mean = l => l.reduce((s, x) => s + x, 0) / l.length;

  // How well f describes the data: sse, R², and the typical miss s = √(SSE/(N − number of constants))
  function quality(y, yhat, np) {
    const sse = sumsq(y.map((v, i) => v - yhat[i])), m = mean(y), sst = sumsq(y.map(v => v - m)), nu = y.length - np;
    // A perfect fit leaves only rounding
    const s = nu > 0 ? Math.sqrt(sse / nu) : null, tiny = 1e-12 * Math.max(...y.map(Math.abs));
    return { sse, r2: sst > 0 ? 1 - sse / sst : NaN, s: s !== null && s < tiny ? 0 : s, nu };
  }
  const uncs = (cov, sse, nu, weighted) => cov.map((r, i) => weighted ? Math.sqrt(r[i]) : nu > 0 ? Math.sqrt(r[i] * sse / nu) : null);

  // The ready-made relations. lin: the straight line behind it, [columns of x], y as it is fitted, and back to the constants.
  const id = x => x;
  const MODELS = {
    power: { title: 'Power law', eq: 'y = C*x^α', ps: ['α', 'C'], xpos: 1, ypos: 1, cols: x => [x.map(Math.log), x.map(() => 1)], ty: Math.log, back: ([a, c]) => [a, Math.exp(c)], f: ([a, c], x) => c * x ** a },
    prop: { title: 'Proportional', eq: 'y = a*x', ps: ['a'], cols: x => [x], ty: id, back: id, f: ([a], x) => a * x },
    line: { title: 'Straight line', eq: 'y = a*x + b', ps: ['a', 'b'], cols: x => [x, x.map(() => 1)], ty: id, back: id, f: ([a, b], x) => a * x + b },
    quad: { title: 'Parabola', eq: 'y = a*x^2 + b*x + c', ps: ['a', 'b', 'c'], cols: x => [x.map(v => v * v), x, x.map(() => 1)], ty: id, back: id, f: ([a, b, c], x) => a * x * x + b * x + c },
    exp: { title: 'Exponential', eq: 'y = C*exp(b*x)', ps: ['b', 'C'], ypos: 1, cols: x => [x, x.map(() => 1)], ty: Math.log, back: ([b, c]) => [b, Math.exp(c)], f: ([b, c], x) => c * Math.exp(b * x) },
    log: { title: 'Logarithm', eq: 'y = a*ln(x) + b', ps: ['a', 'b'], xpos: 1, cols: x => [x.map(Math.log), x.map(() => 1)], ty: id, back: id, f: ([a, b], x) => a * Math.log(x) + b },
  };
  // dy: ± on each y (then the points are weighted, and the ± of the constants comes from dy, like absolute_sigma=True)
  function fit(kind, x, y, dy) {
    const M = MODELS[kind];
    if (M.xpos && x.some(v => v <= 0)) throw new Error('This relation uses the logarithm of x, so every x must be above 0.');
    if (M.ypos && !y.every(v => v > 0)) throw new Error('This relation uses the logarithm of y, so every y must be above 0.');
    if (new Set(x).size < M.ps.length || x.length < M.ps.length) throw new Error(`This relation has ${M.ps.length} constants, so it needs at least ${M.ps.length} different x values.`);
    const ln = M.ty === Math.log, w = dy ? y.map((v, i) => ln ? v / dy[i] : 1 / dy[i]) : y.map(() => 1);
    const t = y.map((v, i) => M.ty(v) * w[i]), A = M.cols(x).map(c => c.map((v, i) => v * w[i]));
    const L = lsq(A, t);
    const p = M.back(L.p), sse = sumsq(t.map((v, i) => v - A.reduce((s, c, j) => s + c[i] * L.p[j], 0)));
    const u = uncs(L.cov, sse, x.length - p.length, !!dy);
    // C = e^c: ±C = C·±c
    if (ln && u[1] !== null) u[1] *= p[1];
    const f = v => M.f(p, v), yhat = x.map(f);
    return { kind, ps: M.ps.map((name, i) => ({ name, val: p[i], unc: u[i] })), f, yhat, chi2: dy ? sse : null, ...quality(y, yhat, p.length) };
  }
  // All the ready-made relations that these data allow, the smallest typical miss first
  function compare(x, y) {
    return Object.keys(MODELS).flatMap(k => { try { const r = fit(k, x, y); return r.nu > 0 && Number.isFinite(r.s) ? [r] : []; } catch { return []; } }).sort((a, b) => a.s - b.s || a.ps.length - b.ps.length);
  }

  // Is the tree a sum of (something without L)·(letter of L)?
  function affine(e, L) {
    const free = x => [...names(x)].every(n => !L.includes(n));
    if (free(e)) return true;
    switch (e.t) {
      case 'v': return true;
      case 'neg': return affine(e.a, L);
      case '+': case '-': return affine(e.a, L) && affine(e.b, L);
      case '*': return free(e.a) ? affine(e.b, L) : free(e.b) && affine(e.a, L);
      case '/': return free(e.b) && affine(e.a, L);
      default: return false;
    }
  }
  // Finds the unknown letters of y = tree(data, known). data: { letter: values }; start: { letter: first guess }.
  // The letters that enter linearly are solved exactly; the others are scanned over many sizes, and the best starts
  // are improved with Levenberg–Marquardt.
  function fitFormula(tree, unknown, data, known, y, dy, start = {}) {
    const n = y.length, w = dy ? dy.map(d => 1 / d) : null;
    if (n < unknown.length) throw new Error(`${unknown.length} unknown letters need at least ${unknown.length} rows of data.`);
    const vars = Array.from({ length: n }, (_, i) => { const v = { ...known }; for (const k in data) v[k] = data[k][i]; return v; });
    const calc = p => vars.map(v => { unknown.forEach((u, j) => { v[u] = p[j]; }); return value(tree, v); });
    const W = l => w ? l.map((v, i) => v * w[i]) : l;
    const cost = p => { const r = sumsq(W(calc(p).map((v, i) => y[i] - v))); return Number.isFinite(r) ? r : Infinity; };
    const lin = [];
    for (const u of unknown) if (!(u in start) && affine(tree, [...lin, u])) lin.push(u);
    const non = unknown.filter(u => !lin.includes(u));
    // With the others fixed, the linear letters by least squares
    const fill = q => {
      const p0 = unknown.map(u => lin.includes(u) ? 0 : q[non.indexOf(u)]);
      if (!lin.length) return p0;
      const base = calc(p0), A = lin.map(u => { const p = [...p0]; p[unknown.indexOf(u)] = 1; return W(calc(p).map((v, i) => v - base[i])); });
      if (A.some(c => c.some(v => !Number.isFinite(v))) || base.some(v => !Number.isFinite(v))) return null;
      const L = lsq(A, W(y.map((v, i) => v - base[i])));
      lin.forEach((u, j) => { p0[unknown.indexOf(u)] = L.p[j]; });
      return p0;
    };
    const steps = [0, 1 / 16, .5, 1.5, 3][non.length], reach = [0, 12, 8, 4.5, 3][non.length];
    if (steps === undefined) throw new Error('Too many unknown letters. Give some of them a value.');
    const grid = u => {
      if (u in start) return [start[u]];
      const l = []; for (let k = -reach; k <= reach + 1e-9; k += steps) l.push(10 ** k, -(10 ** k));
      return l;
    };
    // Of equally good answers (sin repeats itself), the one with ordinary sizes goes first
    const far = p => non.reduce((s, u) => s + .2 * Math.abs(Math.log10(Math.abs(p[unknown.indexOf(u)]) || 1)), 0), round = 1e-22 * sumsq(W(y));
    let tries = [[]];
    for (const u of non) { const g = grid(u); tries = tries.flatMap(t => g.map(v => [...t, v])); }
    const starts = tries.map(fill).filter(Boolean).map(p => [cost(p), p]).filter(s => Number.isFinite(s[0])).sort((a, b) => a[0] * (1 + far(a[1])) - b[0] * (1 + far(b[1])));
    if (!starts.length) throw new Error('The formula gives no numbers for these data. Check it, or give a letter a first guess, such as ~5.');
    const jac = (p, r0) => p.map((v, j) => {
      const h = Math.abs(v) * 1e-6 || 1e-9, a = [...p], b = [...p]; a[j] += h; b[j] -= h;
      const u = calc(a), d = calc(b);
      return W(u.map((x, i) => Number.isFinite(x) && Number.isFinite(d[i]) ? (x - d[i]) / (2 * h) : 0));
    });
    const improve = (p, c) => {
      let lam = 1e-3;
      for (let it = 0; it < 200; it++) {
        const r = W(calc(p).map((v, i) => y[i] - v)), J = jac(p), size = J.map(col => Math.sqrt(sumsq(col)) || 1e-300);
        let ok = false;
        for (let k = 0; k < 25; k++) {
          const s = Math.sqrt(lam), A = J.map((col, j) => [...col.map(v => v / size[j]), ...J.map((_, i) => i === j ? s : 0)]);
          const step = lsq(A, [...r, ...J.map(() => 0)]).p, q = p.map((v, j) => v + step[j] / size[j]), cq = cost(q);
          if (cq < c) { ok = c - cq > 1e-14 * c; p = q; c = cq; lam = Math.max(lam / 10, 1e-12); break; }
          lam *= 6;
        }
        if (!ok) break;
      }
      return [c, p];
    };
    let best = null;
    // Not twelve starts next to each other: skip a start that is close to one already taken
    const used = [];
    for (const [c, p] of starts) {
      if (used.length >= 12) break;
      if (used.some(q => q.every((v, j) => lin.includes(unknown[j]) || (Math.sign(v) === Math.sign(p[j]) && Math.abs(Math.log(v / p[j])) < .4)))) continue;
      used.push(p);
      const r = improve(p, c);
      if (!best || r[0] + round < best[0] * (1 - 1e-6) || (r[0] <= best[0] * (1 + 1e-6) + round && far(r[1]) < far(best[1]))) best = r;
    }
    const [sse, p] = best, J = jac(p), size = J.map(col => Math.sqrt(sumsq(col)));
    const flat = unknown.filter((_, j) => !(size[j] > 0));
    if (flat.length) throw new Error(`${flat.join(' and ')} makes no difference to the result, so the data can’t give a value for it.`);
    const L = lsq(J.map((c, j) => c.map(v => v / size[j])), W(y));
    const depend = !L.rank || L.cov.some((r, i) => r[i] > 1e10);
    if (depend) throw new Error(`Many combinations of ${unknown.join(', ')} fit equally well, because they only appear together. Give one of them a value.`);
    const cov = L.cov.map((r, i) => r.map((v, j) => v / size[i] / size[j]));
    const u = uncs(cov, sse, n - p.length, !!dy), yhat = calc(p);
    const f = over => { const v = { ...known, ...over }; unknown.forEach((k, j) => { v[k] = p[j]; }); return value(tree, v); };
    return { ps: unknown.map((name, i) => ({ name, val: p[i], unc: u[i] })), at: f, yhat, chi2: dy ? sse : null, ...quality(y, yhat, p.length) };
  }

  // ---------- A value for every row ----------
  // All x with f(x) = 0 found by a scan over many sizes: the positive ones first, smallest first.
  function roots(f, span) {
    const found = [], pts = [];
    if (span) for (let i = 0; i <= 400; i++) pts.push(span[0] + (span[1] - span[0]) * i / 400);
    else { const m = []; for (let k = -30; k <= 30; k += .05) m.push(10 ** k); pts.push(...m.map(x => -x).reverse(), 0, ...m); }
    let px = pts[0], pf = f(px);
    const add = x => { if (!found.some(y => Math.abs(x - y) <= 1e-7 * Math.abs(x) + 1e-300)) found.push(x); };
    if (pf === 0) add(px);
    for (const x of pts.slice(1)) {
      const fx = f(x);
      if (fx === 0) add(x);
      else if (Number.isFinite(pf) && Number.isFinite(fx) && pf !== 0 && Math.sign(pf) !== Math.sign(fx)) {
        let a = px, b = x, fa = pf, m = a;
        for (let i = 0; i < 200; i++) { m = (a + b) / 2; if (m === a || m === b) break; const fm = f(m); if (!Number.isFinite(fm)) { m = NaN; break; } if (fm === 0) break; if (Math.sign(fm) === Math.sign(fa)) { a = m; fa = fm; } else b = m; }
        // A jump through infinity also changes sign: there f grows instead of vanishing
        if (Number.isFinite(m) && Math.abs(f(m)) <= 1e-6 * Math.max(Math.abs(pf), Math.abs(fx))) add(m);
      }
      px = x; pf = fx;
    }
    return found.sort((a, b) => (b > 0) - (a > 0) || Math.abs(a) - Math.abs(b));
  }
  // eq: [left, right] from equation(). Returns { name, vals, several: rows with more than one solution }.
  function rows(eq, data, known) {
    const [l, r] = eq, all = new Set([...(l ? names(l) : []), ...names(r)]);
    const unknown = [...all].filter(n => !(n in data) && !(n in known)), n = Object.values(data)[0]?.length || 0;
    if (!n) throw new Error('Put in an array first.');
    if (unknown.length > 1) throw new Error(`Unknown letters: ${unknown.join(', ')}. Only one can be left blank, because each row gives one equation.`);
    if (l && !unknown.length) throw new Error('Every letter already has a value. Leave the one you want to find blank, or write a new letter on the left.');
    const row = i => { const v = { ...known }; for (const k in data) v[k] = data[k][i]; return v; };
    const name = unknown[0] || 'result';
    const direct = !l || (l.t === 'v' && l.n === name && !names(r).has(name)) ? r : r.t === 'v' && r.n === name && !names(l).has(name) ? l : null;
    if (!l && unknown.length) throw new Error(`${unknown[0]} has no value. Write it as an equation, or type a value for ${unknown[0]}.`);
    let several = 0;
    const vals = Array.from({ length: n }, (_, i) => {
      const v = row(i);
      if (Object.keys(data).some(k => all.has(k) && !Number.isFinite(v[k]))) return NaN;
      if (direct) return value(direct, v);
      const s = roots(x => { v[name] = x; return value(l, v) - value(r, v); });
      if (s.length > 1) several++;
      return s.length ? s[0] : NaN;
    });
    return { name, vals, several, direct };
  }

  // ---------- Area, slope, spread ----------
  // In order of x. area: the trapezoid sum; cum: the area up to each point; slope: as np.gradient(y, x).
  function area(x, y) {
    const o = x.map((_, i) => i).sort((a, b) => x[a] - x[b]), X = o.map(i => x[i]), Y = o.map(i => y[i]), n = X.length;
    if (n < 2) throw new Error('This needs at least two points.');
    const cum = [0], slope = [];
    for (let i = 1; i < n; i++) cum.push(cum[i - 1] + (X[i] - X[i - 1]) * (Y[i] + Y[i - 1]) / 2);
    const same = X.some((v, i) => i && v === X[i - 1]);
    for (let i = 0; i < n; i++) {
      if (same) slope.push(NaN);
      else if (!i || i === n - 1) { const a = i ? n - 2 : 0; slope.push((Y[a + 1] - Y[a]) / (X[a + 1] - X[a])); }
      else { const h = X[i] - X[i - 1], k = X[i + 1] - X[i]; slope.push((h * h * Y[i + 1] + (k * k - h * h) * Y[i] - k * k * Y[i - 1]) / (h * k * (h + k))); }
    }
    return { x: X, y: Y, area: cum.at(-1), cum, slope, sorted: o.some((v, i) => v !== i), same };
  }
  function stats(l) {
    const v = l.filter(Number.isFinite), N = v.length, m = mean(v), s = N > 1 ? Math.sqrt(sumsq(v.map(x => x - m)) / (N - 1)) : NaN;
    return { N, mean: m, s, sdom: s / Math.sqrt(N), min: Math.min(...v), max: Math.max(...v), sum: m * N };
  }

  // −0.501 → −1/2, when it is close
  function simple(x) {
    const l = [[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [1, 1], [4, 3], [3, 2], [2, 1], [5, 2], [3, 1], [4, 1]].map(([a, b]) => ({ a, b, v: a / b }));
    const hit = l.reduce((p, q) => Math.abs(Math.abs(x) - q.v) < Math.abs(Math.abs(x) - p.v) ? q : p);
    return Math.abs(Math.abs(x) - hit.v) <= .03 * hit.v ? { ...hit, neg: x < 0 } : null;
  }

  return { read, number, parse, names, value, py, pyName, equation, MODELS, fit, compare, fitFormula, affine, rows, roots, area, stats, simple, ident, inbox: null };
})();
