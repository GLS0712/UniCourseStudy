// Solver: calculators that pick the formula from the values you fill in and leave blank, with units on the
// inputs, plus constants, a unit converter and a Danish-English glossary. A switch at the top shows the
// course's Python code instead (the Code tool), so you can still read, change and run it during the exam.
// Settings in courses/courses.js:
//   solver      Which entry of SOLVERS to use. The data file sets SOLVERS['<id>'] = {html, init, redraw, code}:
//               html is the page, init(hooks) starts it and returns a function that stops it, redraw() redraws the
//               plots, and code maps each topic to its Python files.
//   library     Optional: which entry of CODELIBS to show in the Python code view (and link to from each topic).
//   compendium  Optional: which entry of COMPENDIA to link to. Topics and calculators get buttons that open it at
//               the section that explains them (from SOLVERS[...].cmp and the formula cards' cmp).
//   formulas    Optional: which entry of FORMULAS to add as extra calculators (see features/solver/formulas.js),
//               each in its topic, with buttons for its compendium sections and its Python functions.
//   pyodide     Optional: where Python is loaded from (see features/code/code.js).
// The address #<course>/<tab>/code opens the code view, and #<course>/<tab>/<file>:<line> opens it at that line.
const SOLVERS = {};
FEATURES.solver = {
  label: 'Solver',
  mount(el, { course, config, store, esc }) {
    const S = SOLVERS[config.solver];
    if (!S) throw new Error(`No solver called "${config.solver}" was loaded. Check "solver" and "scripts" in courses/courses.js.`);
    const LIB = config.library && typeof CODELIBS != 'undefined' ? CODELIBS[config.library] : null;
    const saved = store.load() || {};
    const save = () => store.save(saved);
    const [c, tab, deep = ''] = decodeURIComponent(location.hash.slice(1)).split('/');
    const deepCode = LIB && (deep === 'code' || /\.py(:\d+)?$/.test(deep));
    let keepLine = deepCode && deep !== 'code';   // leave #.../file.py:line in the address until you switch

    el.innerHTML = `${LIB ? `<div class="sv-bar">
  <div class="sv-seg" role="group" aria-label="View"><button type="button" data-v="solver">Solver</button><button type="button" data-v="code">Python code</button></div>
  <p id="sv-hint"></p></div>` : ''}
<div class="sv" id="sv-solver">${S.html}</div>
<div id="sv-code" hidden></div>`;
    const solverEl = el.querySelector('#sv-solver'), codeEl = el.querySelector('#sv-code');

    // ---- Links: the compendium section that explains a topic or calculator, and its Python functions ----
    const CODE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>';
    const BOOK_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/></svg>';
    const CMP = config.compendium && typeof COMPENDIA != 'undefined' ? COMPENDIA[config.compendium] : null;
    const secLabel = id => { const x = CMP?.sections[id]; return x ? (x[0] ? x[0] + ' ' : '') + x[1] : ''; };
    const cmpButtons = (ids = []) => CMP ? ids.filter(id => CMP.sections[id]).map(id =>
      `<button type="button" class="ref-cmp" data-cmp="${esc(id)}" title="Open the compendium at ${esc(secLabel(id))}">${BOOK_IC}${esc(secLabel(id))}</button>`).join('') : '';
    const pyButtons = (fns = []) => LIB ? fns.map(x => x.split(':')).filter(([f, fn]) => LIB.files.some(l => l.name === f && l.source.includes(`def ${fn}(`))).map(([f, fn]) =>
      `<button type="button" class="ref-py" data-file="${esc(f)}" data-fn="${esc(fn)}" title="Show ${esc(fn)} in ${esc(f)}">${CODE_IC}${esc(fn)}</button>`).join('') : '';
    // Existing cards: S.cmp.cards is a list of [start of the card's title, [section ids]].
    if (CMP && S.cmp?.cards) solverEl.querySelectorAll('.card').forEach(card => {
      const t = card.querySelector('.card-title')?.textContent.trim() || '';
      const hit = S.cmp.cards.find(([start]) => t.startsWith(start));
      const b = hit && cmpButtons(hit[1]);
      if (b) card.querySelector('.card-head').insertAdjacentHTML('beforeend', `<div class="card-refs">${b}</div>`);
    });

    // ---- Formula cards: fill in what you know, the rest is calculated ----
    const FD = config.formulas && typeof FORMULAS != 'undefined' ? FORMULAS[config.formulas] : null;
    const runs = [];
    if (FD) {
      const byMod = {};
      for (const card of FD.cards) (byMod[card.mod] ||= []).push(card);
      for (const [mod, list] of Object.entries(byMod)) {
        const m = solverEl.querySelector(`#${CSS.escape(mod)}`); if (!m) continue;
        const compiled = list.map(card => FormulaCards.compile(card, FD.scope));
        m.insertAdjacentHTML('beforeend', `<div class="fc-sec"><h2 class="fc-h">Formula calculators <span>Fill in what the question gives; every blank that can be found is calculated as you type.</span></h2>
<div class="grid-2">${compiled.map(C => FormulaCards.html(C.card, C, esc)).join('')}</div></div>`);
        for (const C of compiled) {
          const cardEl = m.querySelector(`#fc-${CSS.escape(C.card.id)}`);
          cardEl.querySelector('.fc-refs').innerHTML = cmpButtons(C.card.cmp);
          const py = pyButtons(C.card.py), n = (py.match(/class="ref-py"/g) || []).length;
          if (n) cardEl.querySelector('.fc-py').innerHTML = `<details><summary>Python: ${n} function${n > 1 ? 's' : ''} this calculates</summary><div>${py}</div></details>`;
          runs.push(FormulaCards.attach(cardEl, C, esc, () => FD.scope().g));
        }
      }
      S.search?.(FD.cards.map(card => ({
        title: card.title, tags: `formula calculator ${Object.values(card.v).map(x => x.split('|').slice(0, 2).join(' ')).join(' ')} ${(card.py || []).map(x => x.split(':')[1]).join(' ')}`,
        mod: card.mod, cat: 'Calculator',
        action: () => {
          solverEl.querySelector(`.nav-btn[data-mod="${CSS.escape(card.mod)}"]`)?.click();
          const c = solverEl.querySelector(`#fc-${CSS.escape(card.id)}`);
          if (c) { c.scrollIntoView({ block: 'start', behavior: 'smooth' }); c.classList.remove('flash'); void c.offsetWidth; c.classList.add('flash'); c.querySelector('input')?.focus({ preventScroll: true }); }
        },
      })));
    }

    // ---- Buttons in each topic's header: its compendium chapters and its Python files ----
    solverEl.querySelectorAll('.module').forEach(m => {
      const head = m.querySelector('.mod-header'); if (!head) return;
      const side = document.createElement('div');
      side.className = 'mod-side';
      const badge = head.querySelector('.mod-lectures');
      if (badge) side.append(badge);
      const book = cmpButtons(S.cmp?.modules?.[m.id]);
      if (book) side.insertAdjacentHTML('beforeend', `<div class="mod-cmp">${book}</div>`);
      const files = LIB ? (S.code?.[m.id] || []).filter(f => LIB.files.some(x => x.name === f)) : [];
      if (files.length) side.insertAdjacentHTML('beforeend', `<div class="mod-code">${files.map(f =>
        `<button type="button" data-file="${esc(f)}" title="Show ${esc(f)} in the Python code view">${CODE_IC}${esc(f)}</button>`).join('')}</div>`);
      if (side.children.length) head.append(side);
    });
    solverEl.addEventListener('click', e => {
      const c = e.target.closest('button[data-cmp]');
      if (c && CMP) { FEATURES.compendium.open(CMP, c.dataset.cmp, `${CMP.title} · ${secLabel(c.dataset.cmp)}`); return; }
      const b = e.target.closest('.mod-code button, .ref-py');
      if (b) view('code', b.dataset.file, b.dataset.fn);
    });
    // The sidebar's g changes the formula cards' results too.
    solverEl.querySelector('#globalG')?.addEventListener('change', () => runs.forEach(r => r()));

    // ---- The solver itself ----
    const stopSolver = S.init({
      module: saved.module,
      g: saved.g,
      switched: id => { saved.module = id; save(); },
      gChanged: g => { saved.g = g; save(); },
      scrollTop: () => { if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); },
    });

    // ---- Solver / Python code switch ----
    let codeStop = null;
    const codeStore = {
      key: config.codeStorageKey || `ucs:${course.id}:code`,
      load() { try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; } },
      save(v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch {} },
    };
    function view(v, file, fn) {
      if (!LIB) v = 'solver';
      const code = v === 'code';
      if (code && !codeEl.firstChild) {
        // The code view reads the file and line to open from the address, like the Code tab did.
        codeStop = FEATURES.code.mount(codeEl, { course, config, store: codeStore, esc });
      }
      if (code && file) {
        const s = codeEl.querySelector(`#cfiles details[data-f="${CSS.escape(file)}"] summary`);
        if (s) s.click();
        // A function: its button in the file list jumps to its line.
        const f = fn && [...codeEl.querySelectorAll(`#cfiles button[data-f="${CSS.escape(file)}"]`)].find(x => x.textContent === fn);
        if (f) f.click();
      }
      solverEl.hidden = code; codeEl.hidden = !code;
      el.querySelectorAll('.sv-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      const hint = el.querySelector('#sv-hint');
      if (hint) hint.textContent = code
        ? 'The course\'s Python files. Search, read and run them, or use Edit a copy to change a function for the question.'
        : 'Fill in what the question gives and leave the unknowns blank: the solver picks the formula. Units can be changed next to each value.';
      saved.view = v; save();
      // Keep the address in step without reloading the tab.
      const want = `#${encodeURIComponent(course.id)}/${encodeURIComponent(tab || config.id || 'solver')}${code ? '/code' : ''}`;
      if (keepLine && code && !file) keepLine = false;
      else if (c === course.id && tab && location.hash !== want) history.replaceState(null, '', want);
      if (!code) S.redraw?.();
      if (file || (code && deepCode)) el.scrollIntoView({ block: 'start' });
    }
    el.querySelector('.sv-seg')?.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) view(b.dataset.v); });
    view(deepCode ? 'code' : saved.view || 'solver');

    return () => {
      try { stopSolver?.(); } catch {}
      try { codeStop?.(); } catch {}
    };
  },
};
