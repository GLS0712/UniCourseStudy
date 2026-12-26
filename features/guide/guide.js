// Question guide: paste or type a question and see what it says, which kind of question it is, the theory behind it,
// and whether one formula is enough or several are needed, in which order. Without a question it shows the general
// method and every question type, sorted by situation. All of it runs in the page; nothing needs the internet.
//
// A data file sets GUIDES['<id>'] (fields: see the top of courses/10060-physics/guide.js), named by "guide" in
// the course's course.js. QuestionGuide.read(G, text) finds the values, the meaning of the words and what is asked for;
// QuestionGuide.rank(G, text) sorts the question types. `npm run check` uses both on the course's guide-cases.json.
const QuestionGuide = (() => {
  const SCORE = { asked: 1.5, title: 2, least: 2 };
  const re = s => cache[s] ||= new RegExp(s, 'iu'), cache = {};

  // Text copied from a PDF: letters from the maths alphabets (often doubled) become ordinary ones, and a line break
  // is a space.
  const clean = text => String(text).replace(/([\u{1D400}-\u{1D7FF}])\1/gu, '$1').replace(/⁻?[⁰¹²³⁴-⁹]+/g, x => '^' + x.normalize('NFKC'))
    .normalize('NFKC').replace(/µ/g, 'μ').replace(/[−–]/g, '-').replace(/(\p{L})-\s*\n\s*(?=\p{Ll})/gu, '$1').replace(/\s+/g, ' ').trim();

  const danish = s => /\b(og|er|en|et|på|af|til|hvor|hvad|hvilken|med|den|det)\b/i.test(s) && !/\b(the|is|of|and)\b/i.test(s);

  // The values in a question, in SI units: [{ text, value, unit, id, name, si }].
  function values(G, s) {
    const all = G.units.map(u => `(${u[0]})`).join('|');
    const find = G.unitRe ||= new RegExp(String.raw`(?<![\w.,^])(-?\d+(?:[.,]\d+)*)((?:\s*[·×x*∙⋅]\s*|\s+)10\s*\^?\s*\(?(-?\d+)\)?)?\s*(?:±\s*[\d.,]+\s*\)?\s*)?(?:${all})(?![\p{L}\p{N}/^]|-\d)`, 'gu');
    const da = danish(s), out = [];
    for (const m of s.matchAll(find)) {
      const i = G.units.findIndex((_, k) => m[k + 4] !== undefined), u = G.units[i];
      // "m and 4m" are masses in letters, not metres.
      if (/^\d$/.test(m[1]) && !m[2] && /^[a-zA-Z]$/.test(m[i + 4]) && m[0].length === 2) continue;
      const n = da || !/^-?\d{1,3}(,\d{3})+(\.|$)/.test(m[1]) ? m[1].replace(',', '.') : m[1].replaceAll(',', '');
      const x = parseFloat(n) * 10 ** (m[3] || 0);
      const value = (u[5] || 0) + x * u[1];
      if (!Number.isFinite(value) || out.some(o => o.text === m[0].trim())) continue;
      out.push({ text: m[0].trim(), value, si: u[2], id: u[3], name: u[4], same: u[1] === 1 && !u[5] });
    }
    return out;
  }

  // The sentences that ask for something, and the quantity each one asks for first.
  function asked(G, s) {
    const parts = s.split(/(?<=[.?!:])\s+(?=[\p{Lu}(])/u);
    const q = parts.filter(p => /\?|^\(?(find|determine|calculate|compute|what|how|which|when|where|estimate|hvad|hvor|hvilke\w*|hvornår|bestem|beregn|find)\b/iu.test(p));
    const out = [];
    for (const p of q.slice(0, 3)) {
      const from = Math.max(0, p.search(/\b(what|how|which|when|where|find|determine|calculate|compute|estimate|hvad|hvor|hvilke|hvornår|bestem|beregn)/iu));
      let best = null;
      G.asks.forEach(([r, id, name], i) => { const m = re(r).exec(p.slice(from)); if (m && (!best || m.index < best.at)) best = { at: m.index, id, name, i }; });
      if (best && !out.some(o => o.id === best.id)) out.push({ id: best.id, name: best.name });
    }
    return out;
  }

  // The question without its answer options (A) ... B) ...), whose numbers are not given values.
  const stem = s => s.replace(/\s\(?A[).]\s.*?\s\(?B[).]\s.*$/u, '');

  function read(G, text) {
    const all = clean(text), s = stem(all) || all;
    return { s, all, values: values(G, s), asks: asked(G, s), phrases: G.phrases.flatMap(([r, means]) => { const m = re(r).exec(s); return m ? [{ text: m[0], means }] : []; }) };
  }

  // The question types that fit, best first: [{ type, score, why: [the words that pointed to it] }].
  function rank(G, text, r = read(G, text)) {
    const words = r.s.toLowerCase().match(/\p{L}{4,}/gu) || [], short = words.length < 8;
    return G.types.map(type => {
      let score = 0; const why = [];
      for (const c of type.cue) {
        const at = c.indexOf(':'), w = +c.slice(0, at), m = re(c.slice(at + 1)).exec(r.all);
        if (m) { score += w; if (w > 0) why.push([w, m[0]]); }
      }
      if (score > 0 && r.asks.some(a => type.find.includes(a.id))) score += SCORE.asked;
      if (short) { const t = `${type.t} ${type.see}`.toLowerCase(); score += SCORE.title * words.filter(w => t.includes(w)).length; }
      return { type, score, why: why.sort((a, b) => b[0] - a[0]).map(x => x[1]) };
    }).filter(x => x.score >= SCORE.least).sort((a, b) => b.score - a.score);
  }

  return { read, rank, clean };
})();
const GUIDES_ERROR = id => `No question guide called "${id}" was loaded. Check "guide" and "scripts" in the course's course.js.`;

FEATURES.guide = {
  label: 'Question guide',
  mount(el, { course, config, store, esc }) {
    const G = typeof GUIDES == 'undefined' ? null : GUIDES[config.guide];
    if (!G) throw new Error(GUIDES_ERROR(config.guide));
    const CMP = COMPENDIA[config.compendium], home = '#' + course.id;
    const byId = Object.fromEntries(G.types.map(t => [t.id, t]));
    const S = Object.assign({ text: '', type: '', need: {} }, store.load());
    const deep = decodeURIComponent(location.hash).split('/')[2];
    if (byId[deep]) S.type = deep;
    if (!byId[S.type]) S.type = '';
    const save = () => store.save(S);

    // Formulas and texts: _x and _{xy} are subscripts, ^2 and ^{-1} superscripts.
    const math = s => esc(s).replace(/_(?:\{([^}]*)\}|(.))/gu, (_, a, b) => `<sub>${a ?? b}</sub>`).replace(/\^(?:\{([^}]*)\}|(.))/gu, (_, a, b) => `<sup>${a ?? b}</sup>`);
    const lines = eq => eq.split(/,  +/).map(x => `<span>${math(x)}</span>`).join('');
    const num = x => { const a = Math.abs(x); return a && (a >= 1e5 || a < 1e-3) ? x.toExponential(3).replace(/\.?0+e/, 'e').replace(/e([+-])(\d+)/, (_, s, n) => `·10<sup>${s === '-' ? '−' : ''}${n}</sup>`) : String(+x.toPrecision(5)); };

    // The names of the Solver's calculators and of the sketchpads, from their own data.
    const cards = typeof FORMULAS != 'undefined' && FORMULAS[config.formulas]?.cards || [];
    const html = typeof SOLVERS != 'undefined' && SOLVERS[config.solver]?.html || '';
    const calcName = id => {
      const c = cards.find(x => x.id === id);
      if (c) return c.title;
      const at = html.indexOf(`data-card="${id}"`), m = at < 0 ? null : /class="card-title"[^>]*>([\s\S]*?)<\/h2>/.exec(html.slice(at));
      const d = document.createElement('div'); d.innerHTML = m ? m[1] : 'Calculator';
      return d.textContent.trim();
    };
    const title = s => esc(s).replace(/_(\w+)/g, '<sub>$1</sub>');
    // Compendium headings hold each formula three times (as shown, as LaTeX, as shown): keep the first.
    const heading = s => {
      s = s.replace(/\u200b/g, '');
      for (let n = Math.floor(s.length / 2); n > 1; n--) for (let i = 0; i + 2 * n < s.length; i++) {
        const x = s.slice(i, i + n), j = s.indexOf(x, i + n + 1), mid = s.slice(i + n, j);
        if (j > 0 && (/[\\_^]/.test(mid) || mid === x)) return s.slice(0, i) + (/\\tfrac12/.test(mid) ? x.replace(/^21/, '½') : x) + s.slice(j + n);
      }
      return s;
    };
    const panes = Object.fromEntries((typeof DIAGRAMS != 'undefined' && DIAGRAMS[config.diagrams]?.panes || []).map(p => [p[0], p[1]]));

    el.innerHTML = `<div class="qg">
<section class="qg-ask" aria-label="The question">
<label for="qg-text">Type or paste a question</label>
<p class="qg-soft">In English or Danish. A few words are enough, for example “${esc(G.example || 'block slides down a rough slope')}”.</p>
<textarea id="qg-text" rows="7" spellcheck="false"></textarea>
<div class="qg-row"><button class="btn" data-do="clear">Clear</button><button class="btn" data-do="all">All question types</button></div>
<div class="qg-read" aria-live="polite"></div>
</section>
<section class="qg-out" aria-label="How to solve it"></section></div>`;
    const box = el.querySelector('textarea'), $read = el.querySelector('.qg-read'), $out = el.querySelector('.qg-out');
    box.value = S.text;

    let r, ranked;
    let arrays = [];   // np.array([...]) in the question, for the Solver's Data arrays calculator
    const analyse = () => { r = QuestionGuide.read(G, S.text); ranked = r.s ? QuestionGuide.rank(G, S.text, r) : [];
      arrays = config.arrays && typeof DataArrays != 'undefined' && /\[/.test(S.text) ? DataArrays.read(S.text).cols.filter(c => c.vals.length > 1) : []; };

    function drawRead() {
      if (!r.s) { $read.innerHTML = ''; return; }
      const have = {}; for (const v of r.values) have[v.id] = (have[v.id] || 0) + 1;
      $read.innerHTML = `
${r.asks.length ? `<h3>It asks for</h3><p class="qg-chips">${r.asks.map(a => `<b class="ask">${esc(a.name)}</b>`).join('')}</p>` : ''}
${r.values.length ? `<h3>It gives you</h3><ul class="qg-vals">${r.values.map(v => `<li><b>${esc(v.text)}</b>${v.same ? '' : `<span>= ${num(v.value)} ${esc(v.si)}</span>`}<i>${esc(v.name.toLowerCase())}</i></li>`).join('')}</ul>` : ''}
${arrays.length ? `<h3>Lists of values</h3><ul class="qg-vals">${arrays.map(c => `<li><b>${esc(c.name || 'array')}</b><span>${c.vals.length} values</span></li>`).join('')}</ul><button class="btn main" data-do="arrays">Put them in Data arrays</button>` : ''}
${r.phrases.length ? `<h3>What the words mean</h3><dl>${r.phrases.map(p => `<dt>“${esc(p.text)}”</dt><dd>${math(p.means)}</dd>`).join('')}</dl>` : ''}
${r.values.length ? `<button class="btn" data-do="lookup">Find formulas that use these values</button>` : ''}
${!r.asks.length && !r.values.length && !r.phrases.length && !arrays.length ? '<p class="qg-soft">No values or key words found yet. Paste the whole question, with the numbers.</p>' : ''}`;
    }

    // Which steps are needed: the ticks you set, otherwise what the question suggests.
    const given = s => s.unit && r.values.find(v => v.si === s.unit);
    const wanted = s => s.ask && r.asks.find(a => s.ask.split(' ').includes(a.id));
    const needs = (t, i) => { const own = S.need[t.id]?.[i], s = t.steps[i]; return own !== undefined ? own : s.opt ? !!wanted(s) : !given(s); };

    function verdict(t) {
      const n = t.steps.filter((s, i) => s.eq && needs(t, i)).length;
      if (!t.steps.some(s => s.eq)) return ['No calculation', G.noCalc || 'You answer it from directions or a drawing.'];
      if (!n) return ['Nothing left to calculate', 'You have marked every formula as not needed.'];
      if (n === 1) return ['One formula is enough', 'Put in what you know and solve for the unknown.'];
      return [`${['', '', 'Two', 'Three', 'Four', 'Five'][n] || n} formulas, in this order`, 'The result of one step goes into the next.'];
    }

    function drawType(t) {
      const g = G.groups.find(x => x.id === t.g), rows = ranked.slice(0, 5), hit = ranked.find(x => x.type === t);
      const others = rows.filter(x => x.type !== t && x.score >= (rows[0]?.score || 0) * .4);
      const [v, sub] = verdict(t);
      let k = 0;
      $out.innerHTML = `
<p class="qg-kind">${esc(g.title)}</p>
<h2 tabindex="-1">${esc(t.t)}</h2>
${hit?.why.length ? `<p class="qg-soft">${hit.score < 4 ? 'A guess from few words' : 'Chosen'} because of ${hit.why.slice(0, 3).map(w => `“${esc(brief(w))}”`).join(', ')}.${hit.score < 4 ? ' Check that it fits.' : ''}</p>` : `<p class="qg-soft">${math(t.see)}</p>`}
${others.length ? `<div class="qg-alt"><span>${hit ? 'Not quite it? It could also be, or continue with:' : 'Your question fits better with:'}</span>${others.map(x => `<button data-type="${x.type.id}">${esc(x.type.t)}</button>`).join('')}</div>` : ''}
<h3>The theory</h3><p>${math(t.idea)}</p>
<div class="qg-verdict"><b>${v}</b><span>${sub}</span></div>
<ol class="qg-steps">${t.steps.map((s, i) => {
        const on = needs(t, i), got = given(s), can = s.skip || s.opt || got;
        return `<li class="${on ? '' : 'off'}"><span class="n">${on ? ++k : '–'}</span><div>
<h4>${s.eq ? 'Find ' : 'Decide on '}${math(s.get)}</h4>
${s.eq ? `<p class="eq">${lines(s.eq)}</p>` : ''}<p>${math(s.how)}</p>
${can ? `<label><input type="checkbox" data-step="${i}"${on ? ' checked' : ''}> I need this step<small>${got ? `The question gives ${esc(got.text)}. Tick it if that is another quantity.` : wanted(s) ? `The question asks for the ${esc(wanted(s).name)}.` : s.opt ? `Only when ${math(s.skip || 'the question asks for it')}` : `Not when ${math(s.skip)}`}</small></label>` : ''}
${s.s ? `<p class="qg-links">${s.s.split(' ').map(id => `<a href="${home}/solver/${id}">Solver: ${title(calcName(id))}</a>`).join('')}</p>` : ''}</div></li>`;
      }).join('')}</ol>
${t.twist?.length ? `<h3>If the question is a bit different</h3><dl>${t.twist.map(([q, a]) => `<dt>${math(q)}</dt><dd>${math(a)}</dd>`).join('')}</dl>` : ''}
${t.trap ? `<p class="qg-trap"><b>Watch out</b> ${math(t.trap)}</p>` : ''}
${links('Read the theory', (t.cmp || []).filter(id => CMP?.sections[id]).map(id => `<button data-sec="${id}">${esc([CMP.sections[id][0], heading(CMP.sections[id][1])].filter(Boolean).join(' '))}</button>`))}
${links('Draw it', (t.dia || []).filter(id => panes[id]).map(id => `<a href="${home}/diagrams/${id}">${esc(panes[id])}</a>`))}
${links('Solved exam questions of this type', (t.ex || []).filter(id => CMP?.sections['ex-' + id]).map(id => `<button data-sec="ex-${id}">${esc(heading(CMP.sections['ex-' + id][1]))}</button>`))}`;
    }
    // A long match is shown by its first and last word.
    const brief = w => { const p = w.trim().split(' '); return w.length > 30 && p.length > 2 ? `${p[0]} … ${p.at(-1)}` : w.trim(); };
    const links = (title, list) => list.length ? `<h3>${title}</h3><p class="qg-links">${list.join('')}</p>` : '';

    function drawAll() {
      $out.innerHTML = `
${r.s && !ranked.length ? '<p class="qg-verdict"><b>No question type fits these words</b><span>Use the method below, or pick the situation that looks most like it.</span></p>' : ''}
<h2 tabindex="-1">A method that works for any question</h2>
<ol class="qg-steps">${(G.method || METHOD).map(([h, p], i) => `<li><span class="n">${i + 1}</span><div><h4>${h}</h4><p>${p}</p></div></li>`).join('')}</ol>
${G.test || TEST}
<p class="qg-links"><a href="${home}/solver/lookup">Formula lookup: pick what you have and what you need</a>${panes['dg-read'] ? `<a href="${home}/diagrams/dg-read">${esc(panes['dg-read'])}</a>` : ''}</p>
<h2>Which situation is it?</h2>
<div class="qg-groups">${G.groups.map(g => `<section><h3>${esc(g.title)}</h3><p>${math(g.law)}</p><ul>${G.types.filter(t => t.g === g.id).map(t => `<li><button data-type="${t.id}">${esc(t.t)}</button></li>`).join('')}</ul></section>`).join('')}</div>`;
    }

    const METHOD = [
      ['Find what is asked for', 'Underline it, and write its symbol and unit. The unit alone rules out most formulas.'],
      ['List what is given, in SI units', 'Look for hidden values too: “from rest” means a start speed of 0, and “smooth” means no friction.'],
      ['Draw it, and choose two moments', 'Before and after, top and bottom. Mark a positive direction.'],
      ['Ask what stays the same', 'Is it energy, momentum, angular momentum or temperature? Or do the forces balance? This picks the theory. If nothing does, use ΣF = m·a.'],
      ['Write the formula and count the unknowns', 'Use the test below to see if one formula is enough.'],
      ['Check the answer', 'Is the unit right, and is the size reasonable? Does it get larger when it should?'],
    ];

    const TEST = `<h3>One formula or several?</h3>
<p>Write the formula that contains what you are asked for. Cross off everything the question gives. Then look at what is left:</p>
<dl class="qg-test"><dt>Only the thing you want</dt><dd><b>One formula is enough.</b> Solve for it.</dd>
<dt>One more unknown</dt><dd><b>Two formulas.</b> Find that unknown first, with another formula that contains it and only values you know.</dd>
<dt>Two or more unknowns</dt><dd><b>You need one equation for each unknown.</b> Use one equation per body or per direction, or a conservation law that skips what happens in between.</dd>
<dt>A letter that is in no question value</dt><dd>It often cancels, as the mass does on a slope. Carry on with the letter.</dd></dl>`;

    const draw = () => S.type ? drawType(byId[S.type]) : drawAll();
    // Keep the address in step without loading the page again.
    const address = () => history.replaceState(null, '', `${home}/${config.id || 'guide'}${S.type ? '/' + S.type : ''}`);
    const choose = (id, focus) => { S.type = id; save(); address(); draw(); if (focus) { const h = $out.querySelector('h2'); h.focus({ preventScroll: true }); if (h.getBoundingClientRect().top < 0 || h.getBoundingClientRect().top > innerHeight * .8) $out.scrollIntoView({ block: 'start' }); } };

    let wait;
    box.addEventListener('input', () => {
      clearTimeout(wait);
      wait = setTimeout(() => {
        S.text = box.value; S.need = {}; analyse(); drawRead();
        choose(ranked[0]?.type.id || '');
      }, 250);
    });
    const click = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.type) choose(b.dataset.type, true);
      else if (b.dataset.sec) FEATURES.compendium.open(CMP, b.dataset.sec, b.textContent);
      else if (b.dataset.do === 'clear') { clearTimeout(wait); S.text = box.value = ''; S.need = {}; analyse(); drawRead(); choose(''); box.focus(); }
      else if (b.dataset.do === 'all') choose('', true);
      else if (b.dataset.do === 'arrays') { DataArrays.inbox = S.text; location.hash = config.arrays.at; }
      else if (b.dataset.do === 'lookup') {
        // Hand the values and what is asked for to the Solver's Formula lookup.
        const key = `ucs:${course.id}:solver`, have = {};
        for (const v of r.values) have[v.id] = (have[v.id] || 0) + 1;
        try { const o = JSON.parse(localStorage.getItem(key)) || {}; o.lookup = { have, find: r.asks.slice(0, 1).map(a => a.id).filter(id => id !== 'unc'), mod: '' }; localStorage.setItem(key, JSON.stringify(o)); } catch {}
        location.hash = `${home}/solver/lookup`;
      }
    };
    el.firstChild.addEventListener('click', click);
    $out.addEventListener('change', e => {
      const i = e.target.dataset.step; if (i === undefined) return;
      (S.need[S.type] ||= {})[i] = e.target.checked; save(); draw();
      $out.querySelector(`[data-step="${i}"]`)?.focus();
    });

    analyse(); drawRead(); draw();
    return () => { if (S.text !== box.value) { S.text = box.value; } clearTimeout(wait); save(); };
  },
};
