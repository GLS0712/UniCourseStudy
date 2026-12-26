// Spreadsheet: a course's Excel workbook, shown in the page and recalculated as you type, with a button that
// opens the real .xlsx in Excel.
// Settings in the course's course.js:
//   sheet  Which entry of SHEETS to use. The data file is made from the .xlsx by scripts/build-sheet.py
//          (npm run build-sheet), and sets SHEETS['<id>'] = {file, sha256, styles, sheets}.
// Cells with a yellow fill and a number (or nothing) in them are inputs you can type in; every cell with a
// formula is worked out again from them, with the same formulas as in Excel. What you type is saved in the
// browser; "Reset sheet" goes back to the values in the file. The .xlsx itself is never changed.
FEATURES.sheet = {
  label: 'Spreadsheet',
  INPUT_FILL: '#fff9c4',

  // --- Formulas: a small Excel formula engine, enough for calculator sheets --------------------------------
  // compile('B6+B7*B9^2') gives {refs, run(get)}: refs are the cells it reads, and run(get) works it out,
  // where get('B6') returns a cell's value (number, text or null for empty). Errors come back as '#DIV/0!' etc.
  compile(src) {
    const toks = [], re = /\s*(?:(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)|"((?:[^"]|"")*)"|(\$?[A-Z]{1,3}\$?\d+)(?![\w(])|([A-Z][A-Z0-9.]*)\s*\(|(TRUE|FALSE)\b|(<=|>=|<>|[-+*/^&=<>(),:%]))/gy;
    let m, at = 0;
    while (at < src.length) {
      re.lastIndex = at;
      if (!(m = re.exec(src)) || m[0].length === 0) { if (!src.slice(at).trim()) break; throw new Error(`Can't read formula "${src}" at "${src.slice(at)}"`); }
      at = re.lastIndex;
      if (m[1] !== undefined) toks.push({ t: 'num', v: parseFloat(m[1]) });
      else if (m[2] !== undefined) toks.push({ t: 'str', v: m[2].replace(/""/g, '"') });
      else if (m[3] !== undefined) toks.push({ t: 'ref', v: m[3].replace(/\$/g, '') });
      else if (m[4] !== undefined) toks.push({ t: 'fn', v: m[4] });
      else if (m[5] !== undefined) toks.push({ t: 'bool', v: m[5] === 'TRUE' });
      else toks.push({ t: 'op', v: m[6] });
    }
    let i = 0;
    const refs = new Set();
    const peek = v => toks[i] && toks[i].t === 'op' && toks[i].v === v;
    const eat = v => { if (!peek(v)) throw new Error(`Expected "${v}" in formula "${src}"`); i++; };
    const ERR = e => { throw { xl: e }; };
    const num = x => {
      if (x === null || x === undefined || x === '') return 0;
      if (typeof x === 'boolean') return +x;
      if (typeof x === 'number') return x;
      const n = Number(String(x).replace(',', '.'));
      return Number.isFinite(n) && String(x).trim() ? n : ERR('#VALUE!');
    };
    const ok = n => Number.isFinite(n) ? n : ERR('#NUM!');
    // Lists for functions such as AVERAGE: numbers only from ranges (Excel skips text and empty cells there).
    const nums = args => args.flatMap(a => a.range ? a.range.filter(v => typeof v === 'number') : [num(a)]);
    const FN = {
      ABS: a => Math.abs(num(a[0])), SQRT: a => num(a[0]) < 0 ? ERR('#NUM!') : Math.sqrt(num(a[0])), PI: () => Math.PI,
      SIN: a => Math.sin(num(a[0])), COS: a => Math.cos(num(a[0])), TAN: a => Math.tan(num(a[0])),
      ASIN: a => ok(Math.asin(num(a[0]))), ACOS: a => ok(Math.acos(num(a[0]))), ATAN: a => Math.atan(num(a[0])),
      ATAN2: a => Math.atan2(num(a[1]), num(a[0])),
      RADIANS: a => num(a[0]) * Math.PI / 180, DEGREES: a => num(a[0]) * 180 / Math.PI,
      EXP: a => ok(Math.exp(num(a[0]))), LN: a => num(a[0]) > 0 ? Math.log(num(a[0])) : ERR('#NUM!'),
      LOG10: a => num(a[0]) > 0 ? Math.log10(num(a[0])) : ERR('#NUM!'),
      LOG: a => num(a[0]) > 0 ? Math.log(num(a[0])) / Math.log(a.length > 1 ? num(a[1]) : 10) : ERR('#NUM!'),
      POWER: a => ok(num(a[0]) ** num(a[1])), SIGN: a => Math.sign(num(a[0])),
      ROUND: a => { const p = 10 ** num(a[1] ?? 0); return Math.round(num(a[0]) * p) / p; },
      SUM: a => nums(a).reduce((s, x) => s + x, 0),
      MIN: a => nums(a).length ? Math.min(...nums(a)) : 0, MAX: a => nums(a).length ? Math.max(...nums(a)) : 0,
      COUNT: a => nums(a).length,
      AVERAGE: a => { const v = nums(a); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : ERR('#DIV/0!'); },
      STDEV: a => {
        const v = nums(a), n = v.length; if (n < 2) ERR('#DIV/0!');
        const mean = v.reduce((s, x) => s + x, 0) / n;
        return Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1));
      },
    };
    FN['STDEV.S'] = FN.STDEV;
    const cmp = (op, a, b) => {
      // Excel compares numbers with numbers and text with text (case-insensitive); empty counts as 0 or "".
      if (a === null) a = typeof b === 'string' ? '' : 0;
      if (b === null) b = typeof a === 'string' ? '' : 0;
      if (typeof a === 'string' && typeof b === 'string') { a = a.toLowerCase(); b = b.toLowerCase(); }
      else if (typeof a === 'string' || typeof b === 'string') return op === '<>';
      return { '=': a === b, '<>': a !== b, '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[op];
    };
    // Grammar, loosest first: comparison, &, + -, * /, ^, unary - +, %, then values.
    const binary = (next, ops, f) => () => {
      let l = next();
      while (toks[i] && toks[i].t === 'op' && ops.includes(toks[i].v)) {
        const op = toks[i++].v, r = next(), L = l;
        l = get => f(op, L(get), r(get));
      }
      return l;
    };
    const atom = () => {
      const t = toks[i++];
      if (!t) throw new Error(`Formula "${src}" ends too soon`);
      if (t.t === 'num' || t.t === 'str' || t.t === 'bool') return () => t.v;
      if (t.t === 'ref') {
        if (peek(':')) {
          i++;
          const to = toks[i++];
          if (!to || to.t !== 'ref') throw new Error(`Bad range in formula "${src}"`);
          const cells = FEATURES.sheet.range(t.v, to.v);
          cells.forEach(c => refs.add(c));
          return get => ({ range: cells.map(get) });
        }
        refs.add(t.v);
        return get => get(t.v);
      }
      if (t.t === 'fn') {
        const name = t.v, args = [];
        if (!peek(')')) { args.push(expr()); while (peek(',')) { i++; args.push(expr()); } }
        eat(')');
        if (name === 'IF') return get => {
          const c = args[0](get);
          return (typeof c === 'string' ? ERR('#VALUE!') : num(c)) ? (args[1] ? args[1](get) : true) : (args[2] ? args[2](get) : false);
        };
        const f = FN[name];
        return get => f ? f(args.map(a => a(get))) : ERR('#NAME?');
      }
      if (t.v === '(') { const e = expr(); eat(')'); return e; }
      if (t.v === '-' || t.v === '+') { const e = postfix(); return t.v === '-' ? get => -num(e(get)) : get => num(e(get)); }
      throw new Error(`Unexpected "${t.v}" in formula "${src}"`);
    };
    const postfix = () => { let e = atom(); while (peek('%')) { i++; const E = e; e = get => num(E(get)) / 100; } return e; };
    const pow = binary(postfix, ['^'], (op, a, b) => ok(num(a) ** num(b)));
    const mul = binary(pow, ['*', '/'], (op, a, b) => op === '*' ? num(a) * num(b) : num(b) === 0 ? ERR('#DIV/0!') : num(a) / num(b));
    const add = binary(mul, ['+', '-'], (op, a, b) => op === '+' ? num(a) + num(b) : num(a) - num(b));
    const cat = binary(add, ['&'], (op, a, b) => FEATURES.sheet.format(a) + FEATURES.sheet.format(b));
    const expr = binary(cat, ['=', '<>', '<', '>', '<=', '>='], cmp);
    const top = expr();
    if (i < toks.length) throw new Error(`Unexpected "${toks[i].v}" in formula "${src}"`);
    return {
      refs: [...refs],
      run(get) {
        try {
          const v = top(get);
          if (v && v.range) return '#VALUE!';
          return typeof v === 'number' && !Number.isFinite(v) ? '#NUM!' : v;
        } catch (e) { if (e && e.xl) return e.xl; throw e; }
      },
    };
  },

  // 'B26', 'B31' -> ['B26', ..., 'B31'] (any rectangle).
  range(a, b) {
    const [c1, r1] = this.split(a), [c2, r2] = this.split(b), out = [];
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++)
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) out.push(this.name(c, r));
    return out;
  },
  split(ref) {
    const [, l, n] = ref.match(/^([A-Z]+)(\d+)$/);
    return [[...l].reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0), +n];
  },
  name(c, r) { let s = ''; for (; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + (c - 1) % 26) + s; return s + r; },

  // Show a value the way Excel does with the cell's number format (General, 0.000, 0.00E+00, @).
  format(v, nf) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v !== 'number') return String(v);
    let m;
    if (nf && (m = nf.match(/^0(?:\.(0+))?$/))) return v.toFixed(m[1] ? m[1].length : 0);
    if (nf && (m = nf.match(/^0(?:\.(0+))?E\+0+$/i))) return this.exp(v.toExponential(m[1] ? m[1].length : 0));
    if (v === 0) return '0';
    const a = Math.abs(v);
    if (a >= 1e11 || a < 1e-9) return this.exp(v.toExponential(5).replace(/\.?0+e/, 'e'));
    return String(Number(v.toPrecision(10)));
  },
  exp: s => s.replace(/e([+-])(\d+)$/, (_, sg, d) => 'E' + sg + d.padStart(2, '0')),

  // Work out every formula cell of a sheet. vals: the cell values to start from (inputs and text).
  calc(sheet, vals) {
    const out = {}, busy = new Set();
    const get = ref => {
      if (ref in out) return out[ref];
      const c = sheet.cells[ref];
      if (!c || !c.f) return vals[ref] ?? null;
      if (busy.has(ref)) return '#REF!'; // a circular reference
      busy.add(ref);
      c.fx ||= this.compile(c.f);
      out[ref] = c.fx.run(get);
      busy.delete(ref);
      return out[ref];
    };
    for (const ref in sheet.cells) if (sheet.cells[ref].f) get(ref);
    return out;
  },

  // --- The tab ------------------------------------------------------------------------------------------
  mount(el, { config, store, esc }) {
    const book = typeof SHEETS != 'undefined' && SHEETS[config.sheet];
    if (!book) throw new Error(`No spreadsheet called "${config.sheet}" was loaded. Check "sheet" and "scripts" in the course's course.js.`);
    const S = this, saved = store.load() || {};
    saved.inputs ||= {};
    const fileName = book.file.split('/').pop();
    const title = s => s.name.replace(/^(\d+)_/, '$1 ').replace(/_/g, ' ');
    const isInput = (sheet, ref) => {
      const c = sheet.cells[ref];
      return c && !c.f && book.styles[c.s].bg === S.INPUT_FILL && (c.v === undefined || typeof c.v === 'number');
    };
    let cur = Math.min(Math.max(0, saved.sheet | 0), book.sheets.length - 1);

    el.innerHTML = `<div class="xl">
<div class="xl-head">
  <p>Fill in the <mark class="in">yellow</mark> cells; the <mark class="out">green</mark> ones are worked out as you type, with the same formulas as the Excel file. Click a cell to see its formula.</p>
  <div class="xl-act">
    <button class="btn" id="xl-reset" title="Put this sheet's yellow cells back to the values in the file">Reset sheet</button>
    <a class="btn main" href="${esc(book.file)}" download="${esc(fileName)}" title="${esc(fileName)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h11l5 5v13H4zM14 3v6h6M8 12l4 6M12 12l-4 6"/></svg>Open in Excel</a>
  </div>
</div>
<div class="xl-tabs" role="tablist" aria-label="Sheets">${book.sheets.map((s, i) => `<button role="tab" data-i="${i}">${esc(title(s))}</button>`).join('')}</div>
<div class="xl-bar"><span class="nm" aria-label="Cell"></span><span class="fx">fx</span><code class="f"></code></div>
<div class="xl-grid"></div>
</div>`;
    const grid = el.querySelector('.xl-grid'), bar = el.querySelector('.xl-bar');
    const save = () => store.save(saved);

    // Pixels from Excel's units: a column width in characters, a row height in points.
    const colPx = w => Math.round(w * 7 + 5), ptPx = p => Math.round(p * 4 / 3);
    const border = v => { if (!v) return ''; const [st, c] = v.split(' '); return `${st === 'thin' || st === 'hair' ? 1 : st === 'thick' ? 3 : 2}px ${st === 'dashed' || st === 'dotted' ? st : st === 'double' ? 'double' : 'solid'} ${c || '#000'}`; };
    const css = st => [
      st.bg && `background:${st.bg}`, st.fg && `color:${st.fg}`, st.b && 'font-weight:700', st.i && 'font-style:italic',
      `font-size:${ptPx(st.sz || 11)}px`, st.al && `text-align:${st.al}`, st.wrap && 'white-space:normal',
      st.bl && `border-left:${border(st.bl)}`, st.br && `border-right:${border(st.br)}`,
      st.bt && `border-top:${border(st.bt)}`, st.bb && `border-bottom:${border(st.bb)}`,
    ].filter(Boolean).join(';');

    let sheet, vals, res, sel = null;
    function values() {
      // Inputs: what you typed (saved per sheet), else the file's own values.
      const mine = saved.inputs[sheet.name] || {};
      vals = {};
      for (const [ref, c] of Object.entries(sheet.cells)) if (!c.f && c.v !== undefined) vals[ref] = c.v;
      for (const [ref, v] of Object.entries(mine)) if (isInput(sheet, ref)) vals[ref] = v;
    }
    function show(i) {
      cur = i; saved.sheet = i; save();
      sheet = book.sheets[i];
      el.querySelectorAll('.xl-tabs button').forEach(b => b.setAttribute('aria-selected', +b.dataset.i === i));
      values();
      res = S.calc(sheet, vals);
      const ncol = sheet.cols.length;
      const cover = new Set(), span = {};
      for (const m of sheet.merges) {
        const [a, b] = m.split(':'), [c1, r1] = S.split(a), [c2, r2] = S.split(b);
        span[a] = [c2 - c1 + 1, r2 - r1 + 1];
        for (const ref of S.range(a, b)) if (ref !== a) cover.add(ref);
      }
      let h = `<table style="width:${40 + sheet.cols.reduce((t, w) => t + colPx(w), 0)}px"><colgroup><col class="rh">${sheet.cols.map(w => `<col style="width:${colPx(w)}px">`).join('')}</colgroup>`;
      h += `<thead><tr><th class="corner"></th>${sheet.cols.map((_, c) => `<th>${S.name(c + 1, '')}</th>`).join('')}</tr></thead><tbody>`;
      for (let r = 1; r <= sheet.rows; r++) {
        const ht = sheet.heights[r];
        h += `<tr${ht ? ` style="height:${ptPx(ht)}px"` : ''}><th>${r}</th>`;
        for (let c = 1; c <= ncol; c++) {
          const ref = S.name(c, r);
          if (cover.has(ref)) continue;
          const cell = sheet.cells[ref], st = cell ? book.styles[cell.s] : {};
          const sp = span[ref] ? `${span[ref][0] > 1 ? ` colspan="${span[ref][0]}"` : ''}${span[ref][1] > 1 ? ` rowspan="${span[ref][1]}"` : ''}` : '';
          const cls = cell?.f ? 'res' : isInput(sheet, ref) ? 'inp' : '';
          h += `<td data-ref="${ref}"${sp}${cls ? ` class="${cls}"` : ''} style="${css(st)}">`;
          if (cls === 'inp') h += `<input value="${esc(vals[ref] ?? '')}" inputmode="decimal" aria-label="${esc(ref)}" spellcheck="false">`;
          else {
            // Text runs on over the empty cells to its right, as in Excel.
            let room = 0;
            if (!span[ref] && !st.wrap && cell && typeof (cell.f ? res[ref] : vals[ref]) === 'string' && st.al !== 'right' && st.al !== 'center')
              for (let k = c + 1; k <= ncol; k++) { const n = S.name(k, r); if (cover.has(n) || span[n] || (sheet.cells[n] && (sheet.cells[n].v !== undefined || sheet.cells[n].f))) break; room += colPx(sheet.cols[k - 1]); }
            const text = esc(S.format(cell?.f ? res[ref] : vals[ref], st.nf));
            const link = typeof vals[ref] === 'string' && vals[ref].match(/^Faneblad (\d+)\b/);
            const inner = link && book.sheets[link[1] - 1] ? `<button class="go" data-go="${link[1] - 1}" title="Go to sheet ${esc(title(book.sheets[link[1] - 1]))}">${text}</button>` : text;
            h += room ? `<span class="run" style="width:${colPx(sheet.cols[c - 1]) + room - 8}px">${inner}</span>` : inner;
          }
          h += '</td>';
        }
        h += '</tr>';
      }
      grid.innerHTML = h + '</tbody></table>';
      select(sel && sheet.cells[sel] ? sel : null);
    }
    function update() {
      res = S.calc(sheet, vals);
      for (const ref in res) {
        const td = grid.querySelector(`td[data-ref="${ref}"]`);
        if (td) td.textContent = S.format(res[ref], book.styles[sheet.cells[ref].s].nf);
      }
      if (sel) select(sel);
    }
    function select(ref) {
      grid.querySelectorAll('.sel,.prec').forEach(x => x.classList.remove('sel', 'prec'));
      sel = ref;
      const cell = ref && sheet.cells[ref];
      bar.querySelector('.nm').textContent = ref || '';
      bar.querySelector('.f').textContent = !ref ? '' : cell?.f ? '=' + cell.f : S.format(vals[ref], cell ? book.styles[cell.s].nf : '');
      if (!ref) return;
      grid.querySelector(`td[data-ref="${ref}"]`)?.classList.add('sel');
      if (cell?.f) for (const p of (cell.fx ||= S.compile(cell.f)).refs) grid.querySelector(`td[data-ref="${p}"]`)?.classList.add('prec');
    }

    el.querySelector('.xl-tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { sel = null; show(+b.dataset.i); } });
    grid.addEventListener('click', e => {
      const go = e.target.closest('.go');
      if (go) { sel = null; show(+go.dataset.go); el.querySelector('.xl-tabs').scrollIntoView({ block: 'nearest' }); return; }
      const td = e.target.closest('td'); if (td) select(td.dataset.ref);
    });
    grid.addEventListener('focusin', e => { const td = e.target.closest('td'); if (td) select(td.dataset.ref); });
    grid.addEventListener('input', e => {
      const ref = e.target.closest('td').dataset.ref, t = e.target.value.trim();
      const n = Number(t.replace(',', '.').replace(/[·×]\s*10\^?/, 'e'));
      vals[ref] = t === '' ? null : Number.isFinite(n) ? n : t;
      (saved.inputs[sheet.name] ||= {})[ref] = vals[ref];
      save();
      update();
    });
    // Enter moves to the next yellow cell, as in Excel.
    grid.addEventListener('keydown', e => {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      const all = [...grid.querySelectorAll('input')], k = all.indexOf(e.target);
      all[(k + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
    });
    el.querySelector('#xl-reset').addEventListener('click', () => { delete saved.inputs[sheet.name]; save(); show(cur); });
    show(cur);
  },
};
