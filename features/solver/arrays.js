// The Solver's Data arrays calculator: put in an array of values for each variable and get the exponent, slope or constant
// that connects them, a value for every row, the area or slope of the data, or their mean and spread. The maths and the
// reading of pasted arrays are in arrays-engine.js. solver.js puts it in the card with data-arrays, with the course's
// settings from SOLVERS[...].arrays:
//   relations  Formulas to choose from for "Your own formula": [title, 'y = formula', the y letter, the x letter,
//              { letter: value to fill in, or '' for one to find }]
//   examples   Buttons: { title, text (as it would be pasted), and any of mode, x, y, rel, eq, req, letters }
//   py         Python functions to link to, 'file.py:function'
// DataArrays.inbox: text that another tool (the Question guide, the compendium's search) hands over; it is put in on opening.
DataArrays.mount = (el, { esc, scope, saved, save, relations = [], examples = [], refs = '' }) => {
  const A = DataArrays, fmt = FormulaCards.fmt;
  const MODES = [['fit', 'Exponent, slope or constant'], ['rows', 'A value for every row'], ['area', 'Area or slope'], ['stats', 'Mean and spread']];
  // Constants that are filled in by themselves. R, c, e and u are often something else, so they get a button instead.
  const SURE = ['g', 'G', 'kB', 'NA', 'me', 'mp', 'eps0', 'mu0', 'kC', 'atm'], MAYBE = { R: 'gas constant', c: 'speed of light', e: 'elementary charge', u: 'atomic mass unit', sigma: 'Stefan–Boltzmann' };
  // Units: 'cm → m' and so on, from the formula cards' lists
  const UNITS = {};
  for (const [si, list] of Object.entries(FormulaCards.UNITS)) if (!['deg', '%'].includes(si)) for (const [u, f] of list) if (f !== 1 && f !== 'g') UNITS[`${u} → ${si}`] ??= { u, si, f };
  const unitKey = u => u ? Object.keys(UNITS).find(k => UNITS[k].u === u.replace(/µ/g, 'μ') || UNITS[k].u.replace(/µ/g, 'μ') === u) || '' : '';
  const NAMES = ['x', 'y', 'z', 'w', 'q', 'p', 'r', 's'];
  const blank = () => ({ mode: 'fit', vars: [{ id: 1, n: '', text: '', u: '' }, { id: 2, n: '', text: '', u: '' }], x: 1, y: 2, dy: '', rel: 'power', eq: '', req: '', letters: {}, px: '', py: '' });
  let S = blank();
  if (Array.isArray(saved?.vars) && saved.vars.length) S = { ...S, ...saved };

  el.innerHTML = `
<div class="da-ex"><span>Examples</span>${examples.map((x, i) => `<button type="button" class="btn btn-sm" data-ex="${i}">${esc(x.title)}</button>`).join('')}<button type="button" class="btn btn-sm" data-do="clear">Clear all</button></div>
<h3 class="da-h">1. Your arrays</h3>
<p class="da-p">Paste into any box: <code>k = np.array([1.2, 1.5])</code>, a column or a whole table copied from Excel, or the text of the question. Each array gets its own box.</p>
<div class="da-vars"></div>
<div class="btn-row"><button type="button" class="btn btn-sm" data-do="add">Add an array</button></div>
<h3 class="da-h">2. What do you need?</h3>
<div class="da-modes" role="group" aria-label="What do you need?">${MODES.map(([k, t]) => `<button type="button" class="subtab" data-mode="${k}">${t}</button>`).join('')}</div>
<div class="da-opts"></div>
<div class="out-box da-out" aria-live="polite"></div>
<details class="da-py"><summary>The same calculation as Python code</summary><p class="da-p">Runs on its own in Jupyter or VS Code. To use other data, change the arrays, or read them from a file as the comment shows.</p><button type="button" class="btn btn-sm" data-do="copy">Copy the code</button><pre tabindex="0"></pre>${refs ? `<div class="da-refs">${refs}</div>` : ''}</details>`;
  const $ = s => el.querySelector(s), $vars = $('.da-vars'), $opts = $('.da-opts'), $out = $('.da-out'), $py = $('.da-py pre');

  // ---- The arrays ----
  const nameOf = v => v.n.trim() || NAMES[S.vars.indexOf(v)] || 'a' + v.id;
  const byId = id => S.vars.find(v => v.id === Number(id));
  // What a box holds: { vals (SI), raw, error, note }
  function content(v) {
    if (!v.text.trim()) return { vals: [], empty: true };
    const r = A.read(v.text), c = r.cols[0];
    if (!c) return { vals: [], error: r.notes[0] || 'No numbers found.' };
    if (r.cols.length > 1) return { vals: [], error: `This holds ${r.cols.length} arrays. Click outside the box to split them.` };
    if (c.bad.length) return { vals: [], error: `“${c.bad[0]}” is not a number.${c.bad.length > 1 ? ` (${c.bad.length} such values)` : ''}` };
    const U = UNITS[v.u], conv = x => !U ? x : +(U.f === 'C' ? x + 273.15 : x * U.f).toPrecision(12);
    return { vals: c.vals.map(conv), raw: c.vals, note: r.notes.join(' ') };
  }
  const nameError = v => {
    const n = nameOf(v);
    if (!/^[\p{L}_][\p{L}\p{N}_]*$/u.test(n)) return 'The name must be a letter or a word without spaces.';
    if (n === 'pi' || (() => { try { return A.names(A.parse(n)).size !== 1; } catch { return true; } })()) return `“${n}” is a function or a number. Choose another name.`;
    if (S.vars.some(o => o !== v && nameOf(o) === n)) return `Two arrays are called ${n}.`;
    return '';
  };
  function drawVars() {
    $vars.innerHTML = S.vars.map((v, i) => `<div class="da-var" data-id="${v.id}">
<div class="field da-name"><label for="da-n${v.id}">Name</label><input id="da-n${v.id}" data-f="n" type="text" autocomplete="off" spellcheck="false" value="${esc(v.n)}" placeholder="${esc(NAMES[i] || 'a' + v.id)}"></div>
<div class="field da-vals"><label for="da-t${v.id}">Values <span class="unit"></span></label><textarea id="da-t${v.id}" data-f="text" rows="2" spellcheck="false" placeholder="1.2, 1.5, 2.2">${esc(v.text)}</textarea></div>
<div class="field da-unit"><label for="da-u${v.id}">Unit</label><select id="da-u${v.id}" data-f="u"><option value="">as typed</option>${Object.keys(UNITS).map(k => `<option${k === v.u ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></div>
<button type="button" class="da-del" data-do="del" aria-label="Remove ${esc(nameOf(v))}" title="Remove this array">×</button></div>`).join('');
  }
  const short = l => l.length > 6 ? [...l.slice(0, 3).map(x => fmt(x)), '…', fmt(l.at(-1))].join(', ') : l.map(x => Number.isNaN(x) ? 'empty' : fmt(x)).join(', ');
  function status() {
    for (const v of S.vars) {
      const row = $vars.querySelector(`[data-id="${v.id}"]`), c = content(v), e = nameError(v) || c.error;
      const p = row.querySelector('.unit');
      p.textContent = e || (c.empty ? '' : `${c.vals.length} value${c.vals.length === 1 ? '' : 's'}: ${short(c.vals)}${UNITS[v.u] ? ' ' + UNITS[v.u].si : ''}${c.note ? '. ' + c.note : ''}`);
      row.classList.toggle('bad', !!e);
    }
  }
  // Puts arrays that were read from a text into the boxes, the first one in box i
  function put(cols, i, text = '') {
    const taken = new Set();
    cols.forEach((c, j) => {
      let v = c.name && S.vars.find(o => o.n.trim() === c.name && !taken.has(o));
      v ||= j === 0 && S.vars[i];
      v ||= S.vars.find((o, k) => k > (j ? 0 : -1) && !o.text.trim() && !taken.has(o) && (!o.n.trim() || !c.name));
      if (!v || taken.has(v)) { v = { id: Math.max(0, ...S.vars.map(o => o.id)) + 1, n: '', text: '', u: '' }; S.vars.push(v); }
      taken.add(v);
      if (c.name) v.n = c.name;
      v.text = c.vals.map((x, k) => c.bad.length && Number.isNaN(x) ? c.bad.shift() ?? 'nan' : Number.isNaN(x) ? 'nan' : String(x)).join(', ');
      v.u = unitKey(c.unit);
    });
    const list = [...taken];
    if (list.length > 1) { S.x = list[0].id; S.y = list[1].id; }
    // "T is proportional to k^α": then k is x, and the relation is a power law
    const m = /(?:proportional(?:t)?\s+(?:to|med|with)|∝)\s+(?:the\s+)?([\p{L}_][\p{L}\p{N}_]*)([^.?\n]{0,12})/iu.exec(String(text).replace(/([\u{1D400}-\u{1D7FF}])\1/gu, '$1').replace(/[\u{1D400}-\u{1D7FF}]/gu, c => c.normalize('NFKC')));
    const x = m && list.length > 1 && [...list].sort((a, b) => b.n.length - a.n.length).find(v => v.n && (m[1] === v.n || (m[1].startsWith(v.n) && m[1].length - v.n.length <= 2)));
    if (x) {
      S.x = x.id; S.y = list.find(v => v !== x).id; S.mode = 'fit';
      S.rel = m[1] !== x.n || /[\^αn]|alpha/.test(m[2]) || /exponent|eksponent|power|potens/i.test(text) ? 'power' : 'prop';
    }
  }

  // ---- The arrays that a calculation uses: checked, and without rows where one of them is empty ----
  function data(ids) {
    const vs = ids.map(byId), cs = vs.map(content), out = {}, notes = [];
    vs.forEach((v, i) => {
      const n = nameOf(v), e = nameError(v) || cs[i].error;
      if (e) throw new Error(`${n}: ${e}`);
      if (cs[i].empty) throw Object.assign(new Error(`Put values in ${n}.`), { soft: true });
    });
    const len = cs[0].vals.length;
    vs.forEach((v, i) => { if (cs[i].vals.length !== len) throw new Error(`${nameOf(vs[0])} has ${len} values and ${nameOf(v)} has ${cs[i].vals.length}. They must have the same number, one of each per row.`); });
    const keep = cs[0].vals.map((_, i) => i).filter(i => cs.every(c => Number.isFinite(c.vals[i])));
    if (keep.length < len) notes.push(`${len - keep.length} row${len - keep.length > 1 ? 's' : ''} with an empty value left out.`);
    vs.forEach((v, i) => { out[nameOf(v)] = keep.map(k => cs[i].vals[k]); });
    return { out, notes, keep, len };
  }

  // ---- Letters in a formula: a box for each one that is not an array ----
  const arrays = () => S.vars.filter(v => v.text.trim()).map(nameOf);
  function lettersOf(text) {
    try { const [l, r] = A.equation(text), have = new Set(S.vars.map(nameOf)); return [...new Set([...(l ? A.names(l) : []), ...A.names(r)])].filter(n => !have.has(n) || !arrays().includes(n)); } catch { return null; }
  }
  const constant = n => { const x = scope()[n]; return typeof x === 'number' ? x : undefined; };
  const letterText = n => S.letters[n] ?? (SURE.includes(n) && constant(n) !== undefined ? String(+constant(n).toPrecision(9)) : '');
  // The letters' values: { known, start }. '~5' is a first guess for a letter to find.
  function letters(list) {
    const known = {}, start = {};
    for (const n of list) {
      const t = letterText(n).trim(); if (!t) continue;
      const guess = t.startsWith('~'), x = A.number(guess ? t.slice(1) : t);
      if (!Number.isFinite(x)) throw new Error(`The value of ${n} is not a number.`);
      (guess ? start : known)[n] = x;
    }
    return { known, start };
  }
  let shown = '';
  function drawLetters(text, force) {
    const box = $opts.querySelector('.da-letters'); if (!box) return;
    const l = lettersOf(text);
    if (l === null) return;                     // halfway through typing: leave the boxes as they are
    const left = /^\s*([\p{L}_][\p{L}\p{N}_]*)\s*=/u.exec(text)?.[1];
    const list = S.mode === 'rows' ? l.filter(n => n !== left) : l.filter(n => n !== left);
    if (!force && shown === list.join()) return;
    shown = list.join();
    box.innerHTML = list.length ? `<p class="da-p">Type the value of each letter you know. Leave blank what you want to find.</p><div class="form-grid">${list.map(n => `<div class="field"><label for="da-l-${esc(n)}">${esc(n)}</label><input id="da-l-${esc(n)}" data-l="${esc(n)}" type="text" autocomplete="off" placeholder="find it" value="${esc(letterText(n))}">${n in MAYBE && constant(n) !== undefined ? `<button type="button" class="da-const" data-const="${esc(n)}">Use the ${MAYBE[n]}</button>` : ''}</div>`).join('')}</div>` : '';
  }

  // ---- The options of each mode ----
  const sel = (key, label) => `<div class="field"><label for="da-${key}">${label}</label><select id="da-${key}" data-s="${key}">${S.vars.map(v => `<option value="${v.id}"${v.id === Number(S[key]) ? ' selected' : ''}>${esc(nameOf(v))}</option>`).join('')}</select></div>`;
  const text = (key, label, ph, cls = '') => `<div class="field ${cls}"><label for="da-${key}">${label}</label><input id="da-${key}" data-s="${key}" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(ph)}" value="${esc(S[key])}"></div>`;
  const X = () => nameOf(byId(S.x)), Y = () => nameOf(byId(S.y));
  const pretty = s => s.replace(/\*/g, '·').replace(/\bpi\b/g, 'π').replace(/\bsqrt\(/g, '√(').replace(/\^2(?![\d.])/g, '²').replace(/\^3(?![\d.])/g, '³');
  const modelEq = (k, x = X(), y = Y()) => pretty(A.MODELS[k].eq.replace(/\b([xy])\b/g, (_, v) => v === 'x' ? x : y));
  function drawOpts() {
    if (!byId(S.x)) S.x = S.vars[0].id;
    if (!byId(S.y) || S.y === S.x) S.y = (S.vars.find(v => v.id !== S.x) || S.vars[0]).id;
    el.querySelectorAll('[data-mode]').forEach(b => { const on = b.dataset.mode === S.mode; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    shown = '';
    if (S.mode === 'fit') {
      $opts.innerHTML = `<div class="form-grid da-fit">${sel('y', 'This one (y)')}${sel('x', 'depends on (x)')}
<div class="field da-wide"><label for="da-rel">Relation</label><select id="da-rel" data-s="rel">${Object.keys(A.MODELS).map(k => `<option value="${k}"${S.rel === k ? ' selected' : ''}>${esc(A.MODELS[k].title)}: ${esc(modelEq(k))}</option>`).join('')}<option value="own"${S.rel === 'own' ? ' selected' : ''}>Your own formula, or one from physics</option></select></div>
${text('dy', `± on ${esc(Y())} <span class="unit">optional</span>`, '0.05, 2% or a list')}</div>
${S.rel === 'own' ? `<div class="form-grid da-own">${text('eq', 'Formula, with the names of your arrays', 'T = 2*pi*sqrt(m/k)', 'da-wide')}${relations.length ? `<div class="field da-wide"><label for="da-tpl">Or choose one</label><select id="da-tpl"><option value="">Formulas from physics …</option>${relations.map(([t, eq], i) => `<option value="${i}">${esc(t)}: ${esc(pretty(eq))}</option>`).join('')}</select></div>` : ''}</div><div class="da-letters"></div>` : ''}
<div class="form-grid da-pred">${text('px', `Then give ${esc(Y())} when ${esc(X())} =`, 'optional')}${text('py', `Or ${esc(X())} when ${esc(Y())} =`, 'optional')}</div>`;
      drawLetters(S.eq, true);
    } else if (S.mode === 'rows') {
      $opts.innerHTML = `<div class="form-grid da-own">${text('req', 'Formula, with the names of your arrays', 'T = 2*pi*sqrt(m/k)', 'da-wide')}</div><div class="da-letters"></div>`;
      drawLetters(S.req, true);
    } else if (S.mode === 'area') $opts.innerHTML = `<div class="form-grid da-fit">${sel('y', 'Curve (y)')}${sel('x', 'against (x)')}</div>`;
    else $opts.innerHTML = '';
  }

  // ---- Results ----
  const item = (label, val, hi) => `<div class="res-item${hi ? ' hi' : ''}"><div class="res-label">${label}</div><div class="res-val mono">${val}</div></div>`;
  const grid = l => `<div class="res-grid">${l.join('')}</div>`;
  const pm = (x, u) => u > 0 && u > 1e-10 * Math.abs(x) ? FormulaCards.roundUnc(x, u) : fmt(x);
  const minus = s => String(s).replace(/(^|[^e\d])-/g, '$1−');
  const table = (heads, lines, more = '') => `<div class="tbl-wrap da-tbl"><table class="data-tbl"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${lines.slice(0, 200).map(r => `<tr class="mono">${r.map(c => `<td>${typeof c === 'number' ? minus(fmt(c)) || '—' : c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${lines.length > 200 ? `<p class="da-p">The first 200 of ${lines.length} rows. ${more}</p>` : ''}`;
  const note = l => l.filter(Boolean).map(t => `<p class="da-p">${t}</p>`).join('');

  // The points, and the curve of a fit through them
  function plot(xs, ys, f, xn, yn) {
    const W = 640, H = 300, L = 62, R = 14, T = 14, B = 42;
    const lohi = l => { let a = Math.min(...l), b = Math.max(...l); if (a === b) { a -= Math.abs(a) * .1 || 1; b += Math.abs(b) * .1 || 1; } return [a, b]; };
    let [x0, x1] = lohi(xs); const dx = (x1 - x0) * .05; x0 -= x0 >= 0 && x0 - dx < 0 ? x0 : dx; x1 += dx;
    const curve = f ? Array.from({ length: 161 }, (_, i) => { const x = x0 + (x1 - x0) * i / 160; return [x, f(x)]; }) : [];
    let [y0, y1] = lohi(ys); const dy = (y1 - y0) * .1; y0 -= y0 >= 0 && y0 - dy < 0 ? y0 : dy; y1 += dy;
    const px = x => L + (x - x0) / (x1 - x0) * (W - L - R), py = y => H - B - (y - y0) / (y1 - y0) * (H - T - B);
    const ticks = (a, b, n) => { const s0 = (b - a) / n, e = 10 ** Math.floor(Math.log10(s0)), s = [1, 2, 5, 10].map(k => k * e).find(k => k >= s0), l = []; for (let k = Math.ceil(a / s - 1e-9); k * s <= b + 1e-9 * s; k++) l.push(+(k * s).toPrecision(10)); return l; };
    const segs = []; let on = false;
    for (const [x, y] of curve) { const ok = Number.isFinite(y) && y >= y0 - (y1 - y0) && y <= y1 + (y1 - y0); if (ok) segs.push(`${on ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`); on = ok; }
    const cid = 'da-clip';
    return `<figure class="da-plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(yn)} against ${esc(xn)}: ${xs.length} points${f ? ' and the fitted curve' : ''}">
<defs><clipPath id="${cid}"><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"/></clipPath></defs>
${ticks(y0, y1, 5).map(t => `<line class="g" x1="${L}" x2="${W - R}" y1="${py(t)}" y2="${py(t)}"/><text x="${L - 7}" y="${py(t) + 4}" text-anchor="end">${minus(fmt(t))}</text>`).join('')}
${ticks(x0, x1, 7).map(t => `<text x="${px(t)}" y="${H - B + 17}" text-anchor="middle">${minus(fmt(t))}</text>`).join('')}
<line class="a" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/>
<text class="n" x="${(L + W - R) / 2}" y="${H - 6}" text-anchor="middle">${esc(xn)}</text><text class="n" x="14" y="${(T + H - B) / 2}" text-anchor="middle" transform="rotate(-90 14 ${(T + H - B) / 2})">${esc(yn)}</text>
<path class="c" clip-path="url(#${cid})" d="${segs.join('')}"/>
${xs.map((x, i) => `<circle class="p" cx="${px(x).toFixed(1)}" cy="${py(ys[i]).toFixed(1)}" r="4.5"/><circle class="h" cx="${px(x).toFixed(1)}" cy="${py(ys[i]).toFixed(1)}" r="13" data-tip="${esc(minus(`${xn} = ${fmt(x)}, ${yn} = ${fmt(ys[i])}${f ? `, fit ${fmt(f(x))}` : ''}`))}"/>`).join('')}
</svg><figcaption data-rest="${f ? 'Dots: your data. Line: the fit.' : 'Your data.'} Point at a dot for its values.">${f ? 'Dots: your data. Line: the fit.' : 'Your data.'} Point at a dot for its values.</figcaption></figure>`;
  }

  // ± on y: one value, a percentage or a list, in the unit y is typed in
  function dyOf(D) {
    const t = S.dy.trim().replace(/^±\s*/, ''); if (!t) return null;
    const v = byId(S.y), y = D.out[Y()], U = UNITS[v.u], k = U && U.f !== 'C' ? U.f : 1, pct = t.match(/^(.*?)\s*%$/);
    let l;
    if (pct) { const p = A.number(pct[1]); l = y.map(q => Math.abs(q) * p / 100); }
    else { const c = A.read(t).cols[0]?.vals || []; l = c.length === 1 ? y.map(() => c[0] * k) : c.length === D.len ? D.keep.map(i => c[i] * k) : null; }
    if (!l) throw new Error(`± on ${Y()} needs one value, or one for each of the ${D.len} rows.`);
    if (!l.every(q => q > 0)) throw new Error(`± on ${Y()} must be above 0.`);
    return l;
  }
  // The formula of a power in words: −1/2 → 1/√k
  const propto = (s, x) => { const { a, b } = s, r = b === 1 ? (a === 1 ? x : `${x}${{ 2: '²', 3: '³' }[a] || '^' + a}`) : a === 1 && b === 2 ? `√${x}` : a === 1 && b === 3 ? `∛${x}` : `${x}^(${a}/${b})`; return s.neg ? `1/${r}` : r; };
  const frac = s => `${s.neg ? '−' : ''}${s.b === 1 ? s.a : `${s.a}/${s.b}`}`;
  const num = x => { const s = minus(fmt(x, 4)); return /e/.test(s) ? s.replace(/e(-?)(\d+)/, (_, a, b) => `·10<sup>${a ? '−' : ''}${b}</sup>`) : s; };

  const calc = {
    fit() {
      if (S.vars.length < 2) throw Object.assign(new Error('This needs two arrays, one for x and one for y.'), { soft: true });
      if (Number(S.x) === Number(S.y)) throw new Error('Choose two different arrays for x and y.');
      const own = S.rel === 'own', x = X(), y = Y();
      let r, f, xs, ys, D, eqText, extra = [], back = null, dy, pyx;
      if (!own) {
        D = data([S.x, S.y]); xs = D.out[x]; ys = D.out[y]; dy = dyOf(D);
        r = A.fit(S.rel, xs, ys, dy); f = r.f;
        const v = Object.fromEntries(r.ps.map(p => [p.name, num(p.val)]));
        eqText = modelEq(S.rel, esc(x), esc(y)).replace(/=(.*)$/, (_, q) => '=' + q.replace(/(?<![\p{L}\p{N}_<])(α|C|a|b|c)(?![\p{L}\p{N}_(>])/gu, m => m === x ? m : /^−/.test(v[m] || '') ? `(${v[m]})` : v[m] || m));
        if (S.rel === 'power') { const p = r.ps[0], s = A.simple(p.val); if (s) extra.push(`<b>α is close to ${frac(s)}</b>, so ${esc(y)} ∝ ${esc(propto(s, x))}.`); }
        if (S.rel === 'exp') extra.push(`Written as C·e<sup>${r.ps[0].val < 0 ? '−' : ''}${esc(x)}/τ</sup>: τ = 1/|b| = ${num(1 / Math.abs(r.ps[0].val))}. ${r.ps[0].val < 0 ? 'Half-life' : 'Doubling'}: ln 2/|b| = ${num(Math.LN2 / Math.abs(r.ps[0].val))}.`);
      } else {
        if (!S.eq.trim()) throw Object.assign(new Error('Type a formula, or choose one from the list.'), { soft: true });
        let [l, q] = A.equation(S.eq);
        if (!l) throw new Error(`Write it as an equation, such as ${y} = ...`);
        const have = arrays(), hasUnknown = (t, known) => [...A.names(t)].some(n => !have.includes(n) && !(n in known));
        const { known, start } = letters(lettersOf(S.eq));
        if (hasUnknown(l, known) && !hasUnknown(q, known)) [l, q] = [q, l];
        if (hasUnknown(l, known)) throw new Error('Letters to find are on both sides. Solve the formula for one of your arrays first, so that it stands alone on the left.');
        const used = [...new Set([...A.names(l), ...A.names(q)])].filter(n => have.includes(n)), unknown = [...A.names(q)].filter(n => !have.includes(n) && !(n in known));
        if (![...A.names(l)].some(n => have.includes(n))) throw new Error('Put one of your arrays alone on the left side of the formula.');
        if (!unknown.length) throw new Error('Every letter has a value. Leave the one you want to find blank.');
        D = data(used.map(n => S.vars.find(v => nameOf(v) === n).id));
        const rowsV = D.out[used[0]].map((_, i) => ({ ...known, ...Object.fromEntries(used.map(n => [n, D.out[n][i]])) }));
        ys = l.t === 'v' ? D.out[l.n] : rowsV.map(v => A.value(l, v));
        if (l.t === 'v' && l.n === y) dy = dyOf(D); else if (S.dy.trim()) extra.push(`The ± on ${esc(y)} is only used when ${esc(y)} stands alone on the left.`);
        const right = [...A.names(q)].filter(n => have.includes(n));
        r = A.fitFormula(q, unknown, Object.fromEntries(right.map(n => [n, D.out[n]])), known, ys, dy, start);
        pyx = { l, q, right, unknown, known, used };
        eqText = pretty(esc(S.eq));
        if (right.length === 1) { xs = D.out[right[0]]; f = v => r.at({ [right[0]]: v }); back = right[0]; }
      }
      const cards = r.ps.map(p => item(esc(p.name) + (p.name === 'α' ? ' (exponent)' : S.rel === 'line' && p.name === 'a' || S.rel === 'prop' ? ' (slope)' : S.rel === 'line' && p.name === 'b' ? ' (where the line cuts the y-axis)' : ''), minus(pm(p.val, r.s === 0 && !dy ? 0 : p.unc)), true));
      const xn = back || x, yn = own ? S.eq.split('=')[0].trim() : y;
      cards.push(item('Formula', eqText));
      if (r.nu > 0) cards.push(item(`Typical distance from the fit`, r.s === 0 ? '0, exact' : num(r.s)), item('R²', num(Math.round(r.r2 * 1e6) / 1e6)));
      if (dy) cards.push(item('χ² (should be near the number after it)', `${num(r.chi2)} / ${r.nu}`));
      // Read the fit at a value the question asks about
      const ask = [], X1 = S.px.trim(), Y1 = S.py.trim();
      if (X1 || Y1) {
        const conv = (v, n) => { const o = S.vars.find(q => nameOf(q) === n), U = o && UNITS[o.u], t = A.number(v); return !U ? t : U.f === 'C' ? t + 273.15 : t * U.f; };
        if (!f) extra.push('The formula uses more than one array, so the fit can’t be read at one value.');
        else {
          if (X1) { const v = conv(X1, xn); ask.push(item(`${esc(yn)} when ${esc(xn)} = ${esc(X1)}`, Number.isFinite(v) ? num(f(v)) || '—' : 'not a number', true)); if (v < Math.min(...xs) || v > Math.max(...xs)) extra.push(`${esc(xn)} = ${esc(X1)} is outside your data, so this assumes the relation goes on there.`); }
          if (Y1) {
            const v = conv(Y1, yn), a = Math.min(...xs), b = Math.max(...xs), g = q => f(q) - v;
            const all = Number.isFinite(v) ? [...A.roots(g, [a, b]), ...A.roots(g)].filter((q, i, l) => l.findIndex(p => Math.abs(p - q) <= 1e-6 * Math.abs(q)) === i) : [];
            const s = all.filter(q => q >= a && q <= b), l = (s.length ? s : all).slice(0, 3);
            ask.push(item(`${esc(xn)} when ${esc(yn)} = ${esc(Y1)}`, l.length ? l.map(num).join(' or ') : 'never', true));
            if (l.length && !s.length) extra.push(`${esc(yn)} = ${esc(Y1)} is outside your data, so this assumes the relation goes on there.`);
          }
        }
      }
      if (!(r.nu > 0)) extra.push('There are only as many points as constants, so the curve goes through all of them and there is no ±.');
      // The other relations, to see if another one fits better
      let cmp = '';
      if (!own || (f && xs)) {
        const l = A.compare(xs, ys), best = l[0], mine = !own && l.find(q => q.kind === S.rel);
        if (l.length > 1) {
          if (mine && best !== mine && mine.s > 3 * best.s) extra.unshift(`<b>${esc(A.MODELS[best.kind].title)} fits these data much better.</b> Compare below, unless the question tells you which relation it is.`);
          if (own && r.nu > 0 && r.s > 3 * best.s) extra.unshift(`<b>This formula doesn’t fit these data well.</b> Check that the right array is on each side, and the units.`);
          cmp = `<details class="da-cmp"${mine && best !== mine && mine.s > 3 * best.s ? ' open' : ''}><summary>Which relation fits best?</summary>${table(['Relation', 'Constants', 'Typical distance', ''], l.map(q => [`${esc(A.MODELS[q.kind].title)}<br>${esc(modelEq(q.kind, xn, yn))}`, q.ps.map(p => `${p.name} = ${num(p.val)}`).join('<br>'), q.s === 0 ? '0' : num(q.s), !own && q.kind === S.rel ? 'shown' : `<button type="button" class="btn btn-sm" data-use="${q.kind}">Use</button>`]))}<p class="da-p">Smallest distance first. A relation with more constants always gets a bit closer, so choose the simplest one that fits.</p></details>`;
        }
      }
      const drawn = xs || r.yhat, figure = f ? plot(xs, ys, f, xn, yn) : plot(drawn, ys, v => v, 'value from the fit', yn);
      return { html: grid([...ask, ...cards]) + note([...extra, ...D.notes]) + figure + cmp, py: own ? pyOwn(D, r, pyx, dy) : pyFit(D, x, y, dy, r) };
    },
    rows() {
      if (!S.req.trim()) throw Object.assign(new Error('Type the formula that contains what you want, such as F = m*a.'), { soft: true });
      const eq = A.equation(S.req), have = arrays(), all = [...new Set([...(eq[0] ? A.names(eq[0]) : []), ...A.names(eq[1])])], used = all.filter(n => have.includes(n));
      if (!used.length) throw new Error(`Use the name of at least one of your arrays in the formula${have.length ? ` (${have.join(', ')})` : ''}.`);
      const D = data(used.map(n => S.vars.find(v => nameOf(v) === n).id)), left = eq[0]?.t === 'v' && !have.includes(eq[0].n) ? eq[0].n : null;
      const { known } = letters(all.filter(n => !have.includes(n) && n !== left));
      const r = A.rows(eq, D.out, known), s = A.stats(r.vals), miss = r.vals.filter(v => !Number.isFinite(v)).length;
      last = r;
      const cards = s.N ? [item(`Mean of ${esc(r.name)}`, num(s.mean), true), ...(s.N > 1 ? [item('Mean ± standard error', minus(pm(s.mean, s.sdom))), item('Standard deviation s', num(s.s))] : []), item('Smallest and largest', `${num(s.min)} to ${num(s.max)}`), item('Sum', num(s.sum))] : [];
      const idx = r.vals.map((_, i) => i);
      return {
        html: `<p class="da-res"><b>${esc(r.name)}</b> = [${r.vals.length > 30 ? r.vals.slice(0, 30).map(v => num(v) || '—').join(', ') + ', …' : r.vals.map(v => num(v) || '—').join(', ')}]</p><div class="btn-row"><button type="button" class="btn btn-sm" data-do="keep">Keep ${esc(r.name)} as an array</button></div>` + grid(cards)
          + note([miss && `${miss} row${miss > 1 ? 's have' : ' has'} no solution, shown as —.`, r.several && `Some rows have more than one solution. The smallest positive one is shown.`, ...D.notes])
          + table(['Row', ...used.map(esc), esc(r.name)], idx.map(i => [String(D.keep[i] + 1), ...used.map(n => D.out[n][i]), r.vals[i]]), 'Copy the Python code for all of them.'),
        py: pyRows(D, eq, known, r, used),
      };
    },
    area() {
      if (S.vars.length < 2 || Number(S.x) === Number(S.y)) throw Object.assign(new Error('Choose two different arrays.'), { soft: true });
      const D = data([S.x, S.y]), x = X(), y = Y(), r = A.area(D.out[x], D.out[y]);
      const fin = r.slope.filter(Number.isFinite);
      return {
        html: grid([item(`Area under ${esc(y)}(${esc(x)})`, num(r.area), true), ...(r.same ? [] : [item(`Average slope, last − first`, num((r.y.at(-1) - r.y[0]) / (r.x.at(-1) - r.x[0])), true), item('Slope at the points', `${num(Math.min(...fin))} to ${num(Math.max(...fin))}`)])])
          + note([`The area adds straight pieces between the points. For v(t) it is the distance, for F(x) the work, for p(V) the work of the gas. The slope of x(t) is v, and of v(t) is a.`, r.sorted && `The rows were put in order of ${esc(x)}. For a closed cycle in a pV diagram, do each part by itself.`, r.same && `Two rows have the same ${esc(x)}, so no slope is given.`, ...D.notes])
          + plot(r.x, r.y, null, x, y) + table([esc(x), esc(y), 'Slope there', 'Area up to there'], r.x.map((v, i) => [v, r.y[i], r.slope[i], r.cum[i]])),
        py: pyArea(D, x, y),
      };
    },
    stats() {
      const vs = S.vars.filter(v => v.text.trim());
      if (!vs.length) throw Object.assign(new Error('Put values in an array.'), { soft: true });
      const one = vs.map(v => [v, data([v.id])]), notes = one.flatMap(([, D]) => D.notes);
      return {
        html: table(['Array', 'N', 'Mean ± standard error', 'Mean', 'Standard deviation s', 'Standard error s/√N', 'Smallest', 'Largest'], one.map(([v, D]) => { const n = nameOf(v), s = A.stats(D.out[n]); return [`<b>${esc(n)}</b>`, String(s.N), minus(pm(s.mean, s.sdom)), s.mean, s.s, s.sdom, s.min, s.max]; }))
          + note(['s divides by N − 1. The standard error is the ± on the mean when the same quantity was measured N times.', ...notes]),
        py: pyStats(one),
      };
    },
  };
  let last = null;

  // ---- The same in Python ----
  const pn = A.pyName, lit = x => String(x);
  function pyHead(D, used, more = []) {
    const L = ['import numpy as np', ...more, ''];
    for (const n of used) {
      const v = S.vars.find(o => nameOf(o) === n), U = UNITS[v.u], raw = content(v).raw, keep = D.keep || raw.map((_, i) => i);
      L.push(`${pn(n)} = np.array([${keep.map(i => lit(raw[i])).join(', ')}])${!U ? '' : U.f === 'C' ? ' + 273.15   # °C to K' : ` * ${lit(U.f)}   # ${U.u} to ${U.si}`}`);
    }
    L.push('', '# From a file instead of typing the arrays:', '# import pandas as pd', "# data = pd.read_excel('data.xlsx')      # or: pd.read_csv('data.csv')   with sep=';', decimal=',' for a Danish file",
      '# print(data.columns)                    # the names of the columns', ...used.map(n => `# ${pn(n)} = data['${n}'].to_numpy()`), '');
    return L;
  }
  const pyList = l => new Set(l).size === 1 ? lit(+l[0].toPrecision(12)) : `np.array([${l.map(v => lit(+v.toPrecision(12))).join(', ')}])`;
  function pyFit(D, x, y, dy, r) {
    const a = pn(x), b = pn(y), k = S.rel, ln = k === 'power' || k === 'exp', X_ = k === 'power' || k === 'log' ? `np.log(${a})` : a, L = pyHead(D, [x, y]);
    const clash = n => [a, b].includes(n) ? n + '_fit' : n;
    if (dy) L.push(`d${b} = ${pyList(dy)}   # ± on ${y}`, '');
    if (k === 'prop') {
      const p = clash('a');
      if (dy) L.push(`w = 1 / d${b}**2`, `${p} = np.sum(w * ${a} * ${b}) / np.sum(w * ${a}**2)`, `d_${p} = 1 / np.sqrt(np.sum(w * ${a}**2))`);
      else { L.push(`# ${y} = a*${x}: the best line through (0, 0)`, `${p} = np.sum(${a} * ${b}) / np.sum(${a}**2)`); if (r.nu > 0) L.push(`d_${p} = np.sqrt(np.sum((${b} - ${p} * ${a})**2) / (len(${a}) - 1) / np.sum(${a}**2))`); }
      L.push(`print('slope a =', ${p}${r.nu > 0 || dy ? `, '±', d_${p}` : ''})`);
      return L.join('\n');
    }
    const names = { power: ['alpha', 'lnC'], exp: ['b', 'lnC'], line: ['a', 'b'], log: ['a', 'b'], quad: ['a', 'b', 'c'] }[k].map(clash), deg = names.length - 1;
    const why = { power: `# ${y} = C * ${x}^alpha  gives  ln(${y}) = alpha * ln(${x}) + ln(C): a straight line`, exp: `# ${y} = C * exp(b * ${x})  gives  ln(${y}) = b * ${x} + ln(C): a straight line`, line: `# ${y} = a * ${x} + b`, log: `# ${y} = a * ln(${x}) + b`, quad: `# ${y} = a * ${x}^2 + b * ${x} + c` }[k];
    const w = dy ? `, w=${ln ? `${b} / d${b}` : `1 / d${b}`}${dy && new Set(dy).size === 1 && !ln ? ` * np.ones(len(${a}))` : ''}, cov='unscaled'` : r.nu > 0 ? ', cov=True' : '';
    L.push(why, w ? `(${names.join(', ')}), cov = np.polyfit(${X_}, ${ln ? `np.log(${b})` : b}, ${deg}${w})` : `${names.join(', ')} = np.polyfit(${X_}, ${ln ? `np.log(${b})` : b}, ${deg})`);
    if (w) L.push(`${names.map(n => 'd_' + n).join(', ')} = np.sqrt(np.diag(cov))`);
    const show = (n, label = n) => L.push(`print('${label} =', ${n}${w ? `, '±', d_${n}` : ''})`);
    if (ln) { show(names[0]); L.push(`C = np.exp(${names[1]})`, `print('C =', C${w ? `, '±', C * d_${names[1]}` : ''})`); } else names.forEach(n => show(n));
    const at = { power: `C * x0**${names[0]}`, exp: `C * np.exp(${names[0]} * x0)`, line: `${names[0]} * x0 + ${names[1]}`, log: `${names[0]} * np.log(x0) + ${names[1]}`, quad: `${names[0]} * x0**2 + ${names[1]} * x0 + ${names[2]}` }[k];
    const px = A.number(S.px);
    if (Number.isFinite(px)) { const U = UNITS[byId(S.x).u]; L.push('', `x0 = ${lit(U ? (U.f === 'C' ? px + 273.15 : px * U.f) : px)}   # ${y} when ${x} is this`, `print(${at})`); }
    return L.join('\n');
  }
  const pyKnown = known => Object.entries(known).map(([n, v]) => `${pn(n)} = ${lit(v)}`);
  function pyOwn(D, r, { l, q, right, unknown, known, used }, dy) {
    const L = pyHead(D, used, ['from scipy.optimize import curve_fit']), one = right.length === 1, arg = one ? pn(right[0]) : 'data_in';
    L.push(...pyKnown(known), ...(Object.keys(known).length ? [''] : []));
    if (dy) L.push(`dy = ${pyList(dy)}${new Set(dy).size === 1 ? ` * np.ones(len(${pn(used[0])}))` : ''}`, '');
    L.push(`def model(${[arg, ...unknown.map(pn)].join(', ')}):`, ...(one ? [] : [`    ${right.map(pn).join(', ')} = data_in`]), `    return ${A.py(q)}`, '',
      '# p0: a first guess for each unknown. Change it if the fit goes wrong.',
      `values, cov = curve_fit(model, ${one ? pn(right[0]) : `(${right.map(pn).join(', ')})`}, ${A.py(l)}, p0=[${r.ps.map(p => lit(+p.val.toPrecision(2)) === '0' ? '1' : lit(+p.val.toPrecision(2))).join(', ')}]${dy ? ', sigma=dy, absolute_sigma=True' : ''})`,
      'errors = np.sqrt(np.diag(cov))', `for name, v, dv in zip([${unknown.map(n => `'${n}'`).join(', ')}], values, errors):`, "    print(name, '=', v, '±', dv)");
    return L.join('\n');
  }
  function pyRows(D, eq, known, r, used) {
    const L = pyHead(D, used, r.direct ? [] : ['from scipy.optimize import fsolve']), n = pn(r.name);
    L.push(...pyKnown(known), ...(Object.keys(known).length ? [''] : []));
    if (r.direct) L.push(`${n} = ${A.py(r.direct)}   # one value for every row`);
    else L.push(`# ${eqLine(S.req)}: solved for ${r.name} in every row, starting from a first guess`, `def equation(${n}):`, `    return (${A.py(eq[0])}) - (${A.py(eq[1])})`, `${n} = fsolve(equation, np.full(len(${pn(used[0])}), ${lit(+(r.vals.find(Number.isFinite) ?? 1).toPrecision(2))}))`);
    L.push(`print('${r.name} =', ${n})`, `print('mean =', np.mean(${n}), ' s =', np.std(${n}, ddof=1), ' standard error =', np.std(${n}, ddof=1) / np.sqrt(len(${n})))`);
    return L.join('\n');
  }
  const eqLine = s => s.replace(/\s+/g, ' ').trim();
  function pyArea(D, x, y) {
    const a = pn(x), b = pn(y);
    return [...pyHead(D, [x, y]), `order = np.argsort(${a}, kind='stable')`, `${a}, ${b} = ${a}[order], ${b}[order]`, `pieces = np.diff(${a}) * (${b}[1:] + ${b}[:-1]) / 2   # area of each piece`, `print('area =', np.sum(pieces))`, `print('area up to each point =', np.concatenate([[0], np.cumsum(pieces)]))`, `print('slope at each point =', np.gradient(${b}, ${a}))`].join('\n');
  }
  function pyStats(one) {
    const L = ['import numpy as np', ''];
    one.forEach(([v, D]) => L.push(...pyHead(D, [nameOf(v)]).slice(2, 3)));
    L.push('', `for name, a in [${one.map(([v]) => `('${nameOf(v)}', ${pn(nameOf(v))})`).join(', ')}]:`, '    s = np.std(a, ddof=1)', "    print(name, ': mean =', np.mean(a), ' s =', s, ' standard error =', s / np.sqrt(len(a)))");
    return L.join('\n');
  }

  // ---- Putting it together ----
  function run() {
    status();
    let res;
    try { res = calc[S.mode](); $out.className = 'out-box da-out ok'; }
    catch (e) { res = { html: `<p class="da-p">${esc(e.message)}</p>`, py: '' }; $out.className = `out-box da-out${e.soft ? '' : ' err'}`; if (!(e instanceof Error) || /TypeError|RangeError|ReferenceError/.test(e.name)) console.warn(e); }
    const open = $out.querySelector('.da-cmp')?.open;
    $out.innerHTML = res.html;
    if (open && $out.querySelector('.da-cmp')) $out.querySelector('.da-cmp').open = true;
    $py.textContent = res.py; $('.da-py').hidden = !res.py;
    save(S);
  }
  const all = () => { drawVars(); drawOpts(); run(); };
  function load(x) {
    S = { ...blank(), ...JSON.parse(JSON.stringify({ mode: x.mode, rel: x.rel, eq: x.eq, req: x.req, letters: x.letters || {} })) };
    for (const k in blank()) if (S[k] === undefined) S[k] = blank()[k];
    put(A.read(x.text).cols, 0, x.text);
    if (x.mode) S.mode = x.mode; if (x.rel) S.rel = x.rel;
    const id = n => S.vars.find(v => v.n === n)?.id;
    if (x.x) S.x = id(x.x); if (x.y) S.y = id(x.y);
    S.vars = S.vars.filter(v => v.text.trim() || S.vars.length < 2);
    all();
  }
  // Text from elsewhere: its arrays replace what is here. False when there are none in it.
  function take(t) {
    const r = A.read(t); if (!r.cols.length) return false;
    S = blank(); put(r.cols, 0, t); S.vars = S.vars.filter((v, i) => v.text.trim() || i < 2); all();
    return true;
  }

  let timer = 0;
  const later = () => { clearTimeout(timer); timer = setTimeout(run, 180); };
  el.addEventListener('paste', e => {
    const t = e.target.closest('.da-vars textarea'); if (!t) return;
    const s = e.clipboardData?.getData('text/plain') || '', r = A.read(s);
    const part = t.value.trim() && t.selectionEnd - t.selectionStart < t.value.trim().length;
    if (!r.cols.length || (r.cols.length === 1 && !r.cols[0].name && part)) return;   // a few numbers added to a list
    e.preventDefault();
    put(r.cols, S.vars.findIndex(v => v.id === Number(t.closest('.da-var').dataset.id)), s);
    all();
    if (r.notes.length) $out.insertAdjacentHTML('afterbegin', note(r.notes.map(esc)));
  });
  el.addEventListener('input', e => {
    const t = e.target, v = t.closest('.da-var');
    if (v) { byId(v.dataset.id)[t.dataset.f] = t.value; if (t.dataset.f === 'n') { drawOpts(); } else if (t.dataset.f === 'text' && (S.mode === 'rows' || S.rel === 'own')) drawLetters(S.mode === 'rows' ? S.req : S.eq); later(); return; }
    if (t.dataset.l) { S.letters[t.dataset.l] = t.value; later(); return; }
    if (t.dataset.s && t.matches('input')) { S[t.dataset.s] = t.value; if (t.dataset.s === 'eq' || t.dataset.s === 'req') drawLetters(t.value); later(); }
  });
  el.addEventListener('change', e => {
    const t = e.target, box = t.closest('.da-var');
    if (box && t.dataset.f === 'text') {
      const r = A.read(t.value);
      if (r.cols.length > 1 || r.cols[0]?.name) { put(r.cols, S.vars.findIndex(v => v.id === Number(box.dataset.id)), t.value); all(); }
      return;
    }
    if (t.id === 'da-tpl' && t.value !== '') {
      // The formula, with its x and y replaced by the names of the arrays
      const [, eq, y, x, set = {}] = relations[t.value], a = X(), b = Y(), ren = n => n === x ? a : n === y ? b : (n === a || n === b) ? n + '0' : n;
      S.eq = eq.replace(/[\p{L}_][\p{L}\p{N}_]*/gu, n => n === 'pi' || /^(sqrt|exp|ln|sin|cos)$/.test(n) ? n : ren(n));
      for (const [n] of eq.matchAll(/[\p{L}_][\p{L}\p{N}_]*/gu)) delete S.letters[ren(n)];
      for (const n in set) S.letters[ren(n)] = String(set[n]);
      drawOpts(); run(); $opts.querySelector('#da-eq').focus({ preventScroll: true }); return;
    }
    if (t.matches('select[data-s]')) {
      const k = t.dataset.s;
      if (k === 'x' || k === 'y') { const o = k === 'x' ? 'y' : 'x', was = S[k]; S[k] = Number(t.value); if (S[o] === S[k]) S[o] = was; } else S[k] = t.value;
      drawOpts(); run(); $opts.querySelector(`#da-${k}`)?.focus({ preventScroll: true });
    }
  });
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.ex) load(examples[d.ex]);
    else if (d.mode) { S.mode = d.mode; drawOpts(); run(); }
    else if (d.use) { S.rel = d.use; drawOpts(); run(); }
    else if (d.const) { S.letters[d.const] = String(+constant(d.const).toPrecision(9)); drawLetters(S.mode === 'rows' ? S.req : S.eq, true); run(); }
    else if (d.do === 'clear') { S = blank(); all(); $vars.querySelector('textarea').focus({ preventScroll: true }); }
    else if (d.do === 'add') { S.vars.push({ id: Math.max(...S.vars.map(v => v.id)) + 1, n: '', text: '', u: '' }); all(); $vars.lastElementChild.querySelector('textarea').focus({ preventScroll: true }); }
    else if (d.do === 'del') { const id = Number(b.closest('.da-var').dataset.id); S.vars = S.vars.filter(v => v.id !== id); while (S.vars.length < 1) S.vars.push(blank().vars[0]); all(); }
    else if (d.do === 'keep' && last) { put([{ name: last.name, unit: '', vals: last.vals.map(v => +v.toPrecision(12)), bad: [] }], S.vars.length); S.mode = 'fit'; all(); }
    else if (d.do === 'copy') {
      const s = $py.textContent, done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy the code'; }, 1500); };
      const old = () => { getSelection().selectAllChildren($py); try { if (document.execCommand('copy')) done(); } catch {} };
      navigator.clipboard?.writeText ? navigator.clipboard.writeText(s).then(done, old) : old();
    }
  });
  // The values of the dot under the pointer, below the plot
  el.addEventListener('pointerover', e => {
    const c = el.querySelector('.da-plot figcaption'); if (!c) return;
    const h = e.target.closest?.('.da-plot .h');
    c.textContent = h ? h.dataset.tip : c.dataset.rest;
  });

  all();
  if (A.inbox) { const t = A.inbox; A.inbox = null; take(t); }
  return { take, example: (i = 0) => load(examples[i]), recalc: run, stop: () => clearTimeout(timer) };
};
