// Solver: calculators that pick the formula from the values you fill in and leave blank, with units on the
// inputs, plus constants, a unit converter and a Danish-English glossary. A switch at the top shows the
// course's Python code instead (the Code tool), so you can still read, change and run it during the exam.
// Settings in the course's course.js:
//   solver      Which entry of SOLVERS to use. The data file sets SOLVERS['<id>'] = {html, init, redraw, code}:
//               html is the page, init(hooks) starts it and returns a function that stops it, redraw() redraws the
//               plots, and code maps each topic to its Python files.
//   library     Optional: which entry of CODELIBS to show in the Python code view (and link to from each topic).
//   compendium  Optional: which entry of COMPENDIA to link to. Topics and calculators get buttons that open it at
//               the section that explains them (from SOLVERS[...].cmp and the formula cards' cmp).
//   formulas    Optional: which entry of FORMULAS to add as extra calculators (see features/solver/formulas.js),
//               each in its topic, with buttons for its compendium sections and its Python functions.
//   (SOLVERS[...].layout groups the boxes of long cards, { card id or data-card key: { groups, ... } }: the values of
//               one object in one row, results apart from what you fill in. The format is in features/solver/formulas.js,
//               under layout; in the course's own cards the names are input ids.)
//   (SOLVERS[...].picks gives number inputs of the course's own cards a menu of choices, { inputId: { list, when } }:
//               list is as in a formula card's pick, or the name of one in FORMULAS[...].picks; when: [selectId, value]
//               uses the menu only while that select has that value. SOLVERS[...].recalc(id) works the card out again.)
//   (SOLVERS[...].arrays: the settings of the Data arrays calculator, features/solver/arrays.js. It goes in the card
//               whose data-card key is arrays.card, at the element with data-arrays, and gets a button in the bar.)
//   lookup      Optional: which entry of LOOKUPS to use for the Formula lookup view (see features/solver/lookup.js).
//   pyodide     Optional: where Python is loaded from (see features/code/code.js).
// The address #<course>/<tab>/lookup opens the formula lookup, #<course>/<tab>/code opens the code view, and #<course>/<tab>/<file>:<line> opens it at that line.
// #<course>/<tab>/<calculator> opens the solver at a calculator (a formula card's id or a card's data-card key) or a
// topic (mod-...): the compendium's "Solver:" links under its formula boxes go there.
// The ± Uncertainties switch in the bar shows a σ box next to the inputs (class unc-on on the solver), and the
// results then carry their propagated uncertainty. The formula cards do this themselves (features/solver/formulas.js);
// the course's own cards are told with SOLVERS[...].uncertainty(on). The choice is remembered.
// A course without uncertainties sets SOLVERS[...].uncertainty to false, and the switch is left out.
// Optional: SOLVERS[...].tests() returns a list of errors (texts), run by scripts/check.mjs.
const SOLVERS = {};
FEATURES.solver = {
  label: 'Solver',
  mount(el, { course, config, store, esc }) {
    const S = SOLVERS[config.solver];
    if (!S) throw new Error(`No solver called "${config.solver}" was loaded. Check "solver" and "scripts" in the course's course.js.`);
    const LIB = config.library && typeof CODELIBS != 'undefined' ? CODELIBS[config.library] : null;
    const saved = store.load() || {};
    const save = () => store.save(saved);
    const [c, tab, deep = ''] = decodeURIComponent(location.hash.slice(1)).split('/');
    const deepCode = LIB && (deep === 'code' || /\.py(:\d+)?$/.test(deep));
    const LK = config.lookup && typeof LOOKUPS != 'undefined' ? LOOKUPS[config.lookup] : null;
    const deepLookup = !!LK && deep === 'lookup';
    let keepLine = deepCode && deep !== 'code';   // leave #.../file.py:line in the address until you switch

    el.innerHTML = `<div class="sv-bar">${LIB || LK ? `
  <div class="sv-seg" role="group" aria-label="View"><button type="button" data-v="solver">Solver</button>${LK ? '<button type="button" data-v="lookup">Formula lookup</button>' : ''}${LIB ? '<button type="button" data-v="code">Python code</button>' : ''}</div>` : ''}
  <button type="button" class="sv-unc" aria-pressed="false" title="Show or hide the ± boxes for uncertainties"><span class="sv-unc-sw" aria-hidden="true"></span>± Uncertainties</button>
  ${S.arrays ? '<button type="button" class="sv-arr" title="Put in np.array, a table or an Excel column of measurements"><span aria-hidden="true">[ ]</span> Data arrays</button>' : ''}
  <p id="sv-hint"></p></div>
<div class="sv" id="sv-solver">${S.html}</div>
<div id="sv-lookup" hidden></div>
<div id="sv-code" hidden></div>`;
    const solverEl = el.querySelector('#sv-solver'), codeEl = el.querySelector('#sv-code'), lookupEl = el.querySelector('#sv-lookup');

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
      for (const card of FD.cards) card.layout ||= S.layout?.[card.id];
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
    }

    // The course's own cards that have a layout: group their boxes too.
    for (const card of solverEl.querySelectorAll('.card[data-card]')) {
      const l = S.layout?.[card.dataset.card];
      if (l) FormulaCards.arrange(card, l, id => card.querySelector(`#${CSS.escape(id)}`)?.closest('.field'), esc);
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
    // ---- Subcategories: each topic's calculators in named groups (S.groups, e.g. solver-groups.js) ----
    // One group is shown at a time (or all of them), picked with the buttons under the topic's header or under the
    // topic in the sidebar; the choice per topic is remembered. Cards in no group go in "More calculators".
    const GROUPS = S.groups || {};
    saved.groups ||= {};
    const topicName = mod => solverEl.querySelector(`.nav-btn[data-mod="${CSS.escape(mod)}"] span`)?.textContent.trim() || mod;
    const cardKey = c => c.dataset.card || c.dataset.fc;
    for (const m of solverEl.querySelectorAll('.module')) {
      const list = GROUPS[m.id]; if (!list?.length) continue;
      const head = m.querySelector('.mod-header');
      const cards = new Map([...m.querySelectorAll('.card[data-card], .card[data-fc]')].map(c => [cardKey(c), c]));
      const wide = new Set([...cards.values()].filter(c => c.parentElement === m));   // full-width cards stay full width
      const used = new Set();
      const groups = list.map(g => ({ ...g, cards: (g.items || []).map(k => { const c = !used.has(k) && cards.get(k); if (c) used.add(k); return c; }).filter(Boolean) }));
      const rest = [...cards.keys()].filter(k => !used.has(k));
      if (rest.length) groups.push({ id: 'more', title: 'More calculators', note: 'Not sorted into a subcategory yet.', cards: rest.map(k => cards.get(k)) });
      const wrap = document.createElement('div');
      wrap.className = 'sg-wrap';
      groups.forEach((g, i) => {
        if (!g.cards.length) return;
        const sec = document.createElement('section');
        sec.className = 'sg'; sec.id = `sg-${m.id}-${g.id}`; sec.dataset.group = g.id;
        sec.setAttribute('aria-labelledby', `${sec.id}-h`);
        sec.innerHTML = `<header class="sg-head"><h2 class="sg-h" id="${esc(sec.id)}-h">${esc(g.title)}</h2>${g.note ? `<p>${esc(g.note)}</p>` : ''}</header><div class="sg-grid"></div>`;
        const grid = sec.querySelector('.sg-grid');
        for (const c of g.cards) { c.style.removeProperty('margin-top'); c.style.removeProperty('margin-bottom'); c.classList.toggle('sg-wide', wide.has(c) || c.classList.contains('fg-wide')); grid.append(c); }
        wrap.append(sec);
      });
      // What is left in the topic (its formula sheet, notes and traps) goes in a last group of its own.
      const left = [...m.children].filter(x => x !== head && !x.matches('.fc-sec'));
      m.querySelector('.fc-sec')?.remove();
      for (const x of left) if (!x.textContent.trim() && !x.querySelector('canvas, input, img')) x.remove();
      const sheet = [...m.children].filter(x => x !== head);
      if (sheet.length) {
        const sec = document.createElement('section');
        sec.className = 'sg sg-sheet'; sec.id = `sg-${m.id}-sheet`; sec.dataset.group = 'sheet';
        sec.setAttribute('aria-labelledby', `${sec.id}-h`);
        sec.innerHTML = `<header class="sg-head"><h2 class="sg-h" id="${esc(sec.id)}-h">Formula sheet &amp; traps</h2></header>`;
        sec.append(...sheet);
        sec.querySelectorAll('details.note-block').forEach(d => { d.open = true; });
        wrap.append(sec);
      }
      const secs = [...wrap.children];
      // "Next" at the end of each group, so you can read through a topic without going back to the top.
      secs.forEach((sec, i) => { if (secs[i + 1]) sec.insertAdjacentHTML('beforeend', `<div class="sg-next"><button type="button" class="sg-btn-next" data-g="${esc(secs[i + 1].dataset.group)}">Next: ${esc(secs[i + 1].querySelector('.sg-h').textContent)} <span aria-hidden="true">→</span></button></div>`); });
      const count = sec => sec.querySelectorAll('.sg-grid > .card').length;
      const chips = secs.map(sec => `<button type="button" data-g="${esc(sec.dataset.group)}">${esc(sec.querySelector('.sg-h').textContent)}${count(sec) ? ` <span class="sg-n">${count(sec)}</span>` : ''}</button>`).join('');
      head.insertAdjacentHTML('afterend', `<nav class="sg-nav" aria-label="Subcategories of ${esc(topicName(m.id))}">${chips}<button type="button" data-g="all" class="sg-all-btn">Show all</button></nav>`);
      m.append(wrap);
      // The same list under the topic in the sidebar (shown for the open topic).
      solverEl.querySelector(`.nav-btn[data-mod="${CSS.escape(m.id)}"]`)?.insertAdjacentHTML('afterend', `<div class="nav-sub" data-mod="${esc(m.id)}">${secs.map(sec =>
        `<button type="button" data-g="${esc(sec.dataset.group)}">${esc(sec.querySelector('.sg-h').textContent)}</button>`).join('')}</div>`);
      showGroup(m.id, saved.groups[m.id], true);
    }
    // Shows one group of a topic ('all' for every group). quiet: don't save or redraw.
    function showGroup(mod, g, quiet) {
      const m = solverEl.querySelector(`#${CSS.escape(mod)}`); if (!m) return;
      const secs = [...m.querySelectorAll('.sg')]; if (!secs.length) return;
      if (g !== 'all' && !secs.some(s => s.dataset.group === g)) g = secs[0].dataset.group;
      m.classList.toggle('sg-all', g === 'all');
      for (const s of secs) s.hidden = g !== 'all' && s.dataset.group !== g;
      const mark = b => b.setAttribute('aria-pressed', String(b.dataset.g === g));
      m.querySelectorAll('.sg-nav button').forEach(mark);
      solverEl.querySelectorAll(`.nav-sub[data-mod="${CSS.escape(mod)}"] button`).forEach(mark);
      if (quiet) return;
      saved.groups[mod] = g; save();
      S.redraw?.();   // plots in a group that was hidden have no size yet
    }
    const openTopic = mod => { const b = solverEl.querySelector(`.nav-btn[data-mod="${CSS.escape(mod)}"]`); if (b && !b.classList.contains('active')) b.click(); };
    // The first box of a card (or part of it) that is on the page: a menu of choices hides its number box.
    const firstBox = (box, sel = '') => [...box.querySelectorAll(`${sel} input, ${sel} select.pick`)].find(x => x.offsetParent);
    // Opens the topic and the group a card is in, then scrolls to the card and marks it.
    function reveal(card, focus) {
      const m = card?.closest('.module'); if (!m) return;
      openTopic(m.id);
      const sec = card.closest('.sg');
      if (sec?.hidden) showGroup(m.id, sec.dataset.group);
      requestAnimationFrame(() => {
        card.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
        if (focus) firstBox(card)?.focus({ preventScroll: true });
      });
    }
    solverEl.addEventListener('click', e => {
      const b = e.target.closest('.sg-nav button, .nav-sub button, .sg-btn-next'); if (!b) return;
      const mod = b.closest('.module, .nav-sub').dataset.mod || b.closest('.module').id;
      openTopic(mod);
      showGroup(mod, b.dataset.g);
      // From the sidebar or a Next button: go to the top of the group.
      if (!b.closest('.sg-nav')) solverEl.querySelector(`#${CSS.escape(mod)} .sg-nav`)?.scrollIntoView({ block: 'start' });
    });

    // ---- Search: every calculator (also in a hidden group) and every subcategory ----
    const searchItems = [];
    if (FD) for (const card of FD.cards) searchItems.push({
      title: card.title, tags: `formula calculator ${Object.values(card.v).map(x => x.split('|').slice(0, 2).join(' ')).join(' ')} ${(card.py || []).map(x => x.split(':')[1]).join(' ')}`,
      mod: card.mod, cat: 'Calculator',
      action: () => reveal(solverEl.querySelector(`#fc-${CSS.escape(card.id)}`), true),
    });
    solverEl.querySelectorAll('.card[data-card]').forEach(c => {
      const m = c.closest('.module');
      searchItems.push({
        title: c.querySelector('.card-title')?.textContent.trim() || c.dataset.card,
        tags: `calculator ${c.querySelector('.card-sub')?.textContent.trim() || ''} ${c.closest('.sg')?.querySelector('.sg-h').textContent || ''}`,
        mod: m.id, cat: 'Calculator', action: () => reveal(c),
      });
    });
    solverEl.querySelectorAll('.sg').forEach(sec => {
      const mod = sec.closest('.module').id;
      searchItems.push({
        title: `${topicName(mod)} › ${sec.querySelector('.sg-h').textContent}`, tags: `subcategory ${sec.querySelector('.sg-head p')?.textContent || ''}`,
        mod, cat: 'Section', action: () => { openTopic(mod); showGroup(mod, sec.dataset.group); solverEl.querySelector(`#${CSS.escape(mod)} .sg-nav`)?.scrollIntoView({ block: 'start' }); },
      });
    });
    S.search?.(searchItems);

    // The sidebar's g changes the formula cards' results too.
    solverEl.querySelector('#globalG')?.addEventListener('change', () => runs.forEach(r => r()));

    // ---- The solver itself ----
    const stopSolver = S.init({
      module: saved.module,
      g: saved.g,
      switched: id => { saved.module = id; save(); },
      gChanged: g => { saved.g = g; save(); },
      scrollTop: () => { if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); },
      reveal,
      arrays: text => openArrays(text),
    });

    // ---- Data arrays: lists of measurements (after init, so its boxes get no σ box) ----
    const arrCard = S.arrays && solverEl.querySelector(`.card[data-card="${CSS.escape(S.arrays.card)}"]`);
    const arr = arrCard && DataArrays.mount(arrCard.querySelector('[data-arrays]'), {
      ...S.arrays, esc, scope: FD?.scope || (() => ({})), refs: pyButtons(S.arrays.py), saved: saved.arrays, save: v => { saved.arrays = v; save(); },
    });
    solverEl.querySelector('#globalG')?.addEventListener('change', () => arr?.recalc());
    // Opens it, with the arrays in a text if there are any.
    function openArrays(text) {
      if (!arrCard) return;
      view('solver');
      if (text) arr.take(text);
      reveal(arrCard);
    }
    el.querySelector('.sv-arr')?.addEventListener('click', () => openArrays());

    // ---- Menus instead of numbers that stand for a choice, on the course's own cards (after init: it adds the σ boxes) ----
    for (const [id, { list, when }] of Object.entries(S.picks || {})) {
      const inp = solverEl.querySelector(`#${CSS.escape(id)}`), l = typeof list === 'string' ? FD?.picks?.[list] : list;
      if (inp && l) FormulaCards.pickInput(inp, l, esc, {
        when: when && [solverEl.querySelector(`#${CSS.escape(when[0])}`), when[1]], changed: () => S.recalc?.(id),
      });
    }

    // ---- ± Uncertainties switch ----
    const uncBtn = el.querySelector('.sv-unc');
    function setUnc(on, quiet) {
      solverEl.classList.toggle('unc-on', on);
      uncBtn.setAttribute('aria-pressed', String(on));
      try { if (S.uncertainty) S.uncertainty(on); } catch (err) { console.warn('Solver uncertainty:', err); }
      runs.forEach(r => r());
      if (!quiet) { saved.unc = on; save(); }
    }
    uncBtn.addEventListener('click', () => setUnc(uncBtn.getAttribute('aria-pressed') !== 'true'));
    setUnc(!!saved.unc && S.uncertainty !== false, true);

    // ---- Formula lookup: from the quantities you have and need to a calculator ----
    function mountLookup() {
      const ix = FormulaLookup.build({
        LK, cards: FD?.cards || [], scope: FD?.scope || (() => ({})), groups: GROUPS,
        titleOf: key => solverEl.querySelector(`.card[data-card="${CSS.escape(key)}"] .card-title`)?.textContent.trim(),
      });
      const topics = {};
      for (const it of ix.items) if (it.mod) topics[it.mod] ||= topicName(it.mod);
      FormulaLookup.mount(lookupEl, {
        ix, esc, topics, saved: saved.lookup, save: v => { saved.lookup = v; save(); },
        link: id => `#${encodeURIComponent(course.id)}/${encodeURIComponent(tab || config.id || 'solver')}/${id}`,
        open: openFromLookup, arrays: arrCard && openArrays,
      });
    }
    // Shows a calculator found by the lookup, with the boxes to fill in and the one to find marked.
    function clearMarks() {
      solverEl.querySelectorAll('.lk-back').forEach(x => x.remove());
      solverEl.querySelectorAll('.lk-have, .lk-want').forEach(x => x.classList.remove('lk-have', 'lk-want'));
    }
    function openFromLookup(res, parts) {
      const it = res.it, card = solverEl.querySelector(it.hand ? `.card[data-card="${CSS.escape(it.id)}"]` : `#fc-${CSS.escape(it.id)}`);
      if (!card) return;
      clearMarks();
      view('solver');
      card.querySelector('.card-head').insertAdjacentHTML('afterbegin', '<button type="button" class="lk-back"><span aria-hidden="true">←</span> Back to the formula lookup</button>');
      const input = n => card.querySelector(`input[data-v="${CSS.escape(n)}"]`);
      if (!it.hand) {
        for (const p of parts) for (const n of p.route.need) input(n)?.closest('.field').classList.add('lk-have');
        for (const p of parts.flatMap(p => [p, ...(p.first ? [] : p.also || [])])) {
          const i = input(p.target), f = i?.closest('.field'); if (!f) continue;
          f.classList.remove('lk-have'); f.classList.add('lk-want');
          // A starting value in the box you want calculated would be taken as given.
          if (i.value && !('auto' in i.dataset) && p.target in (it.card.def || {})) { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); }
        }
      }
      reveal(card);
      firstBox(card, '.lk-have')?.focus({ preventScroll: true });
    }
    solverEl.addEventListener('click', e => { if (e.target.closest('.lk-back')) { view('lookup'); el.scrollIntoView({ block: 'start' }); } });

    // ---- Solver / Formula lookup / Python code switch ----
    let codeStop = null;
    const codeStore = {
      key: config.codeStorageKey || `ucs:${course.id}:code`,
      load() { try { return JSON.parse(localStorage.getItem(this.key)); } catch { return null; } },
      save(v) { try { localStorage.setItem(this.key, JSON.stringify(v)); } catch {} },
    };
    function view(v, file, fn) {
      if ((v === 'code' && !LIB) || (v === 'lookup' && !LK)) v = 'solver';
      const code = v === 'code', look = v === 'lookup';
      if (look && !lookupEl.firstChild) mountLookup();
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
      solverEl.hidden = v !== 'solver'; codeEl.hidden = !code; lookupEl.hidden = !look; uncBtn.hidden = v !== 'solver' || S.uncertainty === false; el.querySelectorAll('.sv-arr').forEach(b => { b.hidden = code; });
      el.querySelectorAll('.sv-seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
      const hint = el.querySelector('#sv-hint');
      if (hint) hint.textContent = code
        ? 'The course\'s Python files. Search, read and run them, or use Edit a copy to change a function for the question.'
        : look ? 'Pick what the question gives and what it asks for, and get the calculators that connect them.'
        : 'Fill in what the question gives and leave the unknowns blank: the solver picks the formula. Units can be changed next to each value.' + (S.uncertainty === false ? '' : ' Turn on ± Uncertainties to give values as x ± σ.');
      saved.view = v; save();
      // Keep the address in step without reloading the tab.
      const want = `#${encodeURIComponent(course.id)}/${encodeURIComponent(tab || config.id || 'solver')}${v === 'solver' ? '' : '/' + v}`;
      if (keepLine && code && !file) keepLine = false;
      else if (c === course.id && tab && location.hash !== want) history.replaceState(null, '', want);
      if (v === 'solver') S.redraw?.();
      if (file || (code && deepCode)) el.scrollIntoView({ block: 'start' });
    }
    el.querySelector('.sv-seg')?.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (b) view(b.dataset.v); });
    // A calculator or topic named in the address (a link from the compendium): open the solver there.
    const target = !deepCode && !deepLookup && deep ? solverEl.querySelector(`#fc-${CSS.escape(deep)}, .card[data-card="${CSS.escape(deep)}"], .module#${CSS.escape(deep)}`) : null;
    view(deepCode ? 'code' : deepLookup ? 'lookup' : target ? 'solver' : saved.view || 'solver');
    if (target?.classList.contains('module')) { openTopic(target.id); el.scrollIntoView({ block: 'start' }); }
    else if (target) reveal(target);

    return () => {
      try { stopSolver?.(); } catch {}
      arr?.stop();
      try { codeStop?.(); } catch {}
    };
  },
};
