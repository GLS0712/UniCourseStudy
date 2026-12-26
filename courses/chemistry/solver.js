// The Chemistry solver: the page around the calculators in solver-cards.js, the formula calculators in formulas.js and the
// past exams in solver-exams.js. Load solver-data.js, solver-engine.js, solver-cards.js and solver-exams.js before it.
// The Solver tool (features/solver/solver.js) shows it. Everything works without internet.
SOLVERS.chemistry = (() => {
  const { esc } = CHEMCALC, EX = CHEM_EXAMS;
  // [topic, name in the sidebar, short tag, heading, text, compendium sections]
  const TOPICS = [
    ['mod-exam', 'Past exams', 'Exams', 'Past exams, solved', 'All 180 questions. A button opens the calculator that solves the question with its numbers filled in: change them to yours.', []],
    ['mod-atoms', 'Atoms & light', 'Atoms', 'Atoms and light', 'Electron configurations, trends, photons and the photoelectric effect.', ['atom']],
    ['mod-stoich', 'Moles & reactions', 'Moles', 'Moles and reactions', 'Balancing, limiting reactant, yield, formulas, concentrations and precipitates.', ['stoi']],
    ['mod-bonding', 'Bonding & shape', 'Bonds', 'Bonding and shape', 'Shapes, hybridisation, polarity, ionic character and types of solid.', ['bond']],
    ['mod-states', 'Gases, solids & solutions', 'States', 'Gases, solids and solutions', 'Ideal gases, unit cells, vapour pressure, freezing point and osmotic pressure.', ['stat', 'soln']],
    ['mod-thermo', 'Thermodynamics', 'ΔH ΔG', 'Thermodynamics', 'Heat of reaction, Hess, entropy, Gibbs energy and K.', ['ther']],
    ['mod-kinetics', 'Kinetics', 'Rates', 'Kinetics', 'Activation energy, reaction order and half-life.', ['kin']],
    ['mod-equilibrium', 'Equilibrium & Ksp', 'K', 'Equilibrium and solubility', 'K, Q, ICE tables, solubility and precipitation.', ['equi']],
    ['mod-acids', 'Acids & bases', 'pH', 'Acids and bases', 'pH, weak acids and bases, buffers and titration.', ['acid']],
    ['mod-redox', 'Redox & cells', 'E°', 'Redox and electrochemistry', 'Cells from half-reactions, E°, ΔG°, K and the Nernst equation. To balance a redox reaction, use Balance a reaction under Moles & reactions.', ['redx']],
    ['mod-complex', 'Complex ions', 'd', 'Complex ions', 'd electrons, high and low spin, unpaired electrons and isomers.', ['coor']],
    ['mod-organic', 'Organic', 'C', 'Organic chemistry', 'Functional groups, isomers, peptides and polymers.', ['orga']],
    ['mod-ref', 'Tables & tools', 'Data', 'Tables and tools', 'The book\'s data tables, the periodic table, a calculator, units and Danish words.', ['look']],
  ];
  // Topic extras: rules and traps that belong to the calculators
  const TRAPS = {
    'mod-stoich': ['A hydrate\'s water counts in the molar mass: FeCl₃·6H₂O is 270.3 g/mol, not 162.2.', 'Compare amounts divided by their numbers in the reaction, not grams.', 'Concentrations are in the volume of the whole solution, not of the solvent.'],
    'mod-states': ['T is always in kelvin in the formulas (the boxes convert °C for you).', 'Subtract the vapour pressure of water when a gas is collected over water.', 'Molality uses kilograms of solvent, not of solution.'],
    'mod-thermo': ['ΔH in kJ and ΔS in J: divide TΔS by 1000.', 'ΔH°f and ΔG°f are 0 for elements in their normal form, but S° is not.', 'Turning a reaction around changes the sign of ΔH and gives 1/K.'],
    'mod-equilibrium': ['Solids and pure liquids are not in K.', 'Kp and Kc are only equal when Δn of the gases is 0.', 'Volumes add up when solutions are mixed: work out the new concentrations first.'],
    'mod-acids': ['A weak base has a small Kb, so its pKb is large.', 'Added strong base turns HA into A⁻: move the moles before using the buffer equation.', 'At equivalence with a weak acid the pH is above 7.'],
    'mod-redox': ['Never multiply E° by the numbers in the reaction; n is the electrons moved in the whole reaction.', 'E° = cathode − anode, both as reduction potentials.', 'A higher E° is the stronger oxidising agent.'],
    'mod-complex': ['Find the oxidation number of the metal first: subtract the charges of the ligands.', 'The metal ion has no s electrons left: count only d electrons.', 'Tetrahedral complexes are always high spin.'],
  };
  const cid = (c, f) => `cc-${c.key}-${f.id}`;
  const field = (c, f) => {
    const id = cid(c, f), a = `id="${id}" data-f="${f.id}"`;
    if (f.type === 'tab') return `<div class="cc-tab" data-tab="${f.id}"></div>`;
    const box = f.type === 'sel' ? `<select ${a}>${f.opts.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select>`
      : f.type === 'area' ? `<textarea ${a} rows="${Math.min(6, Math.max(2, String(f.ph || '').split('\n').length + 1))}" spellcheck="false" placeholder="${esc(f.ph || '')}"></textarea>`
      : `<input ${a} type="text" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="${esc(typeof f.ph === 'function' ? '' : f.ph || '')}">`;
    return `<div class="field${f.big || f.type === 'area' ? ' cc-big' : ''}"><label for="${id}">${esc(f.label)}</label>${box}</div>`;
  };
  // The periodic table as a grid of buttons
  const pt = () => {
    const cell = e => { const g = CHEMCALC.groupNo(e.s), p = CHEMCALC.period(e.s), f = !g; const row = f || (e.Z >= 57 && e.Z <= 71) || (e.Z >= 89 && e.Z <= 103) ? p + 2 : p, col = row > 7 ? e.Z - (p === 6 ? 57 : 89) + 3 : g; return `<button type="button" data-el="${e.s}" style="grid-row:${row};grid-column:${col}" class="pt-${CHEMCALC.METALS.has(e.s) || e.Z > 88 ? (g >= 3 && g <= 12 ? 'd' : f || row > 7 ? 'f' : 'm') : 'n'}" title="${e.name}"><small>${e.Z}</small><b>${e.s}</b><small>${e.M}</small></button>`; };
    return `<div class="cc-pt-wrap"><div class="cc-pt">${Object.values(CHEMCALC.EL).map(cell).join('')}</div></div>`;
  };
  const cardHtml = c => {
    const fs = c.f.filter(f => f.type !== 'tab'), tabs = c.f.filter(f => f.type === 'tab');
    return `<div class="card" data-card="${c.key}"><div class="card-head"><h2 class="card-title">${esc(c.title)}</h2><span class="card-sub">${esc(c.sub)}</span></div>
${c.ptable ? pt() : ''}${fs.length ? `<div class="form-grid">${fs.map(f => field(c, f)).join('')}</div>` : ''}${tabs.map(f => field(c, f)).join('')}
${c.f.length ? `<div class="btn-row"><button class="btn btn-sm" type="button" data-cc="clear">Clear</button>${(c.ex || []).map((e, i) => `<button class="btn btn-sm" type="button" data-cc="ex" data-i="${i}">${c.ex.length > 1 ? esc(e[0]) : `Example${/^example$/i.test(e[0]) ? '' : `: ${esc(e[0])}`}`}</button>`).join('')}</div>` : ''}
<div class="out-box cc-out" aria-live="polite"></div></div>`;
  };
  const examHtml = () => `<div class="card" data-card="exam-list"><div class="card-head"><h2 class="card-title">Find a question like yours</h2><span class="card-sub">Search the words of the question, or choose an exam.</span></div>
<div class="form-grid"><div class="field cc-big"><label for="cc-exam-q">Search</label><input id="cc-exam-q" type="search" autocomplete="off" placeholder="buffer, isomers, limiting ..."></div><div class="field"><label for="cc-exam-s">Exam</label><select id="cc-exam-s"><option value="">All nine</option>${EX.map(e => `<option value="${e.id}">${e.title}</option>`).join('')}</select></div></div>
<p class="hint">The answers follow the official solutions. The 2017 and 2016 exams have no marked answers in the course files, so theirs are calculated.</p><div class="cc-exams"></div></div>`;
  const nav = ([id, name, tag], i) => `<button class="nav-btn${i ? '' : ' active'}" data-mod="${id}"><span>${esc(name)}</span><span class="nav-code">${esc(tag)}</span></button>`;
  const module = ([id, , , h, text], i) => {
    const list = CHEM_CARDS.filter(c => c.mod === id), wide = list.filter(c => c.wide), rest = list.filter(c => !c.wide);
    return `<section class="module${i ? '' : ' active'}" id="${id}"><div class="mod-header"><div><h1>${esc(h)}</h1><p>${esc(text)}</p></div></div>
${id === 'mod-exam' ? examHtml() : ''}${wide.map(cardHtml).join('\n')}${rest.length ? `<div class="grid-2">${rest.map(cardHtml).join('\n')}</div>` : ''}
${TRAPS[id] ? `<div class="callout trap"><strong>Common traps</strong><ul>${TRAPS[id].map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</section>`;
  };
  // Styles of the parts only this solver has; the rest is features/solver/solver.css.
  const css = `<style>
.sv .cc-big{grid-column:1/-1}.sv .cc-out:empty{display:none}.sv .cc-out p{margin:8px 0}.sv .cc-out .eq-big{font-size:1.15em;font-weight:600;margin:4px 0 10px;overflow-wrap:anywhere}
.sv .cf{white-space:nowrap}.sv .eq-big .cf{white-space:normal}.sv sub,.sv sup{line-height:0;font-size:.75em}
.sv .cc-tab table{width:100%}.sv .cc-tab td{padding:4px 6px}.sv .cc-tab input,.sv .cc-tab select{width:100%;min-width:92px}.sv .cc-tab{margin:12px 0}
.sv .cc-plots{display:flex;flex-wrap:wrap;gap:12px}.sv .cc-plot{margin:8px 0;max-width:240px;flex:1 1 200px}.sv .cc-plot.big{max-width:460px}.sv .cc-plot svg{width:100%;height:auto;display:block}.sv .cc-plot figcaption{font-size:.85em;text-align:center}
.sv .cc-scroll{max-height:60vh;overflow:auto}.sv .cc-out .hint{opacity:.85;font-size:.92em}
.sv .cc-pt-wrap{overflow-x:auto;margin:10px 0}.sv .cc-pt{display:grid;grid-template-columns:repeat(18,minmax(42px,1fr));gap:3px;min-width:800px}
.sv .cc-pt button{display:flex;flex-direction:column;align-items:center;padding:3px 1px;border:1px solid var(--line);border-radius:5px;background:var(--card);color:inherit;font:inherit;line-height:1.15;cursor:pointer}.sv .cc-pt small{font-size:10px;opacity:.8}.sv .cc-pt button:hover{border-color:var(--go)}
.sv .cc-pt .pt-m{background:color-mix(in srgb,#d9822b 16%,var(--card))}.sv .cc-pt .pt-d{background:color-mix(in srgb,#3b7dd8 15%,var(--card))}.sv .cc-pt .pt-f{background:color-mix(in srgb,#8a5cd1 15%,var(--card))}.sv .cc-pt .pt-n{background:color-mix(in srgb,#2f9e62 16%,var(--card))}
.sv .cc-ex{border-top:1px solid var(--line);padding:10px 0;display:grid;grid-template-columns:3.2em 1fr auto;gap:4px 12px;align-items:start}.sv .cc-ex h3{margin:0;font-size:1em}.sv .cc-ex p{margin:2px 0}.sv .cc-ex .btn-row{margin:0;justify-content:flex-end}.sv .cc-exams h2{margin:18px 0 6px;font-size:1.1em}
@media (max-width:700px){.sv .cc-ex{grid-template-columns:2.6em 1fr}.sv .cc-ex .btn-row{grid-column:2;justify-content:flex-start}}
</style>`;
  const html = `${css}<div class="app-shell"><aside class="sidebar" id="sidebar">
<div class="search-wrap"><input id="globalSearch" class="search-input" type="search" autocomplete="off" placeholder="Search (Ctrl+K)" aria-label="Search the solver"><div id="searchResults" class="search-results"></div></div>
<nav aria-label="Topics"><div class="nav-group">Topics</div>${TOPICS.map(nav).join('')}</nav></aside>
<div class="sv-main" id="mainWorkspace">${TOPICS.map(module).join('\n')}</div></div>`;

  const byKey = Object.fromEntries(CHEM_CARDS.map(c => [c.key, c]));
  const num = x => typeof x === 'number' ? x : CHEMCALC.num(x);
  const FC = id => FORMULAS.chemistry.cards.find(c => c.id === id);

  function init(hooks) {
    globalThis.evalMath ||= CHEMCALC.expr;   // the formula calculators read sums such as 0.60/3 with it
    const root = document.getElementById('mainWorkspace').closest('.sv'), $ = s => root.querySelector(s), offs = [];
    const on = (el, ev, f) => { el.addEventListener(ev, f); offs.push(() => el.removeEventListener(ev, f)); };
    // ---- Topics ----
    const btns = [...root.querySelectorAll('.nav-btn')];
    function go(id, quiet) {
      if (!btns.some(b => b.dataset.mod === id)) id = TOPICS[0][0];
      for (const b of btns) { const a = b.dataset.mod === id; b.classList.toggle('active', a); if (a) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
      root.querySelectorAll('.module').forEach(m => m.classList.toggle('active', m.id === id));
      if (!quiet) { hooks.switched(id); hooks.scrollTop(); }
    }
    btns.forEach(b => b.addEventListener('click', () => go(b.dataset.mod)));
    go(hooks.module || TOPICS[0][0], true);

    // ---- The calculators ----
    const live = {};
    root.querySelectorAll('.card[data-card]').forEach(el => {
      const c = byKey[el.dataset.card]; if (!c) return;
      const out = el.querySelector('.cc-out'), box = f => el.querySelector(`#${CSS.escape(cid(c, f))}`), tab = {};
      const read = () => { const v = {}; for (const f of c.f) v[f.id] = f.type === 'tab' ? tab : box(f).value; return v; };
      let shape = '';
      function table(v) {
        for (const f of c.f) if (f.type === 'tab') {
          const holder = el.querySelector(`[data-tab="${f.id}"]`), rows = f.rows(v), key = rows.map(r => r[0]).join('|');
          if (key !== shape) {
            shape = key;
            holder.innerHTML = rows.length ? `<div class="tbl-wrap"><table class="data-tbl"><thead><tr><th>${f.head}</th>${f.cols.map(k => `<th>${esc(k.label)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${r[1]}</td>${f.cols.map(k => `<td><div class="field">${k.opts ? `<select data-r="${esc(r[0])}" data-k="${k.k}" aria-label="${esc(`${k.label}, ${r[0]}`)}">${k.opts.map(([a, t]) => `<option value="${a}">${esc(t)}</option>`).join('')}</select>` : `<input data-r="${esc(r[0])}" data-k="${k.k}" type="text" autocomplete="off" aria-label="${esc(`${k.label}, ${r[0]}`)}">`}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '';
            holder.querySelectorAll('[data-r]').forEach(i => { const x = tab[i.dataset.r]?.[i.dataset.k]; if (x !== undefined) i.value = x; });
          }
          holder.querySelectorAll('input[data-r]').forEach(i => { i.placeholder = f.cols.find(k => k.k === i.dataset.k).ph?.(rows.find(r => r[0] === i.dataset.r), v) ?? ''; });
        }
        for (const f of c.f) if (typeof f.ph === 'function') box(f).placeholder = f.ph(v);
      }
      function run() {
        const v = read(); let r;
        table(v);
        try { r = c.calc(v); } catch (e) { r = { html: `<p>${esc(e.message)}</p>`, kind: 'warn' }; }
        out.innerHTML = r?.html || '';
        out.className = `out-box cc-out${r ? { ok: ' ok', warn: ' warn' }[r.kind ?? 'ok'] || '' : ''}`;
      }
      function fill(v = {}) {
        for (const k of Object.keys(tab)) delete tab[k];
        for (const f of c.f) if (f.type === 'tab') for (const [r, x] of Object.entries(v[f.id] || {})) tab[r] = { ...x }; else box(f).value = v[f.id] ?? f.def ?? (f.type === 'sel' ? f.opts[0][0] : '');
        shape = ''; el.querySelectorAll('[data-tab]').forEach(h => { h.innerHTML = ''; });
        run();
      }
      let timer;
      el.addEventListener('input', e => { const r = e.target.dataset; if (r.r) (tab[r.r] ||= {})[r.k] = e.target.value; clearTimeout(timer); timer = setTimeout(run, 120); });
      offs.push(() => clearTimeout(timer));
      el.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.cc === 'clear') fill(); else if (b.dataset.cc === 'ex') fill(c.ex[b.dataset.i][1]); else if (b.dataset.el) fill({ q: b.dataset.el });
      });
      live[c.key] = { el, fill }; fill();
    });
    // Fills in a calculator and opens it. find = the values the question asks for: a starting value of one is emptied.
    function load(id, set = {}, find = {}) {
      if (live[id]) { live[id].fill(set); hooks.reveal(live[id].el, false); return; }
      const el = $(`#fc-${CSS.escape(id)}`), c = FC(id); if (!el) return;
      el.querySelector('[data-act="clear"]').click();
      const put = (n, x) => {
        const i = el.querySelector(`input[data-v="${CSS.escape(n)}"]`), u = el.querySelector(`select[data-u="${CSS.escape(n)}"]`);
        if (u) u.selectedIndex = 0;
        i.value = x;
        i.dispatchEvent(new Event('input', { bubbles: true }));
      };
      for (const n of Object.keys(find)) if (n in (c.def || {}) && !(n in set)) put(n, '');
      for (const [n, x] of Object.entries(set)) put(n, String(Number((num(x) - (c.v[n].split('|')[2].trim() === 'T' ? 273.15 : 0)).toPrecision(7))));
      hooks.reveal(el, false);
    }

    // ---- Past exams ----
    const titleOf = id => byKey[id]?.title || FC(id)?.title || id;
    const hasSec = id => typeof COMPENDIA !== 'undefined' && COMPENDIA.chemistry?.sections[id];
    const list = $('.cc-exams'), q = $('#cc-exam-q'), sel = $('#cc-exam-s');
    function exams() {
      const w = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      list.innerHTML = EX.filter(e => !sel.value || e.id === sel.value).map(e => {
        const r = e.qs.filter(([, t, a, ...l]) => { const s = `${t} ${a} ${l.map(x => titleOf(x[0])).join(' ')}`.toLowerCase(); return w.every(x => s.includes(x)); }); if (!r.length) return '';
        return `<h2>${e.title}${e.checked ? '' : ' (calculated answers)'}</h2>${r.map(([n, t, a, ...l]) => { const s = `ex-${e.id}-q${n}`; return `<div class="cc-ex"><b>Q${n}</b><div><h3>${esc(t)}</h3><p>Answer: <b>${esc(a)}</b></p></div><div class="btn-row">${l.map((x, i) => `<button type="button" class="btn btn-sm" data-load="${e.id}|${n}|${i}">${esc(titleOf(x[0]))}</button>`).join('')}${hasSec(s) ? `<button type="button" class="btn btn-sm" data-cmp="${s}">Worked example</button>` : ''}</div></div>`; }).join('')}`;
      }).join('') || '<p>No question matches. Try another word.</p>';
    }
    on(q, 'input', exams); on(sel, 'change', exams); exams();
    on(list, 'click', e => { const b = e.target.closest('[data-load]'); if (!b) return; const [ex, n, i] = b.dataset.load.split('|'), l = EX.find(x => x.id === ex).qs.find(x => x[0] === Number(n))[3 + Number(i)]; load(l[0], l[1], l[2]); });

    // ---- Search ----
    const inp = $('#globalSearch'), box = $('#searchResults');
    const all = [...items, ...EX.flatMap(e => e.qs.map(([n, t, a]) => ({ title: `${e.title}, Q${n}: ${t}`, tags: a, cat: 'Past exam', action: () => { go('mod-exam'); q.value = ''; sel.value = e.id; exams(); list.children[1]?.parentElement.querySelectorAll('.cc-ex')[n - 1]?.scrollIntoView({ block: 'center' }); } })))];
    let hits = [];
    const close = () => box.classList.remove('open');
    const pick = h => { if (!h) return; close(); inp.value = ''; h.action(); };
    on(inp, 'input', () => {
      const w = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean); if (!w.length) { close(); return; }
      hits = all.map(h => { const t = h.title.toLowerCase(), s = `${t} ${(h.tags || '').toLowerCase()}`; return w.every(x => s.includes(x)) ? [h, w.filter(x => t.includes(x)).length + (h.cat === 'Calculator' ? .5 : 0)] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]);
      box.innerHTML = hits.length ? hits.map((h, i) => `<div class="sr-item" data-i="${i}"><div class="sr-title">${esc(h.title)}</div><span class="sr-tag">${esc(h.cat || '')}</span></div>`).join('') : '<div class="sr-item"><div class="sr-title">Nothing matches.</div></div>';
      box.classList.add('open');
    });
    on(inp, 'keydown', e => { if (e.key === 'Enter') pick(hits[0]); else if (e.key === 'Escape') close(); });
    on(box, 'click', e => { const b = e.target.closest('[data-i]'); if (b) pick(hits[b.dataset.i]); });
    on(document, 'click', e => { if (!e.target.closest('.search-wrap')) close(); });
    on(document, 'keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && root.offsetParent) { e.preventDefault(); inp.focus(); inp.select(); } });
    return () => { offs.forEach(f => f()); };
  }
  let items = [];

  // Every exam question's calculators, run without the page: a list of what doesn't give the official answer.
  function tests() {
    const bad = [], near = (a, b) => typeof b === 'string' ? a === b : Math.abs(a - b) <= .03 * Math.abs(b) + 1e-300;
    const compare = (w, got, want) => { for (const [k, x] of Object.entries(want || {})) if (!near(got[k], x)) bad.push(`${w}: ${k} = ${got[k]}, expected ${x}`); };
    const run = (w, id, set, want) => {
      try {
        const c = byKey[id]; if (c) { compare(w, c.calc(set || {})?.vals || {}, want); return; }
        const f = FC(id); if (!f) { bad.push(`${w}: there is no calculator "${id}"`); return; }
        const given = { ...(f.def || {}) }; for (const k of Object.keys(want || {})) if (!(k in set)) delete given[k];
        for (const [k, x] of Object.entries(set || {})) { if (!f.v[k]) bad.push(`${w}: ${id} has no variable ${k}`); given[k] = num(x); }
        const r = FormulaCards.solve(FormulaCards.compile(f, FORMULAS.chemistry.scope), given); compare(w, r.vals, want); if (r.bad.length) bad.push(`${w}: the values contradict each other`);
      } catch (e) { bad.push(`${w}: ${e.message}`); }
    };
    for (const e of EX) { if (e.qs.length !== 20) bad.push(`exam ${e.id} has ${e.qs.length} questions`); for (const [n, , , ...l] of e.qs) for (const [id, set, want] of l) run(`exam ${e.id} question ${n} (${id})`, id, set, want); }
    for (const c of CHEM_CARDS) for (const [t, v] of c.ex || []) { try { const r = c.calc(v); if (!r?.html || /undefined|\bNaN\b/.test(r.html)) bad.push(`calculator ${c.key}: the example "${t}" gives nothing, or a missing number`); } catch (e) { bad.push(`calculator ${c.key}, example "${t}": ${e.message}`); } }
    return bad;
  }

  return {
    html, init, tests, redraw() {}, uncertainty: false, search(list) { items = list; },
    cmp: {
      modules: Object.fromEntries(TOPICS.filter(t => t[5].length).map(t => [t[0], t[5]])),
      // [start of the calculator's title, compendium sections]
      cards: [['Isotopes and average', ['atom-isotopes']], ['Electron configuration of', ['atom-config', 'atom-counting']], ['Quantum numbers', ['atom-orbitals']], ['Periodic trends', ['atom-trends']], ['Molar mass and comp', ['stoi-mole']], ['Balance a reaction', ['stoi-balance', 'redx-balance']], ['Reaction amounts', ['stoi-calc', 'stat-gasstoich']], ['Combustion analysis', ['stoi-composition']], ['Empirical and mol', ['stoi-composition']], ['Oxidation numbers', ['stoi-oxnum']], ['Salts: formula', ['atom-ions', 'stoi-names']], ['Solubility rules', ['stoi-reactions', 'equi-solubility-rules']],
        ['Bond polarity', ['bond-en', 'stat-solids']], ['Shape, angles', ['bond-vsepr', 'bond-polarity', 'bond-hybrid']], ['Which solution', ['stat-colligative']], ['Hess: combine', ['ther-hess', 'equi-coupled']], ['ΔH°, ΔS°', ['ther-hess', 'ther-entropy', 'ther-gibbs']], ['Activation energy from', ['kin-arrhenius']], ['Reaction order from', ['kin-integrated']], ['Equilibrium: K', ['equi-constant', 'equi-q']], ['Solubility and Ksp', ['equi-ksp']], ['Does it precipitate', ['equi-precipitation']], ['Titration', ['acid-titration']], ['Build a cell', ['redx-cells', 'redx-gibbs', 'redx-nernst']], ['What can oxidise', ['redx-cells']], ['Complex ion:', ['coor-count', 'coor-cft', 'coor-isomers']],
        ['Rings and double', ['orga-isomers', 'orga-hydrocarbons']], ['Amino acids', ['orga-peptides']], ['Functional groups', ['orga-groups']], ['Polymers and', ['orga-polymers']], ['Constants', ['look-constants']]],
    },
  };
})();
