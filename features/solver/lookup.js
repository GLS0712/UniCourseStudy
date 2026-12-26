// Formula lookup: click the quantities a question gives and the one it asks for, and get the Solver's calculators
// that connect them, most likely first. It is a view of the Solver tool (features/solver/solver.js); its data file sets
// LOOKUPS['<id>'] (see the top of courses/10060-physics/lookup.js), named by "lookup" in the course's course.js.
//
// How a calculator is found. A formula card is a list of equations, and the Solver works out a blank from an equation
// where everything else is known. So for every variable of every card, routes() lists the sets of other variables that
// are enough to calculate it, with the equations used on the way. A search matches those sets with what you picked.
//
// How they are ranked (score, 100 is a perfect fit; see SCORE). A calculator loses points for each value it still needs, for each
// thing you picked that it doesn't use, for a match that is close but not the same quantity (a height for a distance),
// and a little for extra steps and for not being a general formula. When a single value is missing and another
// calculator gives it from what you have, the two are shown together ("First find ...").
const LOOKUPS = {};

const FormulaLookup = (() => {
  const SCORE = { missing: 24, zero: 4, unused: 12, unusedMass: 7, fewUsed: 10, near: 16, nearFind: 26, step: 2, def: 1, special: 4, twoSteps: 14, noFind: 45 };
  // What someone types in the search box when the question has a list of measurements (English and Danish)
  const ARRAY_WORDS = ['array', 'np.array', 'numpy', 'list', 'liste', 'data', 'table', 'tabel', 'excel', 'csv', 'column', 'kolonne', 'measurements', 'målinger', 'måledata', 'exponent', 'eksponent', 'alpha', 'power law', 'potenslov', 'potens', 'proportional', 'fit', 'regression', 'slope', 'hældning', 'curve'];
  const MAX_ROUTES = 300, MAX_STEPS = 5;

  // The index of all calculators. opts: { LK: the lookup data, cards: formula cards, scope, groups: the Solver's groups,
  // titleOf(key): title of a hand-written calculator, or nothing when it is not on the page }.
  function build({ LK, cards, scope, groups = {}, titleOf }) {
    const kinds = {};
    for (const g of LK.groups) for (const [id, sym, name, words = ''] of g.items) kinds[id] = { id, sym, name, words, group: g.title };
    const near = {};
    for (const [pair, q] of Object.entries(LK.near)) { const [a, b] = pair.split(' '); near[`${a} ${b}`] = near[`${b} ${a}`] = q; }
    const place = {};
    for (const [mod, list] of Object.entries(groups)) for (const g of list) for (const k of g.items || []) place[k] = { mod, group: g.id, title: g.title };
    const zero = {};
    for (const [when, list] of LK.zero) for (const k of list) zero[k] = when;

    const kindOf = (card, v) => {
      const key = `${card.id}.${v.name}`;
      if (key in LK.kinds) return LK.kinds[key];
      const r = LK.rules.find(([unit, re]) => unit === v.unit && (!re || re.test(`${v.sym}|${v.label}`)));
      return r ? r[2] : null;
    };
    const items = [];
    const add = (card, title, mod, hand) => {
      const C = FormulaCards.compile(card, scope);
      const kind = {}; for (const v of C.vars) kind[v.name] = kindOf(card, v);
      items.push({ id: card.id, card, C, title, mod, hand, kind, basic: place[card.id]?.group === 'basics', routes: {} });
    };
    for (const card of cards) add(card, card.title, card.mod, false);
    for (const [id, x] of Object.entries(LK.cards)) { const title = titleOf(id); if (title) add({ id, ...x }, title, place[id]?.mod, true); }
    return { LK, kinds, near, zero, items };
  }

  // Every way to calculate variable f of a card: [{ need: [variables], eqs: [equations, last step first] }].
  function routes(it, f) {
    if (it.routes[f]) return it.routes[f];
    const { C, card } = it, out = [], seen = new Set();
    let todo = [];
    const push = (need, eqs, known) => {
      const key = [...need].sort().join() || '-';
      if (seen.has(key) || seen.size >= MAX_ROUTES) return;
      seen.add(key); todo.push({ need, eqs, known });
    };
    if (!card.in?.includes(f)) for (const e of C.eqs) if (e.used.includes(f)) push(e.used.filter(n => n !== f), [e], [f]);
    while (todo.length) {
      const now = todo; todo = [];
      for (const r of now) {
        if (!card.in || r.need.every(n => card.in.includes(n))) out.push({ need: r.need, eqs: r.eqs });
        if (r.eqs.length >= MAX_STEPS) continue;
        // Instead of being given n, work it out from another equation (that doesn't need what is worked out later).
        for (const n of r.need) if (!card.in?.includes(n)) for (const e of C.eqs) {
          if (r.eqs.includes(e) || !e.used.includes(n) || e.used.some(m => r.known.includes(m))) continue;
          push([...new Set([...r.need.filter(m => m !== n), ...e.used.filter(m => m !== n)])], [...r.eqs, e], [...r.known, n]);
        }
      }
    }
    return it.routes[f] = out;
  }

  const fit = (ix, a, b) => !a || !b ? 0 : a === b ? 1 : ix.near[`${a} ${b}`] || 0;

  // Pairs what you have (a list of quantities) with variables of a card, best fits first.
  // Returns { by: { variable: index in have }, by2: the second value of a pair, loss, used: Set of indexes }.
  function match(ix, it, names, have) {
    const pairs = [], by = {}, by2 = {}, used = new Set();
    for (const n of names) have.forEach((h, i) => { const q = fit(ix, it.kind[n], h); if (q) pairs.push([q, n, i]); });
    pairs.sort((a, b) => b[0] - a[0]);
    let loss = 0;
    for (const [q, n, i] of pairs) if (!(n in by) && !used.has(i)) { by[n] = i; used.add(i); loss += 1 - q; }
    // Two temperatures also give the change ΔT, and so on.
    for (const n of names) {
      const p = !(n in by) && ix.LK.pairs[it.kind[n]]; if (!p) continue;
      const i = have.findIndex((h, k) => h === p[0] && !used.has(k)), j = have.findIndex((h, k) => k !== i && h === p[1] && !used.has(k));
      if (i >= 0 && j >= 0) { by[n] = i; by2[n] = j; used.add(i); used.add(j); loss += .1; }
    }
    return { by, by2, loss, used };
  }

  const RESULT = /final|after|end |landing/;
  // What the picked quantities a calculator doesn't use cost. A mass often cancels out, so it costs less.
  function left(have, used) {
    let cost = 0;
    have.forEach((h, i) => { if (!used.has(i)) cost += h === 'm' ? SCORE.unusedMass : SCORE.unused; });
    return cost + (used.size * 2 < have.length ? SCORE.fewUsed : 0);
  }

  // The best way this card gives the quantity find (null: anything) from what you have, or null. Its alts are the best
  // ways that lack one value, by that value, for twoStep in search().
  function best(ix, it, have, find) {
    let top = null;
    const alts = {}, targets = {};
    const extra = (it.basic ? 0 : SCORE.special) - (ix.LK.rank[it.id] || 0);
    for (const v of it.C.vars) {
      const q = find ? fit(ix, it.kind[v.name], find) : 1;
      if (!q) continue;
      for (const r of routes(it, v.name)) {
        const names = find ? r.need : [...r.need, v.name];
        const m = match(ix, it, names, have);
        if (have.length && !m.used.size) continue;
        const def = [], zero = [], missing = [];
        for (const n of r.need) {
          if (n in m.by) continue;
          if (n in (it.card.def || {})) def.push(n);
          else if (ix.zero[`${it.id}.${n}`]) zero.push(n);
          else missing.push(n);
        }
        // Nothing to find was picked: one blank is what the calculator gives you.
        if (!find && v.name in m.by && missing.length) missing.pop();
        const unused = have.length - m.used.size;
        const score = 100 - SCORE.missing * missing.length - SCORE.zero * zero.length - left(have, m.used) - SCORE.near * m.loss
          - SCORE.nearFind * (1 - q) - SCORE.step * (r.eqs.length - 1) - SCORE.def * Math.min(def.length, 6) - extra
          + (RESULT.test(v.label) ? .5 : 0);   // of two temperatures, the final one is more likely the unknown
        const one = missing.length === 1 ? missing[0] : null;
        if (targets[v.name]?.score >= score && !(one && !(alts[one]?.score >= score))) continue;
        const res = { it, find, target: v.name, route: r, by: m.by, by2: m.by2, used: m.used, def, zero, missing, unused, score, q };
        if (!top || score > top.score) top = res;
        if (!(targets[v.name]?.score >= score)) targets[v.name] = res;
        if (one && !(alts[one]?.score >= score)) alts[one] = res;
      }
    }
    // Other answers of the same kind from the same values (the speed after an elastic and after an inelastic collision).
    const also = !top || !find || top.missing.length || top.q < 1 ? [] : Object.values(targets).filter(r => r.target !== top.target && r.q === 1 && !r.missing.length && r.score >= top.score - 1).slice(0, 3);
    return top && { ...top, alts: Object.values(alts), also };
  }

  // What a result gives for made-up values, to see that two calculators use the same formula (F = m·a and a = F/m, or
  // two cards with v² = 2·a·d). Falls back on its equations when those values have no solution.
  const probe = i => 3.7 + 2.3 * i + .31 * i * i;
  function signature(r) {
    const { it } = r, vals = {}, count = {};
    for (const n of r.route.need) {
      const k = it.kind[n] || n;
      vals[n] = n in r.by ? (n in r.by2 ? probe(r.by2[n]) - probe(r.by[n]) : probe(r.by[n]))
        : r.zero.includes(n) ? 0 : r.def.includes(n) ? it.card.def[n] : 19 + 1.7 * (k.charCodeAt(0) % 13) + 5.3 * (count[k] = (count[k] || 0) + 1);
    }
    // This result's equations, last step last. "x = ..." and "x^2 = ..." need no solving, which keeps the search quick.
    const key = `${r.target}|${r.route.eqs.map(e => e.text).join('|')}|${Object.values(vals)}`;
    const done = it.probes ||= {};
    if (!(key in done)) {
      for (const e of [...r.route.eqs].reverse()) {
        const n = e.used.find(m => !(m in vals)), [l, right] = e.text.split('=').map(s => s.trim());
        const direct = (l === n || l === `${n}^2`) && !new RegExp(`(^|[^\\w.])${n}(?!\\w)`).test(right);
        if (direct) { const y = e.f({ ...vals, [n]: 1 })[1]; vals[n] = l === n ? y : Math.sqrt(y); }
        else vals[n] = FormulaCards.solve({ ...it.C, eqs: [e] }, vals).vals[n];
        if (!Number.isFinite(vals[n])) break;
      }
      done[key] = vals[r.target];
    }
    const x = done[key];
    const by = r.first ? '<' + signature(r.first) : '';
    if (Number.isFinite(x) && x) return Math.abs(x).toPrecision(6) + by;
    return r.route.eqs.map(e => e.text.replace(/[A-Za-z_]\w*/g, w => it.kind[w] || w).replace(/\s+/g, '')).sort().join(';') + by;
  }

  // have: list of quantity ids (twice for two of them), find: list of quantity ids. mod: only this topic (optional).
  // Returns results, best first: { it, score, parts: [result per thing to find], lacks: [not found], same: [others] }.
  function search(ix, have, find, mod) {
    if (!have.length && !find.length) return [];
    const memo = {};
    const all = f => memo[f] ||= ix.items.map(it => best(ix, it, have, f)).filter(Boolean).sort((a, b) => b.score - a.score);
    // One value missing that another calculator gives, using something this one leaves unused: do that first.
    const twoStep = r => {
      if (r.missing.length !== 1) return r;
      const n = r.missing[0], kind = r.it.kind[n];
      if (!ix.LK.bridge.includes(kind) || have.includes(kind) || r.q < .8) return r;
      let pick = null;
      for (const h of all(kind)) {
        if (h.target === n && h.it === r.it || h.missing.length || h.zero.length || h.q < .8) continue;
        if (h.it.mod !== r.it.mod && !(ix.LK.chains[r.it.mod] || []).includes(h.it.mod)) continue;
        const both = new Set([...r.used, ...h.used]);
        if (both.size === r.used.size) continue;
        const score = r.score + SCORE.missing + left(have, r.used) - left(have, both) - SCORE.twoSteps - (100 - h.score - left(have, h.used));
        if (!pick || score > pick.score) pick = { score, first: h, unused: have.length - both.size };
      }
      return pick && pick.score > r.score ? { ...r, ...pick, missing: [], for: n } : r;
    };
    const out = [];
    for (const it of ix.items) {
      if (mod && it.mod !== mod) continue;
      const parts = [], lacks = [];
      for (const f of find.length ? find : [null]) {
        const r = best(ix, it, have, f);
        if (!r) lacks.push(f);
        else parts.push(find.length && have.length ? r.alts.map(twoStep).reduce((a, b) => b.score > a.score ? b : a, r) : r);
      }
      if (!parts.length) continue;
      const score = (parts.reduce((s, p) => s + p.score, 0) + lacks.length * SCORE.noFind) / (parts.length + lacks.length);
      out.push({ it, score, parts, lacks, same: [] });
    }
    out.sort((a, b) => b.score - a.score || b.it.basic - a.it.basic || a.it.C.eqs.length - b.it.C.eqs.length);
    // The same formula in several calculators: keep the best, and name the others under it.
    const top = out[0]?.score ?? 0, seen = new Map(), res = [];
    for (const r of out) {
      if (res.length >= 3 && r.score < Math.max(20, top - 45) || r.parts.every(p => p.missing.length > 3)) continue;
      const key = r.parts.map(signature).join('|') + r.lacks.join();
      if (seen.has(key)) { seen.get(key).same.push(r); continue; }
      seen.set(key, r); res.push(r);
    }
    return res;
  }

  // ---- The page ----
  // opts: { ix, esc, saved: what was picked last time, save(picked), topics: { mod: name }, link(id): address of a
  // calculator, open(id, result): show it in the Solver, arrays(): open the Data arrays calculator (optional) }.
  function mount(el, { ix, esc, saved, save, topics, link, open, arrays }) {
    const { kinds, LK } = ix;
    const have = {}, find = new Set();
    for (const [k, n] of Object.entries(saved?.have || {})) if (kinds[k] && n > 0) have[k] = Math.min(9, n);
    for (const k of saved?.find || []) if (kinds[k]) find.add(k);
    let mod = topics[saved?.mod] ? saved.mod : '', limit = 8, results = [];

    const fmt = FormulaCards.fmt;
    const FIND = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/></svg>';
    el.innerHTML = `<div class="lk">
  <section class="lk-pick" aria-labelledby="lk-h1">
    <h2 id="lk-h1">What does the question give, and what does it ask for?</h2>
    <p class="lk-how">Click a quantity once for each value you are given (twice for two masses). Press <b class="lk-key">${FIND}Find</b> on the one you need.</p>
    ${arrays ? `<p class="lk-arr"><span><b>A whole list of values?</b> np.array, a table or an Excel column, to find an exponent, a slope, a constant or a value for every row.</span><button type="button" class="btn" data-arr>Open Data arrays</button></p>` : ''}
    <div class="lk-filter"><label for="lk-q">Search quantities</label><input id="lk-q" type="search" autocomplete="off" placeholder="${esc(LK.searchExample || 'mass, start velocity, masse, hastighed ...')}"></div>
    ${LK.groups.map(g => `<fieldset class="lk-group"><legend>${esc(g.title)}</legend><div class="lk-tiles">${g.items.map(([id, sym, name]) => `
      <div class="lk-tile" data-k="${id}"><button type="button" class="lk-add" title="I have this"><b>${esc(sym)}</b><span>${esc(name)}</span><em class="lk-n" hidden></em></button><button type="button" class="lk-less" aria-label="One fewer: ${esc(name)}" hidden>−</button><button type="button" class="lk-find" aria-pressed="false" aria-label="Find ${esc(name)}" title="I need to find this">${FIND}<span>Find</span></button></div>`).join('')}</div></fieldset>`).join('')}
    <p class="lk-none" hidden>No quantity matches that. Try another word, or clear the search.</p>
  </section>
  <section class="lk-res" aria-labelledby="lk-h2">
    <div class="lk-sum"></div>
    <div class="lk-bar"><h2 id="lk-h2" aria-live="polite"></h2><label>Topic <select id="lk-mod"><option value="">All topics</option>${Object.entries(topics).map(([m, n]) => `<option value="${esc(m)}"${m === mod ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>
    <ol class="lk-list"></ol>
    <button type="button" class="btn lk-more" hidden>Show more</button>
  </section>
  <button type="button" class="btn main lk-jump" hidden></button>
</div>`;
    const $ = s => el.querySelector(s);

    const kindName = k => kinds[k].name;
    const varOf = (it, n) => it.C.vars.find(v => v.name === n);
    // What a starting value stands for, when it is a choice in a menu (card.pick).
    const named = (card, n) => { const t = FormulaCards.pickName(card.pick?.[n], card.def[n]); return t ? ` (${esc(t)})` : ''; };
    const varText = (it, n) => { const v = varOf(it, n); return `<b class="lk-sym">${esc(v.sym)}</b> ${esc(v.label)}`; };
    const eqHtml = r => [...r.route.eqs].reverse().map(e => `<code>${FormulaCards.show(e, r.it.C, esc)}</code>`).join('');
    const a = (it, key, cls, text) => `<a class="${cls}" href="${esc(link(it.id))}" data-open="${key}">${text}</a>`;

    function partHtml(r, p, key) {
      const it = r.it, notes = [];
      let h = '';
      if (p.first) h += `<div class="lk-step"><p>First find ${varText(it, p.for)} with ${p.first.it === it ? 'this calculator' : a(p.first.it, key + '.first', 'lk-link', esc(p.first.it.title))}</p><div class="lk-eqs">${eqHtml(p.first)}</div></div><p class="lk-then">Then use it here:</p>`;
      const also = p.first ? [] : p.also;
      if (also.length) for (const x of [p, ...also]) h += `<p class="lk-or">${varText(it, x.target)}</p><div class="lk-eqs">${eqHtml(x)}</div>`;
      else h += `<div class="lk-eqs">${eqHtml(p)}</div>`;
      if (p.missing.length) notes.push(`<li class="need">Also needs ${p.missing.map(n => varText(it, n)).join(', ')}</li>`);
      const whens = {};
      for (const n of p.zero) (whens[ix.zero[`${it.id}.${n}`]] ||= []).push(n);
      for (const [when, ns] of Object.entries(whens)) notes.push(`<li>Set ${ns.map(n => varText(it, n)).join(', ')} to 0 ${esc(when)}</li>`);
      const defs = p.def.filter(n => !/^\s*$/.test(varOf(it, n).label));
      if (defs.length) notes.push(`<li>Starts with ${defs.map(n => { const v = varOf(it, n); return `<b class="lk-sym">${esc(v.sym)}</b> = ${esc(fmt(it.card.def[n]))}${v.unit ? ' ' + esc(v.unit === 'deg' ? '°' : v.unit) : ''}${named(it.card, n)}`; }).join(', ')}; change it if the question gives another value</li>`);
      return h + (notes.length ? `<ul class="lk-notes">${notes.join('')}</ul>` : '');
    }

    function badge(r, total) {
      const miss = Math.max(...r.parts.map(p => p.missing.length)), un = Math.min(...r.parts.map(p => p.unused));
      if (r.lacks.length) return `<span class="lk-tag">Doesn't give ${esc(r.lacks.map(k => kindName(k).toLowerCase()).join(', '))}</span>`;
      if (miss) return `<span class="lk-tag">Needs ${miss} more</span>`;
      if (r.parts.some(p => p.first)) return '<span class="lk-tag two">Two steps</span>';
      if (!total) return '';
      return un ? `<span class="lk-tag part">Uses ${total - un} of ${total}</span>` : '<span class="lk-tag full">Uses everything you picked</span>';
    }

    function render() {
      const list = Object.entries(have).flatMap(([k, n]) => Array(n).fill(k));
      const any = list.length || find.size;
      results = search(ix, list, [...find], mod);
      for (const t of el.querySelectorAll('.lk-tile')) {
        const k = t.dataset.k, n = have[k] || 0, f = find.has(k), c = t.querySelector('.lk-n');
        t.classList.toggle('on', n > 0); t.classList.toggle('want', f);
        c.hidden = !n; c.textContent = n ? `×${n}` : '';
        t.querySelector('.lk-less').hidden = !n;
        t.querySelector('.lk-find').setAttribute('aria-pressed', String(f));
      }
      const chip = (k, n, type) => `<button type="button" class="lk-chip ${type}" data-rm="${type}" data-k="${k}" title="Remove"><b>${esc(kinds[k].sym)}</b> ${esc(kindName(k))}${n > 1 ? ` ×${n}` : ''}<span aria-hidden="true">×</span></button>`;
      $('.lk-sum').innerHTML = any ? `<div><span class="lk-lab">Have</span>${Object.entries(have).map(([k, n]) => chip(k, n, 'have')).join('') || '<i>nothing yet</i>'}</div>
<div><span class="lk-lab">Find</span>${[...find].map(k => chip(k, 1, 'find')).join('') || '<i>not picked, so anything that fits is shown</i>'}</div><button type="button" class="btn btn-sm lk-clear">Clear all</button>` : '';
      $('.lk-sum').hidden = !any;
      $('.lk-bar h2').textContent = !any ? 'Formulas appear here' : results.length ? `${results.length} formula${results.length > 1 ? 's' : ''}, most likely first` : 'No formula connects these';
      $('.lk-list').innerHTML = !any ? `<li class="lk-empty">For example: ${esc(LK.example || 'start velocity, end velocity and distance given, acceleration to find')}. The best match goes on top, and clicking it opens that calculator in the Solver.</li>`
        : !results.length ? `<li class="lk-empty">${mod ? 'Nothing in this topic. Try All topics, or remove' : 'Remove'} one of the quantities, or use a more general one${LK.general === undefined ? ' (Force instead of Tension, Velocity instead of End velocity)' : esc(LK.general)}.</li>`
        : (arrays && Object.values(have).some(n => n > 3) ? '<li class="lk-empty">Many values of the same quantity? <button type="button" class="btn btn-sm" data-arr>Put them in Data arrays</button></li>' : '') + results.slice(0, limit).map((r, i) => `<li class="lk-item"><div class="lk-head"><span class="lk-rank">${i + 1}</span><h3>${a(r.it, String(i), 'lk-title', esc(r.it.title))}</h3>${badge(r, list.length)}</div>
<div class="lk-body">${r.parts.map((p, j) => `${r.parts.length > 1 ? `<p class="lk-for">For ${esc(kindName(p.find).toLowerCase())}</p>` : ''}${partHtml(r, p, `${i}.${j}`)}`).join('')}
<p class="lk-foot"><span>${esc(topics[r.it.mod] || '')}</span>${r.same.length ? `<span>Same formula in ${r.same.slice(0, 5).map((s, j) => a(s.it, `${i}.same.${j}`, 'lk-link', esc(s.it.title))).join(', ')}</span>` : ''}</p></div></li>`).join('');
      $('.lk-jump').hidden = !any || !results.length;
      $('.lk-jump').textContent = `See ${results.length} formula${results.length > 1 ? 's' : ''}`;
      $('.lk-more').hidden = results.length <= limit;
      $('.lk-more').textContent = `Show ${Math.min(8, results.length - limit)} more`;
      save({ have, find: [...find], mod });
    }

    function filter() {
      const words = $('#lk-q').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let n = 0;
      for (const g of el.querySelectorAll('.lk-group')) {
        let shown = 0;
        for (const t of g.querySelectorAll('.lk-tile')) {
          const k = kinds[t.dataset.k], text = `${k.sym} ${k.name} ${k.words}`.toLowerCase();
          t.hidden = !words.every(w => text.includes(w)); if (!t.hidden) shown++;
        }
        g.hidden = !shown; n += shown;
      }
      // Words about lists of data or fits are no quantity: point to Data arrays instead.
      const list = !!arrays && words.some(w => w.length > 2 && ARRAY_WORDS.some(a => a.startsWith(w) || (a.length > 3 && w.startsWith(a))));
      $('.lk-arr')?.classList.toggle('on', list);
      $('.lk-none').hidden = n > 0 || list;
    }
    $('#lk-q').addEventListener('input', filter);
    // Enter picks the first quantity that matches, and the box is ready for the next one.
    $('#lk-q').addEventListener('keydown', e => {
      if (e.key !== 'Enter' || !e.target.value.trim()) return;
      const t = [...el.querySelectorAll('.lk-tile')].find(x => !x.hidden && !x.closest('.lk-group').hidden);
      if (t) { t.querySelector('.lk-add').click(); e.target.value = ''; filter(); }
    });
    $('#lk-mod').addEventListener('change', e => { mod = e.target.value; limit = 8; render(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('button, a[data-open]'); if (!b) return;
      if (b.dataset.open !== undefined) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // the browser opens the link in a new tab or window
        e.preventDefault();
        const [i, j, k] = b.dataset.open.split('.'), r = results[i];
        const x = j === 'same' ? r.same[k] : r, p = j === undefined || j === 'same' ? x.parts[0] : r.parts[j];
        open(k === 'first' ? p.first : p, k === 'first' ? [p.first] : x.parts);
        return;
      }
      if (b.dataset.arr !== undefined) { arrays(); return; }
      const k = b.closest('[data-k]')?.dataset.k;
      if (b.matches('.lk-add')) { have[k] = Math.min(9, (have[k] || 0) + 1); }
      else if (b.matches('.lk-less')) { if (--have[k] <= 0) delete have[k]; }
      else if (b.matches('.lk-find')) { if (!find.delete(k)) find.add(k); }
      else if (b.dataset.rm === 'have') delete have[k];
      else if (b.dataset.rm === 'find') find.delete(k);
      else if (b.matches('.lk-clear')) { for (const x in have) delete have[x]; find.clear(); }
      else if (b.matches('.lk-jump')) { $('.lk-res').scrollIntoView({ block: 'start' }); return; }
      else if (b.matches('.lk-more')) { limit += 8; render(); return; }
      else return;
      limit = 8;
      const back = b.matches('.lk-less') && !have[k];
      render();
      if (back) el.querySelector(`.lk-tile[data-k="${k}"] .lk-add`).focus();
    });
    render();
  }

  return { build, search, routes, mount };
})();
