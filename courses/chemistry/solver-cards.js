// The Chemistry solver's own calculators (the formula calculators are in formulas.js). Each card is data:
//   key     its id in addresses (#chemistry/solver/<key>), used by the compendium and the question guide: don't rename
//   mod     its topic; wide: true for a card over the full width
//   f       the fields: { id, label, type: 'text' | 'area' | 'sel' | 'tab', ph: placeholder, opts, def }
//           'tab' is a table with a row for each species: rows(v) gives [[key, html], ...], cols [{ k, label, ph(key, v), opts }]
//   ex      examples: [[button text, { field: value }], ...]
//   calc    calc(v) gets the typed texts ({ field: text }, a table as { row: { col: text } }) and returns
//           { html, kind: 'ok' | 'warn', vals: { name: number or text } }, or null when there is nothing to show yet. It may
//           throw an Error with a message for the reader. It never touches the page, so solver-exams.js can test it.
// solver.js makes the page from this list.
const CHEM_CARDS = (() => {
  const C = CHEMCALC, D = C.D, { fmt, num, show, esc } = C;
  const has = s => String(s ?? '').trim() !== '';
  const n = s => { if (!has(s)) return undefined; const x = num(s); if (Number.isNaN(x)) throw new Error(`"${s}" is not a number`); return x; };
  const res = items => `<div class="res-grid">${items.filter(Boolean).map(([l, v, hi]) => `<div class="res-item${hi ? ' hi' : ''}"><div class="res-label">${l}</div><div class="res-val">${v}</div></div>`).join('')}</div>`;
  const tbl = (head, rows) => `<div class="tbl-wrap"><table class="data-tbl"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const p = s => `<p>${s}</p>`;
  const pow = s => s.replace(/·10\^(−?\d+)/g, '·10<sup>$1</sup>');
  const N = (x, u = '', s = 4) => pow(fmt(x, s)) + (u ? ` ${u}` : '');
  const rt = (r, k = '') => `<div class="eq-big">${r}</div>${k}`;
  const items = s => String(s ?? '').split(/[;\n]|,(?!\d)|,(?=\d+\s*[A-Z])/).map(x => x.trim()).filter(Boolean);
  const kelvin = s => { const m = /(-?[\d.,]+)\s*°?\s*(C|K)\b/i.exec(String(s).replace(/−/g, '-')); return m ? num(m[1]) + (m[2].toUpperCase() === 'C' ? 273.15 : 0) : undefined; };
  const PU = { atm: 1, bar: 1 / 1.01325, kpa: 1 / 101.325, pa: 1 / 101325, torr: 1 / 760, mmhg: 1 / 760 };
  const atm = s => { const m = /([\d.,]+(?:e-?\d+)?)\s*(atm|bar|kPa|Pa|torr|mmHg)\b/i.exec(String(s)); return m ? num(m[1]) * PU[m[2].toLowerCase()] : undefined; };
  const bal = (text, mode = '', half = false) => C.balance(C.equation(text), mode, half);
  // The typed numbers when the equation is balanced with them, otherwise the balanced one
  const asTyped = text => { const r = C.equation(text); if (C.isBalanced(r)) return { ...r, notes: [] }; const b = C.balance(r); b.notes.unshift('The reaction was balanced for you.'); return b; };
  const notes = r => (r.notes || []).map(x => `<p class="hint">${x}</p>`).join('');
  const rowsOf = (text, f) => { try { const r = f(text); return [...r.left.map(x => [x.f.key + (x.f.state ? `(${x.f.state})` : ''), show(x.f), x, 'l']), ...r.right.map(x => [x.f.key + (x.f.state ? `(${x.f.state})` : ''), show(x.f), x, 'r'])]; } catch { return []; } };
  const MODE = [['', 'As written'], ['acid', 'Acidic: add H⁺ and H₂O'], ['base', 'Basic: add OH⁻ and H₂O']];
  // Smallest whole-number ratio of amounts
  function ratio(ns) {
    const min = Math.min(...ns.filter(x => x > 0));
    for (let k = 1; k <= 10; k++) { const r = ns.map(x => x / min * k); if (r.every(x => Math.abs(x - Math.round(x)) < .1)) return r.map(Math.round); }
    return null;
  }
  const hill = o => ['C', 'H', ...Object.keys(o).filter(e => e !== 'C' && e !== 'H').sort()].filter(e => o[e]).map(e => e + (o[e] > 1 ? o[e] : '')).join('');
  const molecular = (emp, M) => { const m = C.mass(emp); if (!M) return null; const k = Math.max(1, Math.round(M / m)); const a = C.formula(emp).atoms; return { k, f: hill(Object.fromEntries(Object.entries(a).map(([e, x]) => [e, x * k]))), off: Math.abs(M / m - k) }; };
  // Small line plot of points with a fitted line
  function plot(x, y, f, label) {
    const W = 220, H = 130, P = 10, x0 = Math.min(...x), x1 = Math.max(...x), ys = [...y, f.a * x0 + f.b, f.a * x1 + f.b], y0 = Math.min(...ys), y1 = Math.max(...ys);
    const X = v => P + (v - x0) / (x1 - x0 || 1) * (W - 2 * P), Y = v => H - P - (v - y0) / (y1 - y0 || 1) * (H - 2 * P);
    return `<figure class="cc-plot"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}, R² ${fmt(f.r2, 5)}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" fill="none" stroke="currentColor" opacity=".25"/><line x1="${X(x0)}" y1="${Y(f.a * x0 + f.b)}" x2="${X(x1)}" y2="${Y(f.a * x1 + f.b)}" stroke="currentColor" opacity=".5" stroke-width="1.5"/>${x.map((v, i) => `<circle cx="${X(v).toFixed(1)}" cy="${Y(y[i]).toFixed(1)}" r="3.2" fill="currentColor"/>`).join('')}</svg><figcaption>${label}</figcaption></figure>`;
  }
  // A list of 'formula amount' for heat or yields: '120 g SiO2' → { f, n (mol) }
  function amountOf(s) {
    const m = /^([\d.,eE^·*×/()+-]+)\s*(kg|g|mg|mol|mmol)\s+(.+)$/.exec(String(s).trim()); if (!m) throw new Error('Write an amount as in "120 g SiO2" or "2 mol CO"');
    const x = num(m[1]), f = C.formula(m[3]), k = { kg: 1e3, g: 1, mg: 1e-3 }[m[2]];
    return { f, n: k ? x * k / C.mass(f) : x * (m[2] === 'mmol' ? 1e-3 : 1) };
  }
  const L = [];

  // ================= Atoms and light =================
  L.push({ key: 'isotopes', mod: 'mod-atoms', title: 'Isotopes and average atomic mass', sub: 'The average mass from the isotopes, or two abundances from the average.',
    f: [{ id: 'list', label: 'Isotopes: mass and % (one per line)', type: 'area', ph: '68.93 60.11\n70.92 39.89' }, { id: 'avg', label: 'Average mass, if the abundances are unknown (u)', ph: 'e.g. 35.45' }],
    ex: [['Gallium', { list: '68.93 60.11\n70.92 39.89' }], ['Chlorine, find the %', { list: '34.97\n36.97', avg: '35.45' }]],
    calc(v) {
      const rows = String(v.list || '').split(/\n|;/).map(C.list).filter(r => r.length), avg = n(v.avg); if (!rows.length) return null;
      if (avg !== undefined) {
        if (rows.length !== 2) throw new Error('With the average given, write exactly two isotope masses');
        const [a, b] = rows.map(r => r[0]), x = (avg - b) / (a - b); if (x < 0 || x > 1) throw new Error('The average must be between the two masses');
        return { html: res([[`Abundance of ${a} u`, N(x * 100, '%'), 1], [`Abundance of ${b} u`, N((1 - x) * 100, '%'), 1]]) + p('From average = x·m₁ + (1 − x)·m₂.'), vals: { x1: x * 100, x2: (1 - x) * 100 } };
      }
      if (rows.some(r => r.length < 2)) return { html: p('Write a mass and a percentage on each line.'), kind: 'warn' };
      const tot = rows.reduce((s, r) => s + r[1], 0), M = rows.reduce((s, r) => s + r[0] * r[1], 0) / tot;
      const near = Object.values(C.EL).sort((a, b) => Math.abs(a.M - M) - Math.abs(b.M - M))[0];
      return { html: res([['Average atomic mass', N(M, 'u', 5), 1], ['Closest element', `${near.s} (${near.name}, ${near.M})`]]) + (Math.abs(tot - 100) > .5 && Math.abs(tot - 1) > .005 ? p(`The abundances add up to ${fmt(tot)}, not 100 %. They were scaled.`) : ''), vals: { M, el: near.s } };
    } });

  L.push({ key: 'electron-config', mod: 'mod-atoms', title: 'Electron configuration of atoms and ions', sub: 'Configurations, unpaired electrons and the number of s, p, d and f electrons.', wide: true,
    f: [{ id: 'list', label: 'Atoms or ions', ph: 'Cu2+, Ag, I-' }], ex: [['Cu²⁺, Ag, I⁻', { list: 'Cu2+, Ag, I-' }], ['Ru³⁺, O²⁻', { list: 'Ru3+, O2-' }]],
    calc(v) {
      const l = items(v.list); if (!l.length) return null;
      const cs = l.map(s => { const f = C.formula(s), e = Object.keys(f.atoms); if (e.length !== 1 || f.atoms[e[0]] !== 1) throw new Error(`${s}: write one element at a time, for example Fe3+`); return [f, C.config(e[0], f.charge)]; });
      const main = c => { const g = C.groupNo(c.sym); return g < 3 || g > 12; };
      return { html: tbl(['', 'Configuration', 'Electrons', 's', 'p', 'd', 'f', 'Unpaired', 'Valence'], cs.map(([f, c]) => [`<b>${show(f)}</b>`, `${c.core ? `[${c.core}] ` : ''}${C.orb(c, c.rest)}${!c.rest.length ? '(noble gas)' : ''}`, c.total, c.count.s, c.count.p, c.count.d, c.count.f, `<b>${c.unpaired}</b>`, !c.charge || main(c) ? c.valence : `${c.count.d % 10 || (c.c[`${Math.max(3, c.top)}d`] === 10 ? 10 : 0)} d`]))
        + p('Cations lose the outer s electrons first (4s before 3d). Cr, Cu, Mo, Ag, Au and a few more are exceptions with a half-filled or full d subshell. For complex ions, high and low spin also matter: use Complex ion.'),
        vals: Object.fromEntries(cs.flatMap(([f, c], i) => [[`s${i}`, c.count.s], [`p${i}`, c.count.p], [`d${i}`, c.count.d], [`u${i}`, c.unpaired], [`cfg${i}`, `${c.core ? `[${c.core}]` : ''}${c.rest.map(o => o + c.c[o]).join('')}`]])) };
    } });

  L.push({ key: 'quantum-numbers', mod: 'mod-atoms', title: 'Quantum numbers', sub: 'The subshell for n and ℓ, and whether a set is allowed.',
    f: [{ id: 'n', label: 'n', ph: '4' }, { id: 'l', label: 'ℓ', ph: '2' }, { id: 'ml', label: 'mℓ (optional)', ph: '-1' }, { id: 'ms', label: 'mₛ (optional)', ph: '1/2' }], ex: [['n = 4, ℓ = 2', { n: '4', l: '2' }]],
    calc(v) {
      const a = n(v.n), l = n(v.l), ml = n(v.ml), ms = n(v.ms); if (a === undefined) return null;
      const bad = [];
      if (!(Number.isInteger(a) && a > 0)) bad.push('n must be 1, 2, 3, ...');
      if (l !== undefined && !(Number.isInteger(l) && l >= 0 && l < a)) bad.push(`ℓ must be a whole number from 0 to n − 1 = ${a - 1}`);
      if (l !== undefined && ml !== undefined && !(Number.isInteger(ml) && Math.abs(ml) <= l)) bad.push(`mℓ must be from −${l} to ${l}`);
      if (ms !== undefined && Math.abs(ms) !== .5) bad.push('mₛ must be +½ or −½');
      if (bad.length) return { html: p('<b>Not allowed:</b> ' + bad.join('; ') + '.'), kind: 'warn', vals: { ok: 0 } };
      if (l === undefined) return { html: res([['Subshells', Array.from({ length: a }, (_, i) => a + 'spdfghik'[i]).join(', '), 1], ['Orbitals', a * a], ['Most electrons', 2 * a * a]]), vals: { max: 2 * a * a } };
      return { html: res([['Subshell', `${a}${'spdfghik'[l]}`, 1], ['Orbitals in it', 2 * l + 1], ['Most electrons in it', 4 * l + 2], ['mℓ can be', `−${l} to ${l}`.replace('−0', '0')]]) + (ml !== undefined && ms !== undefined ? p('A full set of four quantum numbers describes one electron.') : ''), vals: { sub: `${a}${'spdfghik'[l]}`, ok: 1 } };
    } });

  L.push({ key: 'trends', mod: 'mod-atoms', title: 'Periodic trends: put in order', sub: 'Sorts atoms by size, ionization energy or electronegativity, and ions with equal electrons by size.',
    f: [{ id: 'list', label: 'Elements or ions', ph: 'Na, Cl, K, Br' }, { id: 'by', label: 'Sort by', type: 'sel', opts: [['r', 'Radius (size, polarizability)'], ['ie', 'First ionization energy'], ['en', 'Electronegativity']] }], ex: [['Group 1 sizes', { list: 'Li, Na, K, Rb, Cs', by: 'r' }], ['Ions with 10 electrons', { list: 'O2-, F-, Na+, Mg2+', by: 'r' }]],
    calc(v) {
      const l = items(v.list); if (l.length < 2) return null; const by = v.by || 'r';
      const fs = l.map(s => { const f = C.formula(s), e = Object.keys(f.atoms)[0]; return { f, el: C.EL[e], e: C.EL[e].Z - f.charge }; });
      let rows, txt;
      if (fs.some(x => x.f.charge)) {
        if (by !== 'r') throw new Error('Ions can only be sorted by size');
        const same = new Set(fs.map(x => x.e)).size === 1, col = new Set(fs.map(x => `${C.groupNo(x.el.s)}|${x.f.charge}`)).size === 1;
        if (!same && !col) throw new Error('Ions can be compared here when they have the same number of electrons, or are in the same group with the same charge');
        rows = fs.sort((a, b) => same ? b.el.Z - a.el.Z : a.el.Z - b.el.Z).map(x => [show(x.f), `${x.e} electrons, ${x.el.Z} protons`]);
        txt = same ? 'Same number of electrons: more protons pull harder, so the ion is smaller.' : 'Down a group there is one more shell, so the ion is larger.';
      } else {
        const k = by === 'r' ? 'r' : by, miss = fs.filter(x => x.el[k] == null); if (miss.length) throw new Error(`No value in the table for ${miss.map(x => x.el.s).join(', ')}`);
        rows = fs.sort((a, b) => a.el[k] - b.el[k]).map(x => [show(x.f), N(x.el[k], { r: 'pm', ie: 'kJ/mol', en: '' }[by])]);
        txt = { r: 'Size grows down a group and to the left in a period. Larger atoms have looser electrons, so they are more polarizable.', ie: 'Ionization energy grows up a group and to the right in a period, with small dips at groups 13 and 16.', en: 'Electronegativity grows up a group and to the right in a period; F is highest.' }[by];
      }
      return { html: rt(rows.map(r => r[0]).join(' &lt; ')) + tbl(['Lowest first', 'Value'], rows) + p(txt), vals: { order: fs.map(x => x.f.key).join('<') } };
    } });

  // ================= Amounts and reactions =================
  L.push({ key: 'molar-mass', mod: 'mod-stoich', title: 'Molar mass and composition', sub: 'M and the mass percent of each element, also for hydrates and ions.',
    f: [{ id: 'f', label: 'Formula', ph: 'Fe2(SO4)3 or FeCl3*6H2O' }, { id: 'm', label: 'Mass (g, optional)', ph: '15.0' }], ex: [['FeCl₃·6H₂O, 15.0 g', { f: 'FeCl3*6H2O', m: '15.0' }]],
    calc(v) {
      if (!has(v.f)) return null; const f = C.formula(v.f), M = C.mass(f), m = n(v.m), s = C.salt(v.f);
      const at = Object.entries(f.atoms), tot = at.reduce((a, [, k]) => a + k, 0);
      return { html: res([[`M(${show(f, false)})`, N(M, 'g/mol', 6), 1], m && ['Amount', N(m / M, 'mol'), 1], m && ['Formula units', N(m / M * C.NA)], s && ['Name', s.name]]) + tbl(['Element', 'Atoms', 'Mass %', ...(m ? ['Mass'] : [])], at.map(([e, k]) => [`${e} (${C.EL[e].name})`, k, N(k * C.EL[e].M / M * 100, '%'), ...(m ? [N(k * C.EL[e].M / M * m, 'g')] : [])])), vals: { M, n: m / M, tot } };
    } });

  L.push({ key: 'balance', mod: 'mod-stoich', title: 'Balance a reaction', sub: 'Any reaction, also redox in acid or base. Leave out H⁺, OH⁻ and H₂O and choose the solution.', wide: true,
    f: [{ id: 'eq', label: 'Reaction', ph: 'Cr2O7^2- + Sn2+ -> Cr3+ + Sn4+', big: true }, { id: 'mode', label: 'Solution', type: 'sel', opts: MODE }, { id: 'half', label: 'Half-reaction', type: 'sel', opts: [['', 'No, a full reaction'], ['1', 'Yes, add electrons']] }],
    ex: [['Dichromate and tin(II), acid', { eq: 'Cr2O7^2- + Sn2+ -> Cr3+ + Sn4+', mode: 'acid' }], ['Vanadium and chlorate, base', { eq: 'V + ClO3- -> HV2O7^3- + Cl-', mode: 'base' }], ['Combustion', { eq: 'C3H8 + O2 -> CO2 + H2O' }], ['Zn → ZnO, half, base', { eq: 'Zn -> ZnO', mode: 'base', half: '1' }]],
    calc(v) {
      if (!has(v.eq)) return null;
      const r = bal(v.eq, v.mode, !!v.half), sum = [...r.left, ...r.right].reduce((a, x) => a + x.n, 0), e = r.electrons;
      let h = rt(C.eqHtml(r)) + res([['Numbers', [...r.left, ...r.right].map(x => x.n).join(', ')], ['Sum of the numbers', sum], e && e.redox && ['Electrons moved', e.n, 1], e?.half && ['Electrons', `${e.n} (${e.side})`, 1]]) + notes(r);
      if (e?.changes?.length) {
        const up = e.changes.filter(c => c.to > c.from), dn = e.changes.filter(c => c.to < c.from), t = c => `${c.e} ${C.oxText(c.from)} → ${C.oxText(c.to)} (${show(c.inn)} → ${show(c.out)})`;
        h += p(`<b>Oxidised</b> (loses electrons): ${up.map(t).join('; ')}`) + p(`<b>Reduced</b> (gains electrons): ${dn.map(t).join('; ')}`) + p(`<b>Oxidising agent:</b> ${[...new Set(dn.map(c => show(c.inn)))].join(', ')}. <b>Reducing agent:</b> ${[...new Set(up.map(c => show(c.inn)))].join(', ')}.`);
      } else if (e && !e.half) h += p('No oxidation number changes: this is not a redox reaction.');
      return { html: h, vals: { sum, e: e?.n, text: [...r.left.map(x => x.n + x.f.key), '>', ...r.right.map(x => x.n + x.f.key)].join(' '), nums: [...r.left, ...r.right].map(x => x.n).join() } };
    } });

  const AU = [['g', 'g'], ['kg', 'kg'], ['mg', 'mg'], ['mol', 'mol'], ['mmol', 'mmol'], ['Lgas', 'L gas'], ['L', 'L solution'], ['mL', 'mL solution'], ['mLliq', 'mL liquid'], ['Lliq', 'L liquid']];
  L.push({ key: 'stoichiometry', mod: 'mod-stoich', title: 'Reaction amounts: limiting reactant, yield, gas volume', sub: 'Write the reaction, then the amounts you know. Blank reactants are in excess.', wide: true,
    f: [{ id: 'eq', label: 'Reaction (balanced for you)', ph: 'NH3 + CuO -> N2 + Cu + H2O', big: true }, { id: 'mode', label: 'Solution', type: 'sel', opts: MODE }, { id: 'yield', label: 'Percent yield (blank: 100)', ph: '100' }, { id: 'T', label: 'Temperature for gas volumes (°C)', ph: '25', def: '25' }, { id: 'P', label: 'Pressure for gas volumes (atm)', ph: '1', def: '1' },
      { id: 'tab', label: 'Amounts', type: 'tab', head: 'Substance', rows: v => rowsOf(v.eq, t => bal(t, v.mode)), cols: [{ k: 'x', label: 'Amount', ph: (r) => r[3] === 'l' ? 'in excess' : 'calculated' }, { k: 'u', label: 'Unit', opts: AU }, { k: 'more', label: 'M, g/mL, % pure, or T and P', ph: (r, v) => ({ L: 'M', mL: 'M', mLliq: 'g/mL', Lliq: 'g/mL', Lgas: '25 C 1.2 atm' }[v.tab?.[r[0]]?.u] || '% pure') }] }],
    ex: [['NH₃ + CuO: limiting', { eq: 'NH3 + CuO -> N2 + Cu + H2O', tab: { NH3: { x: '18.1', u: 'g' }, CuO: { x: '90.4', u: 'g' } } }], ['Fe₂O₃ + Al: % yield', { eq: 'Al + Fe2O3 -> Al2O3 + Fe', tab: { Al: { x: '54.0', u: 'g' }, Fe2O3: { x: '200.0', u: 'g' }, Fe: { x: '83.8', u: 'g' } } }], ['Wanted product: 209 L Cl₂', { eq: 'NaCl + H2O -> NaOH + Cl2 + H2', T: '25', P: '1', tab: { Cl2: { x: '209', u: 'Lgas' } } }]],
    calc(v) {
      if (!has(v.eq)) return null;
      const r = bal(v.eq, v.mode), T = (n(v.T) ?? 25) + 273.15, P = n(v.P) ?? 1, Y = (n(v.yield) ?? 100) / 100, warn = [];
      const read = x => {
        const key = x.f.key + (x.f.state ? `(${x.f.state})` : ''), t = v.tab?.[key]; if (!t || !has(t.x)) return undefined;
        const a = n(t.x), u = t.u || 'g', M = C.mass(x.f), more = t.more;
        if ({ g: 1, kg: 1, mg: 1 }[u]) return a * { g: 1, kg: 1e3, mg: 1e-3 }[u] / M * (has(more) ? num(String(more).replace('%', '')) / 100 : 1);
        if (u === 'mol') return a; if (u === 'mmol') return a / 1e3;
        if (u === 'Lgas') return (atm(more || '') ?? P) * a / (C.RATM * (kelvin(more || '') ?? T));
        const k = num(String(more ?? '').replace(/[^\d.,e-]*$/, '').replace(/\s*(g\/mL|mol\/L|M).*$/i, ''));
        if (!has(more) || Number.isNaN(k)) throw new Error(`${x.f.key}: write ${/liq/.test(u) ? 'the density in g/mL' : 'the concentration in M'} in the last column`);
        return /liq/.test(u) ? a * (u === 'Lliq' ? 1e3 : 1) * k / M : a * (u === 'mL' ? 1e-3 : 1) * k;
      };
      const li = r.left.map(x => ({ ...x, a: read(x) })), ri = r.right.map(x => ({ ...x, a: read(x) }));
      const gl = li.filter(x => x.a !== undefined), gr = ri.filter(x => x.a !== undefined);
      if (!gl.length && !gr.length) return { html: rt(C.eqHtml(r)) + p('Now write at least one amount in the table.') + notes(r) };
      let ext, lim = null, h = rt(C.eqHtml(r));
      if (gl.length) { lim = gl.reduce((a, b) => b.a / b.n < a.a / a.n ? b : a); ext = lim.a / lim.n; } else { ext = Math.max(...gr.map(x => x.a / x.n)) / Y; }
      const vals = { ext };
      const line = (x, out) => {
        const used = x.n * ext * (out ? Y : 1), M = C.mass(x.f), k = x.f.key; vals[k] = used; vals[`m:${k}`] = used * M; vals[`V:${k}`] = used * C.RATM * T / P;
        if (!out && x.a !== undefined) vals[`left:${k}`] = (x.a - used) * M;
        if (out && gl.length && x.a !== undefined) vals[`yield:${k}`] = x.a / (x.n * ext) * 100;
        return [show(x.f) + (x === lim && gl.length > 1 ? ' <b>limiting</b>' : ''), out ? 'formed' : 'used', N(used, 'mol'), `<b>${N(used * M, 'g')}</b>`, N(used * C.RATM * T / P, 'L'), !out && x.a !== undefined ? (x.a - used > 1e-9 * x.a ? `${N(x.a - used, 'mol')} = ${N((x.a - used) * M, 'g')} left` : 'all used') : out && vals[`yield:${k}`] !== undefined ? `<b>${N(vals[`yield:${k}`], '% yield')}</b>` : ''];
      };
      h += tbl(['', '', 'Amount', 'Mass', `Volume if gas (${fmt(T - 273.15)} °C, ${fmt(P)} atm)`, ''], [...li.map(x => line(x)), ...ri.map(x => line(x, true))]);
      const o2 = li.find(x => x.f.key === 'O2'); if (o2) { vals.air = vals['V:O2'] / .21; h += p(`Air needed (21 % O₂): <b>${N(vals.air, 'L')}</b>`); }
      if (lim && gl.length > 1) { vals.lim = lim.f.key; h += p(`Limiting reactant: amount divided by its number in the reaction is smallest for ${show(lim.f)} (${gl.map(x => `${show(x.f)} ${N(x.a / x.n)}`).join(', ')}).`); }
      if (!gl.length) h += p(`The amounts of the reactants are what is needed${Y !== 1 ? ` at ${fmt(Y * 100)} % yield` : ''}.`);
      if (gr.some(x => vals[`yield:${x.f.key}`] > 101)) warn.push('A yield over 100 % is not possible: check the numbers.');
      return { html: h + warn.map(p).join('') + notes(r), kind: warn.length ? 'warn' : 'ok', vals };
    } });

  L.push({ key: 'combustion', mod: 'mod-stoich', title: 'Combustion analysis: find the formula', sub: 'From the mass of CO₂ and H₂O when a compound of C, H and maybe O is burned.',
    f: [{ id: 'm', label: 'Mass of the sample (g)', ph: '1.822' }, { id: 'co2', label: 'Mass of CO₂ (g)', ph: '4.225' }, { id: 'h2o', label: 'Mass of H₂O (g)', ph: '0.865' }, { id: 'M', label: 'Molar mass (g/mol, optional)', ph: '152' }], ex: [['1.822 g sample', { m: '1.822', co2: '4.225', h2o: '0.865', M: '152' }]],
    calc(v) {
      const m = n(v.m), a = n(v.co2), b = n(v.h2o), M = n(v.M); if (a === undefined || b === undefined) return null;
      const c = a / C.mass('CO2'), h = 2 * b / C.mass('H2O'), mo = m === undefined ? 0 : m - c * C.EL.C.M - h * C.EL.H.M, o = mo / C.EL.O.M;
      if (m !== undefined && mo < -.02 * m) throw new Error('C and H together weigh more than the sample: check the numbers');
      const withO = m !== undefined && mo > .01 * m, r = ratio(withO ? [c, h, o] : [c, h]);
      const base = res([['n(C)', N(c, 'mol')], ['n(H)', N(h, 'mol')], withO && ['n(O)', N(o, 'mol')]]) + (m === undefined ? p('Give the mass of the sample to find oxygen.') : '');
      if (!r) return { html: base + p('No small whole-number ratio fits.'), kind: 'warn' };
      const emp = hill({ C: r[0], H: r[1], ...(withO ? { O: r[2] } : {}) }), mol = molecular(emp, M);
      return { html: res([['Empirical formula', show(emp), 1], mol && ['Molecular formula', show(mol.f), 1]]) + base, vals: { emp, mol: mol?.f } };
    } });

  L.push({ key: 'empirical', mod: 'mod-stoich', title: 'Empirical and molecular formula from percent or mass', sub: 'Write each element with its mass percent, mass or amount.',
    f: [{ id: 'list', label: 'Elements', ph: 'C 40.0, H 6.7, O 53.3' }, { id: 'u', label: 'The numbers are', type: 'sel', opts: [['m', 'Percent or grams'], ['n', 'Moles']] }, { id: 'M', label: 'Molar mass (g/mol, optional)', ph: '180' }], ex: [['40.0 % C, 6.7 % H, 53.3 % O', { list: 'C 40.0, H 6.7, O 53.3', M: '180' }]],
    calc(v) {
      const t = [...String(v.list || '').matchAll(/([A-Z][a-z]?)\s*[:=]?\s*([\d.,]*\d)/g)].map(m => [m[1], num(m[2])]); if (t.length < 2) return null;
      for (const [e] of t) if (!C.EL[e]) throw new Error(`There is no element "${e}"`);
      const ns = t.map(([e, x]) => v.u === 'n' ? x : x / C.EL[e].M), r = ratio(ns), M = n(v.M), min = Math.min(...ns);
      const tab = tbl(['Element', 'Amount', 'Divided by the smallest'], t.map(([e], i) => [e, N(ns[i], 'mol'), N(ns[i] / min)]));
      if (!r) return { html: tab + p('No small whole-number ratio fits.'), kind: 'warn' };
      const emp = hill(Object.fromEntries(t.map(([e], i) => [e, r[i]]))), mol = molecular(emp, M);
      return { html: res([['Empirical formula', show(emp), 1], ['Its molar mass', N(C.mass(emp), 'g/mol')], mol && ['Molecular formula', show(mol.f), 1]]) + tab, vals: { emp, mol: mol?.f } };
    } });

  L.push({ key: 'oxidation-numbers', mod: 'mod-stoich', title: 'Oxidation numbers', sub: 'For one or more formulas, or both sides of a reaction.',
    f: [{ id: 'list', label: 'Formulas or a reaction', ph: 'Cr2O7^2-, NH4NO3, Fe3O4', big: true }], ex: [['Cr₂O₇²⁻, NH₄NO₃, Fe₃O₄', { list: 'Cr2O7^2-, NH4NO3, Fe3O4' }]],
    calc(v) {
      if (!has(v.list)) return null;
      const eq = /->|→|=|⇌/.test(v.list), fs = eq ? (r => [...r.left, ...r.right].map(x => x.f))(C.equation(v.list)) : items(v.list).map(C.formula);
      const o = fs.map(f => [f, C.oxidation(f)]);
      return { html: tbl(['', 'Oxidation numbers'], o.map(([f, l]) => [show(f), l.map(x => `${x.e} <b>${C.oxText(x.ox)}</b>`).join(', ')])) + p('Rules: elements 0, group 1 +1, group 2 +2, F −1, H +1 (−1 in metal hydrides), O −2 (−1 in peroxides). The sum is the charge. A fraction is an average.'), vals: Object.fromEntries(o.flatMap(([f, l]) => l.map(x => [`${f.key}:${x.e}`, x.ox]))) };
    } });

  const ION = s => { const f = C.formula(s); return f; };
  L.push({ key: 'salt-formula', mod: 'mod-stoich', title: 'Salts: formula, ions and name', sub: 'Write two ions to get the salt, or a salt to get its ions.',
    f: [{ id: 'x', label: 'Two ions, or a formula', ph: 'Fe3+, SO4 2-' }], ex: [['Fe³⁺ and SO₄²⁻', { x: 'Fe3+, SO4 2-' }], ['Na₃PO₄', { x: 'Na3PO4' }]],
    calc(v) {
      const l = items(v.x); if (!l.length) return null;
      let t = l[0];
      if (l.length > 1) { const [a, b] = l.map(ION), cat = a.charge > 0 ? a : b, an = a.charge > 0 ? b : a; if (!(cat.charge > 0 && an.charge < 0)) throw new Error('Write one positive and one negative ion, with their charges'); t = C.join(cat.text, cat.charge, an.text, -an.charge).text; }
      const s = C.salt(t); if (!s) { if (l.length > 1) return { html: res([['Formula', show(t), 1]]), vals: { f: t } }; throw new Error(`${t} is not a salt of a metal or ammonium that this knows`); }
      return { html: res([['Formula', show(t), 1], ['Name', s.name, 1], ['Ions', `${s.a} ${show(s.catKey)} + ${s.b} ${show(s.anKey)}`], ['Ions per formula unit (i)', s.a + s.b], ['Molar mass', N(C.mass(t), 'g/mol', 5)]]), vals: { f: t, i: s.a + s.b } };
    } });

  const SOL = { soluble: 'dissolves', insoluble: 'does not dissolve', 'slightly soluble': 'dissolves a little' };
  L.push({ key: 'solubility-rules', mod: 'mod-stoich', title: 'Solubility rules and precipitates', sub: 'Which salts dissolve, and what precipitates when two solutions are mixed.',
    f: [{ id: 'list', label: 'Salts, or ions', ph: 'AgNO3, Li3PO4, PbCl2' }, { id: 'ion', label: 'Combine the ions above with this ion (optional)', ph: 'Cl-' }, { id: 'mix', label: 'Mix two dissolved salts (optional)', ph: 'Pb(NO3)2 + KI' }], ex: [['Salts', { list: 'AgNO3, Li3PO4, NaNO3, CaF2, FeCl2' }], ['Which ions precipitate with Cl⁻?', { list: 'Hg2^2+, Pb2+, Fe3+, Ba2+', ion: 'Cl-' }], ['Mix Pb(NO₃)₂ and KI', { mix: 'Pb(NO3)2 + KI' }]],
    calc(v) {
      let h = ''; const vals = {};
      const l = items(v.list), row = t => { const s = C.salt(t); if (!s) throw new Error(`${t} is not a salt that this knows`); const [r, why] = C.solubility(s.cat, s.an, s.q), k = C.kspOf(t); vals[t] = r; return [show(t), `<b>${SOL[r]}</b>`, why, k ? N(k) : '']; };
      if (l.length) {
        let ts = l;
        if (has(v.ion)) { const x = ION(v.ion); ts = l.map(ION).map(y => { const cat = y.charge > 0 ? y : x, an = y.charge > 0 ? x : y; if (!(cat.charge > 0 && an.charge < 0)) throw new Error('Write the ions with charges, positive ones with a negative ion'); return C.join(cat.text, cat.charge, an.text, -an.charge).text; }); }
        h += tbl(['Salt', 'In water', 'Rule', '<i>K</i><sub>sp</sub>'], ts.map(row));
      }
      if (has(v.mix)) {
        const sp = C.side(v.mix); if (sp.length !== 2) throw new Error('Write two salts with + between them');
        const s = sp.map(x => C.salt(x.f.text)); if (s.some(x => !x)) throw new Error('Both must be salts, for example Pb(NO3)2 + KI');
        const pr = [C.join(s[0].cat, s[0].q, s[1].an, s[1].p), C.join(s[1].cat, s[1].q, s[0].an, s[0].p)], ks = [[s[0], s[1]], [s[1], s[0]]];
        h += p('<b>After mixing:</b>') + tbl(['Possible product', 'In water', 'Rule', '<i>K</i><sub>sp</sub>'], pr.map(x => row(x.text)));
        const ppt = pr.map((x, i) => [x, ks[i]]).filter(([x]) => vals[x.text] !== 'soluble'); vals.ppt = ppt.map(([x]) => x.text).join();
        h += ppt.length ? ppt.map(([x, [c, a]]) => rt(`${C.coef(x.a)}${show(c.catKey)} + ${C.coef(x.b)}${show(a.anKey)} → ${show(x.text)}<small>(s)</small>`)).join('') : p('Nothing precipitates.');
      }
      return h ? { html: h, vals } : null;
    } });

  // ================= Bonding =================
  const NETWORK = new Set(['SiO2', 'SiC', 'BN', 'C', 'Si', 'Ge', 'AlN', 'B']);
  const compoundType = f => {
    const e = Object.keys(f.atoms);
    if (NETWORK.has(f.text)) return 'covalent network solid';
    if (e.length === 1) return C.METALS.has(e[0]) ? 'metal' : C.groupNo(e[0]) === 18 ? 'molecular (atoms held by dispersion forces)' : 'molecular';
    if (C.salt(f.key) || e.includes('N') && /NH4/.test(f.text) || e.some(x => C.METALS.has(x))) return 'ionic';
    return 'molecular';
  };
  L.push({ key: 'ionic-character', mod: 'mod-bonding', title: 'Bond polarity and ionic character', sub: 'Sorts compounds of two elements by the difference in electronegativity, and gives the type of solid.',
    f: [{ id: 'list', label: 'Compounds', ph: 'F2, HCl, LiI, CsI, RbBr' }], ex: [['F₂, HCl, LiI, CsI, RbBr', { list: 'RbBr, F2, HCl, LiI, CsI' }], ['CuCl, SiO₂, Ar', { list: 'CuCl, SiO2, Ar' }]],
    calc(v) {
      const l = items(v.list); if (!l.length) return null;
      const r = l.map(s => { const f = C.formula(s), e = Object.keys(f.atoms); const d = e.length === 1 ? 0 : e.length === 2 && e.every(x => C.EL[x].en != null) ? Math.abs(C.EL[e[0]].en - C.EL[e[1]].en) : null; return { f, e, d, t: compoundType(f) }; });
      const s = r.every(x => x.d !== null) ? r.sort((a, b) => a.d - b.d) : r;
      return { html: (s.length > 1 && s.every(x => x.d !== null) ? rt(s.map(x => show(x.f)).join(' &lt; ')) : '') + tbl(['', 'Electronegativities', 'Difference', 'Bond', 'Type of solid'], s.map(x => [show(x.f), x.e.map(e => `${e} ${C.EL[e].en ?? 'no value'}`).join(', '), x.d === null ? '' : fmt(x.d, 2), x.d === null ? '' : x.d < .4 ? 'nonpolar covalent' : x.d < 1.7 ? 'polar covalent' : 'mostly ionic', x.t])) + p('A larger difference gives more ionic character. The limits 0.4 and 1.7 are rules of thumb.'), vals: { order: s.map(x => x.f.text).join('<'), ...Object.fromEntries(s.map(x => [x.f.text, x.t])) } };
    } });

  L.push({ key: 'vsepr', mod: 'mod-bonding', title: 'Shape, angles, hybridisation and polarity', sub: 'For molecules and ions with one central atom, or give the bonded atoms and lone pairs yourself.', wide: true,
    f: [{ id: 'list', label: 'Molecules or ions', ph: 'NH3, XeF2, SO4^2-', big: true }, { id: 'x', label: 'Or: atoms bonded to the central atom', ph: '3' }, { id: 'e', label: 'and its lone pairs', ph: '1' }], ex: [['PCl₃, PCl₅, CF₂Br₂, CO₂, HCN', { list: 'PCl3, PCl5, CF2Br2, CO2, HCN' }], ['NO₃⁻ and NO₂⁻', { list: 'NO3-, NO2-' }], ['3 atoms, 1 lone pair', { x: '3', e: '1' }]],
    calc(v) {
      let h = ''; const vals = {};
      const l = items(v.list);
      if (l.length) {
        const rows = l.map(s => { let r; try { r = C.vsepr(s); } catch (e) { return [esc(s), `<td-err>${esc(e.message)}`]; }
          const k = r.f.text; vals[k] = r.shape; vals[`polar:${k}`] = r.polar === null ? 'ion' : r.polar ? 'yes' : 'no'; vals[`lone:${k}`] = r.lone;
          return [show(r.f), `${r.V}`, `${r.nX} atom${r.nX > 1 ? 's' : ''}, ${r.radical ? 'one single electron' : `${r.lone} lone pair${r.lone === 1 ? '' : 's'}`}`, r.egeo, `<b>${r.shape}</b>`, r.nX === 1 ? '' : r.angle, r.hyb, r.polar === null ? 'ion' : r.polar ? '<b>yes</b>' : 'no', r.octet + (r.order ? `; average bond order ${fmt(r.order, 3)}, equal bonds` : '') + (r.fcSingle > 0 && r.p > 2 && !r.order ? `; formal charge ${C.oxText(r.fcSingle)} on ${r.A} with only single bonds, 0 with ${r.fcSingle} double bond${r.fcSingle > 1 ? 's' : ''}` : '')]; });
        const ok = rows.filter(r => r.length > 2), bad = rows.filter(r => r.length === 2);
        if (ok.length) h += tbl(['', 'Valence electrons', 'Central atom has', 'Electron geometry', 'Shape', 'Angles', 'Hybrid', 'Polar', 'Octet'], ok);
        h += bad.map(r => p(`${r[0]}: ${r[1].replace('<td-err>', '')}`)).join('');
      }
      if (has(v.x)) { const r = C.shape(n(v.x), n(v.e) ?? 0); vals.shape = r.shape; h += res([['Shape', r.shape, 1], ['Bond angles', r.angle], ['Electron geometry', r.egeo], ['Hybridisation', r.hyb], ['Polar?', r.sym ? 'only if the outer atoms differ' : 'yes, if the bonds are polar']]); }
      return h ? { html: h + p('Lone pairs = (valence electrons − 8 for each outer atom, 2 for each H) / 2. A double or triple bond counts as one direction. The sp³d labels follow the simple rule.'), vals } : null;
    } });

  // ================= Solutions =================
  const STRONG = { HCl: 2, HBr: 2, HI: 2, HNO3: 2, HClO4: 2, HClO3: 2, H2SO4: 3 };
  const vantHoff = t => STRONG[t] || (s => s && !['O', 'O2', 'N', 'P', 'H'].includes(s.an) ? s.a + s.b : 1)(C.salt(t));
  L.push({ key: 'colligative-rank', mod: 'mod-states', title: 'Which solution freezes lowest or boils highest?', sub: 'Compares i·m. One solution per line: molality (or molarity) and formula.',
    f: [{ id: 'list', label: 'Solutions', type: 'area', ph: '0.12 FeCl3\n0.15 NaCl\n0.30 C6H12O6' }], ex: [['Three solutions', { list: '0.12 FeCl3\n0.15 NaCl\n0.30 C6H12O6' }]],
    calc(v) {
      const r = String(v.list || '').split(/\n|;/).map(x => /^\s*([\d.,]+)\s*(?:m|M|mol\/kg|mol\/L)?\s+(\S.*)$/.exec(x)).filter(Boolean).map(m => { const f = C.formula(m[2]), i = vantHoff(f.text); return { f, m: num(m[1]), i, x: i * num(m[1]) }; }); if (!r.length) return null;
      r.sort((a, b) => b.x - a.x);
      return { html: res([['Lowest freezing point, highest boiling point and osmotic pressure', show(r[0].f), 1]]) + tbl(['', 'm', 'i', 'i·m', 'Freezing point in water'], r.map(x => [show(x.f), fmt(x.m), x.i, `<b>${fmt(x.x)}</b>`, N(-1.86 * x.x, '°C', 3)])) + p('i is the number of ions for salts and strong acids, and 1 for molecules and weak acids (which split up only a little).'), vals: { first: r[0].f.text, i: r[0].i } };
    } });

  // ================= Energy =================
  L.push({ key: 'hess', mod: 'mod-thermo', title: 'Hess: combine reactions', sub: 'Finds how to add, turn and multiply known reactions to get the one you want, for ΔH or for K.', wide: true,
    f: [{ id: 'steps', label: 'Known reactions, one per line: reaction ; ΔH', type: 'area', ph: 'Si + O2 -> SiO2 ; -910.9\nSi + C -> SiC ; -65.3', big: true }, { id: 'target', label: 'The reaction you want', ph: 'SiO2 + 3 C -> SiC + 2 CO', big: true }, { id: 'kind', label: 'The numbers are', type: 'sel', opts: [['H', 'ΔH, ΔG or ΔS (add)'], ['K', 'Equilibrium constants (multiply)']] }, { id: 'amt', label: 'Heat for an amount (optional)', ph: '120 g SiO2' }],
    ex: [['SiO₂ + 3 C', { steps: 'Si + O2 -> SiO2 ; -910.9\nSi + C -> SiC ; -65.3\nC + 1/2 O2 -> CO ; -110.5', target: 'SiO2 + 3 C -> SiC + 2 CO', amt: '120 g SiO2' }]],
    calc(v) {
      if (!has(v.steps) || !has(v.target)) return null; const K = v.kind === 'K';
      const st = String(v.steps).split('\n').filter(x => x.trim()).map(x => { const m = /^(.*?)\s*(?:;|\||\t)\s*(?:ΔH|ΔG|K|dH)?\s*=?\s*(.+?)\s*(?:kJ.*)?$/.exec(x); if (!m) throw new Error(`Write a semicolon and the number after the reaction: ${x}`); const r = C.equation(m[1]); if (!C.isBalanced(r)) throw new Error(`Not balanced: ${m[1]}`); return { r, x: n(m[2]) }; });
      const T = C.equation(v.target); if (!C.isBalanced(T)) throw new Error('The reaction you want is not balanced as typed');
      const s = C.hess(st.map(x => x.r), T); if (!s) return { html: p('These reactions can\'t be combined to the one you want. Check that every substance appears in the steps.'), kind: 'warn' };
      const X = K ? st.reduce((a, x, i) => a * x.x ** s.k[i], 1) : st.reduce((a, x, i) => a + x.x * s.k[i], 0), vals = { X };
      let h = rt(C.eqHtml(T)) + res([[K ? 'K' : 'Total', N(X, K ? '' : 'kJ (the unit you typed)', 5), 1]]) + tbl(['Multiply by', 'Reaction', K ? 'K' : 'Value', K ? 'Contributes' : 'Adds'], st.map((x, i) => [`<b>${fmt(s.k[i])}</b>${s.k[i] < 0 ? ' (turned around)' : ''}`, C.eqHtml(x.r), N(x.x), N(K ? x.x ** s.k[i] : x.x * s.k[i], '', 5)]));
      if (has(v.amt) && !K) { const a = amountOf(v.amt), t = [...T.left, ...T.right].find(y => y.f.key === a.f.key); if (!t) throw new Error(`${a.f.key} is not in the reaction`); vals.q = a.n / t.n * X; h += p(`For ${esc(v.amt)} (${N(a.n, 'mol')}): <b>${N(Math.abs(vals.q), 'kJ')} ${vals.q > 0 ? 'absorbed' : 'released'}</b>`); }
      return { html: h + (s.note ? p(s.note) : ''), kind: s.note ? 'warn' : 'ok', vals };
    } });

  const thRows = v => rowsOf(v.eq, asTyped);
  const thVal = (x, k) => { const t = C.thermo(x.f)[0]; return t ? t[k] : null; };
  L.push({ key: 'reaction-thermo', mod: 'mod-thermo', title: 'ΔH°, ΔS°, ΔG° and K of a reaction', sub: 'Uses the book\'s table at 25 °C. Type over a value when the question gives another one.', wide: true,
    f: [{ id: 'eq', label: 'Reaction (with states if you can)', ph: '2 NO(g) + Cl2(g) -> 2 NOCl(g)', big: true }, { id: 'T', label: 'Temperature (°C)', ph: '25', def: '25' }, { id: 'amt', label: 'Heat for an amount (optional)', ph: '10 g CH4' }, { id: 'dHr', label: 'ΔH° of the reaction, to find one missing ΔH°f (kJ)', ph: '-890' },
      { id: 'tab', label: 'Values', type: 'tab', head: 'Substance', rows: thRows, cols: [{ k: 'H', label: 'ΔH°f (kJ/mol)', ph: r => fmt(thVal(r[2], 'dH') ?? NaN) }, { k: 'S', label: 'S° (J/(mol·K))', ph: r => fmt(thVal(r[2], 'S') ?? NaN) }, { k: 'G', label: 'ΔG°f (kJ/mol)', ph: r => fmt(thVal(r[2], 'dG') ?? NaN) }] }],
    ex: [['Burning methane, 10 g', { eq: 'CH4(g) + 2 O2(g) -> CO2(g) + 2 H2O(g)', amt: '10 g CH4' }], ['2 NOCl → 2 NO + Cl₂', { eq: '2 NOCl(g) -> 2 NO(g) + Cl2(g)', tab: { 'NOCl(g)': { H: '51.7', S: '261.7' }, 'NO(g)': { H: '90.3', S: '210.8' }, 'Cl2(g)': { H: '0', S: '223.1' } } }]],
    calc(v) {
      if (!has(v.eq)) return null; const r = asTyped(v.eq), T = (n(v.T) ?? 25) + 273.15, nt = [...(r.notes || [])];
      const sp = [...r.left.map(x => ({ ...x, s: -1 })), ...r.right.map(x => ({ ...x, s: 1 }))];
      for (const x of sp) {
        const t = v.tab?.[x.f.key + (x.f.state ? `(${x.f.state})` : '')] || {}, e = C.thermo(x.f)[0];
        x.H = n(t.H) ?? e?.dH ?? null; x.S = n(t.S) ?? e?.S ?? null; x.G = n(t.G) ?? e?.dG ?? null;
        if (e && !(has(t.H) && has(t.S)) && e.state !== x.f.state) nt.push(`${show(x.f)}: the values for ${show(`${e.key}(${e.state})`)} are used. Write the state to choose another one.`);
      }
      const sum = k => sp.every(x => x[k] !== null) ? sp.reduce((a, x) => a + x.s * x.n * x[k], 0) : null, vals = {};
      let dH = sum('H'), extra = '';
      const miss = sp.filter(x => x.H === null), given = n(v.dHr);
      if (given !== undefined) { if (miss.length === 1) { const o = sp.filter(x => x !== miss[0]).reduce((a, x) => a + x.s * x.n * x.H, 0), y = (given - o) / (miss[0].s * miss[0].n); vals.Hf = y; dH = given; extra = p(`ΔH°f(${show(miss[0].f)}) = <b>${N(y, 'kJ/mol')}</b>`); } else nt.push('To find a missing ΔH°f, exactly one must be unknown.'); }
      const dS = sum('S'), dGt = sum('G'), dG = dH !== null && dS !== null ? dH - T * dS / 1000 : null, g = dG ?? (Math.abs(T - 298.15) < .5 ? dGt : null);
      Object.assign(vals, { dH, dS, dG: g, dGt });
      const lnK = g === null ? null : -g * 1000 / (C.R * T), cross = dH !== null && dS ? dH * 1000 / dS : null;
      vals.lgK = lnK === null ? null : lnK / Math.LN10;
      const Kt = lnK === null ? '' : Math.abs(vals.lgK) > 300 ? `10<sup>${fmt(vals.lgK)}</sup>` : N(Math.exp(lnK));
      let h = rt(C.eqHtml(r)) + res([dH !== null && ['ΔH°', N(dH, 'kJ', 5), 1], dS !== null && ['ΔS°', N(dS, 'J/K'), 1], g !== null && [`ΔG° at ${fmt(T - 273.15)} °C`, N(g, 'kJ'), 1], lnK !== null && ['K', Kt], dGt !== null && dG !== null && ['ΔG° from ΔG°f (25 °C)', N(dGt, 'kJ')]]) + extra;
      if (dH !== null) h += p(dH < 0 ? 'Exothermic: heat is released.' : 'Endothermic: heat is absorbed.');
      if (cross > 0 && Math.sign(dH) === Math.sign(dS)) { vals.Tx = cross; h += p(`Spontaneous ${dH > 0 ? 'above' : 'below'} T = ΔH/ΔS = <b>${N(cross, 'K')}</b> = ${N(cross - 273.15, '°C')}.`); } else if (cross !== null) h += p(dH < 0 ? 'Spontaneous at every temperature.' : 'Not spontaneous at any temperature.');
      if (has(v.amt) && dH !== null) { const a = amountOf(v.amt), t = sp.find(y => y.f.key === a.f.key); if (!t) throw new Error(`${a.f.key} is not in the reaction`); vals.q = a.n / t.n * dH; h += p(`For ${esc(v.amt)} (${N(a.n, 'mol')}): <b>${N(Math.abs(vals.q), 'kJ')} ${vals.q > 0 ? 'absorbed' : 'released'}</b>`); }
      const none = sp.filter(x => x.H === null && x !== miss[0] || (x.H === null && given === undefined)); if (none.length) h += p(`Not in the table: ${none.map(x => show(x.f)).join(', ')}. Type the values from the question.`);
      return { html: h + nt.map(x => `<p class="hint">${x}</p>`).join(''), kind: none.length ? 'warn' : 'ok', vals };
    } });

  // ================= Kinetics =================
  L.push({ key: 'arrhenius-fit', mod: 'mod-kinetics', title: 'Activation energy from a table of k and T', sub: 'Straight line of ln k against 1/T: the slope is −Ea/R.',
    f: [{ id: 'T', label: 'Temperatures', type: 'area', ph: '27 37 47 57' }, { id: 'u', label: 'Unit of T', type: 'sel', opts: [['C', '°C'], ['K', 'K']] }, { id: 'k', label: 'Rate constants k', type: 'area', ph: '0.0120 0.0315 0.0780 0.1840' }], ex: [['Four temperatures', { T: '27 37 47 57', u: 'C', k: '0.0120 0.0315 0.0780 0.1840' }]],
    calc(v) {
      const T = C.list(v.T).map(t => t + (v.u === 'K' ? 0 : 273.15)), k = C.list(v.k); if (T.length < 2 || k.length < 2) return null; if (T.length !== k.length) throw new Error(`${T.length} temperatures but ${k.length} values of k`);
      const f = C.fit(T.map(t => 1 / t), k.map(Math.log)), Ea = -f.a * C.R / 1000;
      return { html: res([['Ea', N(Ea, 'kJ/mol'), 1], ['A', N(Math.exp(f.b), '(unit of k)')], ['R²', fmt(f.r2, 5)], ['Slope', N(f.a, 'K')]]) + plot(T.map(t => 1 / t), k.map(Math.log), f, 'ln k against 1/T'), vals: { Ea, A: Math.exp(f.b) } };
    } });
  L.push({ key: 'order-fit', mod: 'mod-kinetics', title: 'Reaction order from a table of time and concentration', sub: 'Tests zero, first and second order: the straightest line wins.', wide: true,
    f: [{ id: 't', label: 'Times', type: 'area', ph: '0 150 300' }, { id: 'c', label: 'Concentrations [A]', type: 'area', ph: '0.0100 0.0056 0.0039' }], ex: [['Three points', { t: '0 150 300', c: '0.0100 0.0056 0.0039' }]],
    calc(v) {
      const t = C.list(v.t), c = C.list(v.c); if (t.length < 3 || c.length < 3) return t.length && c.length ? { html: p('Give at least three points.'), kind: 'warn' } : null; if (t.length !== c.length) throw new Error(`${t.length} times but ${c.length} concentrations`);
      const T = [['Zero', c, '[A] against t', f => [-f.a, f.b, f.b / (2 * -f.a)], 'M/s'], ['First', c.map(Math.log), 'ln [A] against t', f => [-f.a, Math.exp(f.b), Math.LN2 / -f.a], '1/s'], ['Second', c.map(x => 1 / x), '1/[A] against t', f => [f.a, 1 / f.b, 1 / (f.a * (1 / f.b))], '1/(M·s)']].map(([name, y, label, g, u], o) => { const f = C.fit(t, y), [k, A0, th] = g(f); return { name, y, label, f, k, A0, th, u, o }; });
      const best = T.reduce((a, b) => b.f.r2 > a.f.r2 ? b : a);
      return { html: res([['Order', `${best.name} order`, 1], ['k', N(best.k, best.u), 1], ['Start concentration', N(best.A0, 'M')], ['Half-life from the start', N(best.th, 's')]]) + tbl(['Order', 'Straight line', 'R²', 'k'], T.map(x => [x === best ? `<b>${x.name}</b>` : x.name, x.label, fmt(x.f.r2, 6), N(x.k, x.u)])) + `<div class="cc-plots">${T.map(x => plot(t, x.y, x.f, x.label)).join('')}</div>` + p('Units assume seconds and M: use the units of your table.'), vals: { order: best.o, k: best.k, A0: best.A0, th: best.th } };
    } });

  // ================= Equilibrium =================
  const eqRows = v => rowsOf(v.eq, asTyped).filter(r => !['s', 'l'].includes(r[2].f.state));
  L.push({ key: 'equilibrium', mod: 'mod-equilibrium', title: 'Equilibrium: K, Q and concentrations (ICE)', sub: 'Fill in what you know: start values, equilibrium values or K. The rest is calculated.', wide: true,
    f: [{ id: 'eq', label: 'Reaction; mark solids (s) and liquids (l) to leave them out', ph: 'CO + Cl2 -> COCl2', big: true }, { id: 'u', label: 'The values are', type: 'sel', opts: [['M', 'Concentrations (M), Kc'], ['atm', 'Pressures (atm or bar), Kp']] }, { id: 'K', label: 'K', ph: '4.00' }, { id: 'T', label: 'Temperature (°C, for ΔG and Kp/Kc)', ph: '25' },
      { id: 'tab', label: 'Values', type: 'tab', head: 'Substance', rows: eqRows, cols: [{ k: 'c0', label: 'Start', ph: () => '0' }, { k: 'c', label: 'At equilibrium', ph: () => '?' }] }],
    ex: [['CO + Cl₂, Kc = 4.00', { eq: 'CO + Cl2 -> COCl2', K: '4.00', tab: { CO: { c0: '0.60/3' }, Cl2: { c0: '0.60/3' } } }], ['K from equilibrium values', { eq: 'N2 + 3 H2 -> 2 NH3', tab: { N2: { c: '0.040' }, H2: { c: '0.100' }, NH3: { c: '0.003' } } }]],
    calc(v) {
      if (!has(v.eq)) return null; const r = asTyped(v.eq), K0 = n(v.K), T = n(v.T) === undefined ? undefined : n(v.T) + 273.15, u = v.u || 'M', vals = {};
      const sp = [...r.left.map(x => ({ ...x, nu: -x.n })), ...r.right.map(x => ({ ...x, nu: x.n }))].filter(x => !['s', 'l'].includes(x.f.state));
      if (!sp.length) throw new Error('There is nothing in the equilibrium expression: only solids and liquids');
      for (const x of sp) { const t = v.tab?.[x.f.key + (x.f.state ? `(${x.f.state})` : '')] || {}; x.c0 = n(t.c0); x.c = n(t.c); }
      const br = x => u === 'M' ? `[${show(x.f, false)}]` : `<i>p</i>(${show(x.f, false)})`, up = l => l.map(x => br(x) + (Math.abs(x.nu) !== 1 ? `<sup>${fmt(Math.abs(x.nu))}</sup>` : '')).join('·') || '1';
      let h = rt(C.eqHtml(r)) + p(`K<sub>${u === 'M' ? 'c' : 'p'}</sub> = ${up(sp.filter(x => x.nu > 0))} / ${up(sp.filter(x => x.nu < 0))}`), kind = 'ok';
      const prod = k => sp.reduce((a, x) => a * x[k] ** x.nu, 1), start = sp.some(x => x.c0 !== undefined), known = sp.filter(x => x.c !== undefined);
      let K = K0;
      const table = () => tbl(['', ...(start ? ['Start', 'Change'] : []), 'Equilibrium'], sp.map(x => [show(x.f), ...(start ? [N(x.c0 ?? 0), (x.c - (x.c0 ?? 0) > 0 ? '+' : '') + N(x.c - (x.c0 ?? 0))] : []), `<b>${N(x.c, u)}</b>`]));
      const done = () => sp.forEach(x => { vals[x.f.key] = x.c; });
      if (start && (known.length === 1 || (known.length && known.length < sp.length))) {
        const x = known[0], ext = (x.c - (x.c0 ?? 0)) / x.nu; for (const y of sp) y.c = (y.c0 ?? 0) + y.nu * ext;
        if (sp.some(y => y.c < -1e-12)) throw new Error('A concentration becomes negative: check the values'); K = prod('c'); vals.K = K; done(); h += res([['K', N(K), 1]]) + table();
      } else if (known.length === sp.length) { K = prod('c'); vals.K = K; done(); h += res([['K', N(K), 1]]); if (K0 !== undefined) { vals.Q = K; h += p(`With these values Q = ${N(K)} and K = ${N(K0)}: ${Math.abs(K / K0 - 1) < .02 ? 'at equilibrium' : K < K0 ? 'the reaction goes to the right' : 'the reaction goes to the left'}.`); K = K0; } }
      else if (!start && known.length === sp.length - 1 && K0 !== undefined) { const x = sp.find(y => y.c === undefined); x.c = (K0 / known.reduce((a, y) => a * y.c ** y.nu, 1)) ** (1 / x.nu); done(); h += res([[`${br(x)} at equilibrium`, N(x.c, u), 1]]); }
      else if (start && K0 !== undefined) {
        const S = sp.map(x => ({ nu: x.nu, c0: x.c0 ?? 0 })), zero = sp.some(x => !(x.c0 > 0)), Q = zero ? null : prod('c0'), e = C.extent(S, K0); if (!Number.isFinite(e)) throw new Error('No equilibrium can be found: there must be something to react on one side');
        sp.forEach((x, i) => { x.c = Math.max(0, S[i].c0 + x.nu * e); }); done(); vals.x = e; vals.Q = Q;
        h += table() + p(`x = ${N(e)}.` + (Q !== null ? ` At the start Q = ${N(Q)} ${Q < K0 ? '&lt; K: the reaction goes to the right' : '&gt; K: the reaction goes to the left'}.` : ''));
        if (Q !== null && T) { vals.dG = C.R * T * Math.log(Q / K0) / 1000; h += p(`At the start ΔG = RT ln(Q/K) = <b>${N(vals.dG, 'kJ/mol')}</b>.`); }
      } else { h += p('Give K and the start values, or the equilibrium values.'); kind = ''; }
      if (T && K > 0 && kind) { const dn = sp.reduce((a, x) => a + x.nu, 0), rt_ = (u === 'M' ? C.RATM * T : 1 / (C.RATM * T)) ** dn; vals.K2 = K * rt_; vals.dG0 = -C.R * T * Math.log(u === 'M' ? K * rt_ : K) / 1000; h += res([[u === 'M' ? 'Kp (atm)' : 'Kc (M)', N(vals.K2)], ['ΔG° = −RT ln K<sub>p</sub>', N(vals.dG0, 'kJ/mol')]]); if (dn) h += p(`Δn = ${fmt(dn)} for the gases: K<sub>p</sub> = K<sub>c</sub>(RT)<sup>Δn</sup>.`); }
      return { html: h + notes(r), kind, vals };
    } });

  L.push({ key: 'ksp', mod: 'mod-equilibrium', title: 'Solubility and Ksp', sub: 'Solubility from Ksp or the other way, also with a common ion or a fixed pH.',
    f: [{ id: 'f', label: 'Salt', ph: 'Ca3(PO4)2' }, { id: 'K', label: 'Ksp (blank: from the table, if it is there)', ph: v => { const k = has(v.f) && C.kspOf(String(v.f).trim()); return k ? fmt(k) : '1.3e-32'; } }, { id: 's', label: 'or its solubility', ph: '1.4' }, { id: 'u', label: 'Unit of the solubility', type: 'sel', opts: [['M', 'mol/L'], ['gL', 'g/L'], ['g100', 'g/100 mL']] }, { id: 'cat', label: 'Positive ion already there (M)', ph: '0' }, { id: 'an', label: 'Negative ion already there (M)', ph: '0' }, { id: 'pH', label: 'Fixed pH (hydroxides)', ph: '' }],
    ex: [['Ag₂SO₄, 1.4 g/100 mL', { f: 'Ag2SO4', s: '1.4', u: 'g100' }], ['Ca₃(PO₄)₂', { f: 'Ca3(PO4)2', K: '1.3e-32' }], ['PbCl₂ in 0.10 M Cl⁻', { f: 'PbCl2', an: '0.10' }]],
    calc(v) {
      if (!has(v.f)) return null; const t = String(v.f).trim(), s = C.salt(t); if (!s) throw new Error('Write a salt, for example Ag2SO4'); const M = C.mass(t), a = s.a, b = s.b, vals = {};
      const ex = `K<sub>sp</sub> = [${show(s.catKey)}]${a > 1 ? `<sup>${a}</sup>` : ''}·[${show(s.anKey)}]${b > 1 ? `<sup>${b}</sup>` : ''}`, given = n(v.s), c1 = n(v.cat) ?? 0;
      let c2 = n(v.an) ?? 0; const pH = n(v.pH); const fixed = pH !== undefined && s.an === 'OH'; if (fixed) c2 = 10 ** (pH - 14);
      if (pH !== undefined && !fixed) throw new Error('The pH only sets the ion of a hydroxide here');
      if (given !== undefined) { const x = given / { M: 1, gL: M, g100: M / 10 }[v.u || 'M'], K = (a * x + c1) ** a * (fixed ? c2 : b * x + c2) ** b; vals.K = K; vals.s = x; return { html: p(ex) + res([['K<sub>sp</sub>', N(K), 1], ['Solubility', N(x, 'M')], [show(s.catKey), N(a * x + c1, 'M')], [show(s.anKey), N(fixed ? c2 : b * x + c2, 'M')]]), vals }; }
      const tk = C.kspOf(t), K = n(v.K) ?? tk; if (K === undefined) return { html: p(`${show(t)} is not in the table: give Ksp or the solubility.`), kind: 'warn' };
      const u = C.bisect(u => a * Math.log(a * 10 ** u + c1) + b * Math.log(fixed ? c2 : b * 10 ** u + c2) - Math.log(K), -60, 4), x = 10 ** u;
      const already = !Number.isFinite(x) && (c1 ** a * c2 ** b > K); if (already) return { html: p('The ions already there are more than Ksp allows: it precipitates and nothing more dissolves.'), kind: 'warn' };
      vals.s = x; vals.gL = x * M; vals.K = K;
      return { html: p(ex + (n(v.K) === undefined ? ` = ${N(K)} from the table` : '')) + res([['Solubility', N(x, 'mol/L'), 1], ['in mass', N(x * M, 'g/L')], [show(s.catKey), N(a * x + c1, 'M')], [show(s.anKey), N(fixed ? c2 : b * x + c2, 'M')]]) + (s.an === 'OH' && !fixed ? p(`pH = ${fmt(14 + Math.log10(b * x + c2), 4)} (water\'s own OH⁻ is left out)`) : ''), vals };
    } });

  L.push({ key: 'precipitation', mod: 'mod-equilibrium', title: 'Does it precipitate, and how much?', sub: 'Mixes two solutions: compares Q with Ksp and gives the mass of the solid.', wide: true,
    f: [{ id: 's1', label: 'Salt in solution 1', ph: 'Pb(NO3)2' }, { id: 'V1', label: 'Volume 1 (mL)', ph: '100' }, { id: 'c1', label: 'Concentration 1 (M)', ph: '0.0200' }, { id: 's2', label: 'Salt in solution 2', ph: 'NaF' }, { id: 'V2', label: 'Volume 2 (mL)', ph: '100' }, { id: 'c2', label: 'Concentration 2 (M)', ph: '0.0400' }, { id: 'K', label: 'Ksp (blank: from the table)', ph: '3.30e-8' }],
    ex: [['Pb(NO₃)₂ and NaF', { s1: 'Pb(NO3)2', V1: '100', c1: '0.200*50/500', s2: 'NaF', V2: '100', c2: '0.0400', K: '3.30e-8' }]],
    calc(v) {
      if (![v.s1, v.s2, v.V1, v.V2, v.c1, v.c2].every(has)) return null; const s = [C.salt(v.s1), C.salt(v.s2)]; if (s.some(x => !x)) throw new Error('Both must be salts, for example Pb(NO3)2 and NaF');
      const V = [n(v.V1), n(v.V2)], c = [n(v.c1), n(v.c2)], Vt = V[0] + V[1];
      const cand = [[0, 1], [1, 0]].map(([i, j]) => { const f = C.join(s[i].cat, s[i].q, s[j].an, s[j].p); return { i, j, f, K: C.kspOf(f.text), sol: C.solubility(s[i].cat, s[j].an, s[i].q)[0] }; }).sort((x, y) => (x.sol === 'soluble') - (y.sol === 'soluble') || (x.K ?? 1) - (y.K ?? 1));
      const w = cand[0], K = n(v.K) ?? w.K; if (w.sol === 'soluble' && n(v.K) === undefined) return { html: p(`Nothing precipitates: ${cand.map(x => show(x.f.text)).join(' and ')} dissolve.`), vals: { ppt: 0 } };
      const A = c[w.i] * V[w.i] / Vt * s[w.i].a, B = c[w.j] * V[w.j] / Vt * s[w.j].b, { a, b, text } = w.f; if (K === undefined) return { html: p(`${show(text)} can precipitate. Give its Ksp.`), kind: 'warn' };
      const Q = A ** a * B ** b, vals = { Q, m: 0 }; let h = rt(`${C.coef(a)}${show(s[w.i].catKey)} + ${C.coef(b)}${show(s[w.j].anKey)} → ${show(text)}<small>(s)</small>`) + res([[`[${show(s[w.i].catKey)}] after mixing`, N(A, 'M')], [`[${show(s[w.j].anKey)}] after mixing`, N(B, 'M')], ['Q', N(Q), 1], ['K<sub>sp</sub>', N(K)]]);
      if (Q <= K) return { html: h + p('Q is not larger than Ksp: <b>no precipitate</b>.'), vals };
      const max = Math.min(A / a, B / b), x = C.bisect(x => a * Math.log(Math.max(A - a * x, 1e-300)) + b * Math.log(Math.max(B - b * x, 1e-300)) - Math.log(K), 0, max), M = C.mass(text); vals.m = x * Vt / 1000 * M; vals.mAll = max * Vt / 1000 * M;
      return { html: h + p('Q is larger than Ksp: <b>it precipitates</b>.') + res([[`Mass of ${show(text)}`, N(vals.m, 'g'), 1], ['If all of it precipitated', N(vals.mAll, 'g')], [`[${show(s[w.i].catKey)}] left`, N(A - a * x, 'M')], [`[${show(s[w.j].anKey)}] left`, N(B - b * x, 'M')]]), vals };
    } });

  // ================= Acids and bases =================
  const isAcid = k => k === 'sa' || k === 'wa', weak = k => k[0] === 'w';
  L.push({ key: 'titration', mod: 'mod-acids', title: 'Titration', sub: 'pH at any point, at the half-way point and at the equivalence point.', wide: true,
    f: [{ id: 'k', label: 'In the flask', type: 'sel', opts: [['wa', 'Weak acid (add strong base)'], ['sa', 'Strong acid (add strong base)'], ['wb', 'Weak base (add strong acid)'], ['sb', 'Strong base (add strong acid)']] }, { id: 'K', label: 'Its Ka or Kb, or pKa 4.74', ph: '6.2e-10' }, { id: 'c', label: 'Concentration in the flask (M)', ph: '0.050' }, { id: 'V', label: 'Volume in the flask (mL)', ph: '100' }, { id: 'ct', label: 'Concentration added (M)', ph: '0.100' }, { id: 'Vt', label: 'Volume added (mL, optional)', ph: '25' }],
    ex: [['HCN with NaOH', { k: 'wa', K: '6.2e-10', c: '0.050', V: '100', ct: '0.100' }]],
    calc(v) {
      const k = v.k || 'wa', c = n(v.c), V = n(v.V), ct = n(v.ct), Vt = n(v.Vt); if ([c, V, ct].includes(undefined)) return null;
      const pk = /p\s*K\s*[ab]?\s*=?\s*(.+)/i.exec(v.K || ''), Kx = pk ? 10 ** -num(pk[1]) : n(v.K); if (weak(k) && !(Kx > 0)) return { html: p('Give Ka or Kb of the weak one, or write pKa 4.74.'), kind: 'warn' };
      const acid = isAcid(k), at = x => { const T = V + x, cc = c * V / T, t = ct * x / T, S = acid ? t : -t; return C.pH(weak(k) ? S : S + (acid ? -cc : cc), weak(k) ? [{ c: cc, K: acid ? Kx : 1e-14 / Kx, q: acid ? 0 : 1 }] : []); };
      const Ve = c * V / ct, vals = { Ve, pH0: at(0), pHe: at(Ve), pHh: at(Ve / 2) }; if (Vt !== undefined) vals.pH = at(Vt);
      const X = Array.from({ length: 121 }, (_, i) => Ve * 2 * i / 120), W = 420, H = 200, px = x => 34 + x / (2 * Ve) * (W - 44), py = y => H - 22 - y / 14 * (H - 32);
      const svg = `<figure class="cc-plot big"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Titration curve">${[0, 7, 14].map(y => `<line x1="34" x2="${W - 10}" y1="${py(y)}" y2="${py(y)}" stroke="currentColor" opacity=".2"/><text x="28" y="${py(y) + 4}" text-anchor="end" font-size="11" fill="currentColor">${y}</text>`).join('')}<polyline fill="none" stroke="currentColor" stroke-width="2" points="${X.map(x => `${px(x).toFixed(1)},${py(at(x)).toFixed(1)}`).join(' ')}"/><circle cx="${px(Ve)}" cy="${py(vals.pHe)}" r="4" fill="currentColor"/><text x="${px(Ve) + 8}" y="${py(vals.pHe) + 4}" font-size="11" fill="currentColor">equivalence</text></svg><figcaption>pH against mL added (0 to ${fmt(2 * Ve)} mL)</figcaption></figure>`;
      return { html: res([['Volume at equivalence', N(Ve, 'mL'), 1], ['pH at equivalence', fmt(vals.pHe), 1], Vt !== undefined && [`pH after ${fmt(Vt)} mL`, fmt(vals.pH), 1], ['pH at the start', fmt(vals.pH0)], weak(k) && [`pH half-way (= pK${acid ? 'a' : 'a of the conjugate acid'})`, fmt(vals.pHh)]]) + svg + p({ wa: 'At equivalence only the conjugate base is left, so pH is above 7.', wb: 'At equivalence only the conjugate acid is left, so pH is below 7.', sa: 'Strong with strong: pH 7 at equivalence.', sb: 'Strong with strong: pH 7 at equivalence.' }[k]), vals };
    } });

  // ================= Redox =================
  // Half-reactions as plain text for the menus: Cr₂O₇²⁻ + 14H⁺ + 6e⁻ → 2Cr³⁺ + 7H₂O
  const up = t => t.replace(/([A-Za-z)\]])(\d+)/g, (m, a, n) => a + [...n].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join('')).replace(/\^(\d*)([+-])/g, (m, n, c) => [...n].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('') + (c === '+' ? '⁺' : '⁻')).replace('->', '→');
  const HALF = [['', 'Choose ...'], ...[...C.halves].sort((a, b) => a.text.localeCompare(b.text)).map(h => [h.text, `${up(h.text)}   (${h.E} V)`])];
  const addUp = (l, m) => { for (const [f, k] of l) { const x = m.get(f.key) || { f, n: 0 }; x.n += k; m.set(f.key, x); } return m; };
  L.push({ key: 'cell-builder', mod: 'mod-redox', title: 'Build a cell from two half-reactions', sub: 'The full reaction, E°, ΔG° and K from the book\'s table, and E at other concentrations.', wide: true,
    f: [{ id: 'a', label: 'Half-reaction 1', type: 'sel', opts: HALF, big: true }, { id: 'b', label: 'Half-reaction 2', type: 'sel', opts: HALF, big: true }, { id: 'E1', label: 'Its E° (V), if the question gives another', ph: v => String(C.halves.find(h => h.text === v.a)?.E ?? '') }, { id: 'E2', label: 'E° of 2 (V), if the question gives another', ph: v => String(C.halves.find(h => h.text === v.b)?.E ?? '') }, { id: 'dir', label: 'Direction', type: 'sel', opts: [['', 'The spontaneous one'], ['1', '1 is reduced, 2 is oxidised']] }, { id: 'conc', label: 'Concentrations (M) or pressures (atm), others are 1', ph: 'Ag+ = 2.00, Ni2+ = 0.300' }, { id: 'T', label: 'Temperature (°C)', ph: '25', def: '25' }],
    ex: [['Ag⁺ and Ni', { a: 'Ag^+ + e^- -> Ag', b: 'Ni^2+ + 2e^- -> Ni', conc: 'Ag+ = 2.00, Ni2+ = 0.300' }], ['Sn²⁺ and Mn', { a: 'Sn^2+ + 2e^- -> Sn', b: 'Mn^2+ + 2e^- -> Mn' }]],
    calc(v) {
      const a = C.halves.find(h => h.text === v.a), b = C.halves.find(h => h.text === v.b); if (!a || !b) return null; if (a === b) throw new Error('Choose two different half-reactions');
      const Ea = n(v.E1) ?? a.E, Eb = n(v.E2) ?? b.E, T = (n(v.T) ?? 25) + 273.15, swap = !v.dir && Eb > Ea, [red, ox, Er, Eo] = swap ? [b, a, Eb, Ea] : [a, b, Ea, Eb];
      const g = (x, y) => y ? g(y, x % y) : x, ne = red.n * ox.n / g(red.n, ox.n), kr = ne / red.n, ko = ne / ox.n;
      const L_ = addUp([...red.r.left.map(x => [x.f, x.n * kr]), ...ox.r.right.map(x => [x.f, x.n * ko])], new Map()), R_ = addUp([...red.r.right.map(x => [x.f, x.n * kr]), ...ox.r.left.map(x => [x.f, x.n * ko])], new Map());
      for (const [k, x] of L_) { const y = R_.get(k); if (y) { const m = Math.min(x.n, y.n); x.n -= m; y.n -= m; } }
      const r = { left: [...L_.values()].filter(x => x.n && x.f !== C.ELECTRON), right: [...R_.values()].filter(x => x.n && x.f !== C.ELECTRON) }, d = [...r.left, ...r.right].reduce((m, x) => g(m, x.n), 0); let nn = ne; if (d > 1 && ne % d === 0) { r.left.forEach(x => { x.n /= d; }); r.right.forEach(x => { x.n /= d; }); nn = ne / d; }
      const E0 = Er - Eo, dG = -nn * C.F * E0 / 1000, lgK = nn * C.F * E0 / (C.R * T * Math.LN10), vals = { E0, n: nn, dG, lgK }; let h = rt(C.eqHtml(r)) + res([['E°', N(E0, 'V'), 1], ['Electrons n', nn], ['ΔG°', N(dG, 'kJ'), 1], ['K', Math.abs(lgK) > 5 ? `${fmt(10 ** (lgK - Math.floor(lgK)), 3)}·10<sup>${fmt(Math.floor(lgK), 6)}</sup>` : N(10 ** lgK), 1]]);
      if (has(v.conc)) {
        const cs = [...v.conc.matchAll(/([A-Z[][^=:]*?)\s*[=:]\s*([\d.,]*\d(?:e[-+]?\d+)?)/g)].map(m => [C.formula(m[1]).key, num(m[2])]), sides = [...r.left.map(x => [x, -1]), ...r.right.map(x => [x, 1])];
        for (const [k] of cs) if (!sides.some(([x]) => x.f.key === k)) throw new Error(`${k} is not in the reaction`);
        const Q = sides.reduce((q, [x, s]) => q * (cs.find(([k]) => k === x.f.key)?.[1] ?? 1) ** (s * x.n), 1); vals.Q = Q; vals.E = E0 - C.R * T / (nn * C.F) * Math.log(Q); h += res([['Q', N(Q)], ['E = E° − (RT/nF) ln Q', N(vals.E, 'V'), 1]]);
      }
      return { html: h + p(`<b>Cathode (reduction):</b> ${C.eqHtml(red.r)}`) + p(`<b>Anode (oxidation):</b> ${C.eqHtml({ left: ox.r.right, right: ox.r.left })}`) + p(E0 > 0 ? 'E° is positive: spontaneous (at standard conditions).' : 'E° is negative: not spontaneous (at standard conditions).') + '<p class="hint">E° is never multiplied by the number of times a half-reaction is used.</p>', vals };
    } });

  L.push({ key: 'oxidizers', mod: 'mod-redox', title: 'What can oxidise or reduce it?', sub: 'Compares a substance with the table of standard potentials.', wide: true,
    f: [{ id: 'x', label: 'Substance', ph: 'Pb' }, { id: 'with', label: 'Only compare with (optional)', ph: 'Hg2+, Ni2+, Zn2+' }, { id: 'do', label: 'Question', type: 'sel', opts: [['ox', 'What can oxidise it?'], ['red', 'What can reduce it?']] }], ex: [['What oxidises Pb?', { x: 'Pb', with: 'Hg^2+, Ni^2+, Zn^2+, Al^3+', do: 'ox' }], ['What reduces Fe³⁺?', { x: 'Fe3+', do: 'red' }]],
    calc(v) {
      if (!has(v.x)) return null; const k = C.formula(v.x).key, ox = (v.do || 'ox') === 'ox', S = r => (ox ? r.right : r.left);
      const own = C.halves.filter(h => S(h.r).some(x => x.f.key === k)).sort((a, b) => a.r.left.length + a.r.right.length - b.r.left.length - b.r.right.length || (ox ? a.E - b.E : b.E - a.E)); if (!own.length) throw new Error(`${k} can't be ${ox ? 'oxidised' : 'reduced'} in any half-reaction of the table`);
      const me = own[0], only = items(v.with).map(s => C.formula(s).key), aux = new Set(['H^+', 'H2O', 'OH^-', 'e^-']);
      const other = C.halves.filter(h => h !== me).map(h => { const s = (ox ? h.r.left : h.r.right).map(x => x.f).filter(f => !aux.has(f.key) || ((ox ? h.r.left : h.r.right).length < 3 && f.key !== 'e^-')); return { h, s }; }).filter(o => (only.length ? o.s.length : o.s.length === 1) && (!only.length || o.s.some(f => only.includes(f.key))));
      const yes = other.filter(o => ox ? o.h.E > me.E : o.h.E < me.E).sort((a, b) => ox ? b.h.E - a.h.E : a.h.E - b.h.E), no = other.filter(o => !yes.includes(o));
      const row = o => [o.s.map(f => show(f)).join(' + '), C.eqHtml(o.h.r), N(o.h.E, 'V'), N(Math.abs(o.h.E - me.E) * (yes.includes(o) ? 1 : -1), 'V')];
      return { html: p(`${show(k)}: ${C.eqHtml(me.r)}, E° = <b>${N(me.E, 'V')}</b>. It can be ${ox ? 'oxidised by anything on the left side of a half-reaction with a higher E°' : 'reduced by anything on the right side of a half-reaction with a lower E°'}.`) + (yes.length ? tbl([ox ? 'Can oxidise it' : 'Can reduce it', 'Half-reaction', 'E°', 'Cell E°'], yes.map(row)) : p('<b>None</b> of these can.')) + (only.length && no.length ? p('<b>These can\'t:</b>') + tbl(['', 'Half-reaction', 'E°', 'Cell E°'], no.map(row)) : ''), vals: { yes: [...new Set(yes.flatMap(o => o.s.map(f => f.key)).filter(x => !only.length || only.includes(x)))].join() } };
    } });

  // ================= Complexes =================
  L.push({ key: 'complex', mod: 'mod-complex', title: 'Complex ion: d electrons, spin and isomers', sub: 'Oxidation number, d electrons, high or low spin, unpaired electrons and the number of isomers.', wide: true,
    f: [{ id: 'list', label: 'Complexes in square brackets', ph: '[Fe(CN)6]3-, [FeF6]3-', big: true }, { id: 'spin', label: 'Spin', type: 'sel', opts: [['', 'From the ligands'], ['high', 'High spin'], ['low', 'Low spin']] }], ex: [['[Fe(CN)₆]³⁻ and [FeF₆]³⁻', { list: '[Fe(CN)6]3-, [FeF6]3-' }], ['[CoCl₄]²⁻', { list: '[CoCl4]2-' }], ['[Co(en)₂Cl₂]⁺', { list: '[Co(en)2Cl2]+' }]],
    calc(v) {
      const l = String(v.list || '').split(/[;\n]|,\s*(?=\[)/).map(x => x.trim()).filter(Boolean); if (!l.length) return null; const vals = {};
      const nm = s => esc(s).replace(/\]\^?(\d*[+\-−])/, ']<sup>$1</sup>').replace(/(\)|[A-Za-z])(\d+)/g, '$1<sub>$2</sub>');
      const rows = l.map((s, i) => { const c = C.complex(s, v.spin); vals[`u${i}`] = c.unpaired; vals[`ox${i}`] = c.ox; vals[`iso${i}`] = c.isomers?.[0]; vals[`spin${i}`] = c.spin; vals[`d${i}`] = c.d;
        return [`<span class="cf">${nm(s)}</span>`, `${c.M} ${C.oxText(c.ox)}`, `d<sup>${c.d}</sup>`, c.geometry, c.spin ? `${c.spin} spin` : 'only one way', c.t2g === undefined ? '' : c.geometry === 'octahedral' ? `t<sub>2g</sub><sup>${c.t2g}</sup> e<sub>g</sub><sup>${c.eg}</sup>` : `e<sup>${c.eg}</sup> t<sub>2</sub><sup>${c.t2g}</sup>`, `<b>${c.unpaired}</b>`, c.unpaired ? 'paramagnetic' : 'diamagnetic', c.isomers ? `${c.isomers[0]} (${c.isomers[1]})` : 'not in the list']; });
      return { html: tbl(['', 'Metal', 'd electrons', 'Geometry', 'Spin', 'Filling', 'Unpaired', 'Magnetism', 'Isomers'], rows) + p('Strong-field ligands (CN⁻, CO, NO₂⁻, en) give low spin; weak ones (I⁻, Br⁻, Cl⁻, F⁻, OH⁻, H₂O) give high spin. Tetrahedral complexes are high spin. NH₃ is in between: low spin with Co³⁺. Spin only matters for d⁴ to d⁷ in octahedral complexes.'), vals };
    } });

  // ================= Organic =================
  const ISO = [0, 1, 1, 1, 2, 3, 5, 9, 18, 35, 75];
  L.push({ key: 'unsaturation', mod: 'mod-organic', title: 'Rings and double bonds from a formula', sub: 'Degree of unsaturation, and the number of isomers of small alkanes.',
    f: [{ id: 'f', label: 'Molecular formula', ph: 'C6H14' }], ex: [['C₆H₁₄', { f: 'C6H14' }], ['C₈H₈O₃', { f: 'C8H8O3' }]],
    calc(v) {
      if (!has(v.f)) return null; const f = C.formula(v.f), a = f.atoms, c = (a.C || 0) + (a.Si || 0), x = ['F', 'Cl', 'Br', 'I'].reduce((s, e) => s + (a[e] || 0), 0); if (!c) throw new Error('Write a formula with carbon');
      const u = (2 * c + 2 + (a.N || 0) + (a.P || 0) - (a.H || 0) - x) / 2; if (u < 0 || !Number.isInteger(u)) throw new Error('No normal molecule has this formula: check the number of H');
      const alk = Object.keys(a).every(e => e === 'C' || e === 'H') && u === 0 ? ISO[c] : undefined;
      return { html: res([['Rings + double bonds (a triple bond counts 2)', u, 1], ['M', N(C.mass(f), 'g/mol', 5)], alk && ['Structural isomers', alk, 1]]) + p(u === 0 ? 'No rings and no double bonds: all bonds are single.' : u >= 4 ? 'Four or more often means a benzene ring (one ring and three double bonds).' : 'Each one is a C=C, a C=O or a ring.') + p('Alkanes: C₄H₁₀ has 2 isomers, C₅H₁₂ 3, C₆H₁₄ 5, C₇H₁₆ 9, C₈H₁₈ 18.'), vals: { u, iso: alk } };
    } });

  const AA = 'Gly G glycine C2H5NO2 –H nonpolar|Ala A alanine C3H7NO2 –CH₃ nonpolar|Val V valine C5H11NO2 –CH(CH₃)₂ nonpolar|Leu L leucine C6H13NO2 –CH₂CH(CH₃)₂ nonpolar|Ile I isoleucine C6H13NO2 –CH(CH₃)CH₂CH₃ nonpolar|Pro P proline C5H9NO2 ring_to_N nonpolar|Phe F phenylalanine C9H11NO2 –CH₂C₆H₅ nonpolar|Trp W tryptophan C11H12N2O2 –CH₂_indole nonpolar|Met M methionine C5H11NO2S –CH₂CH₂SCH₃ nonpolar|Cys C cysteine C3H7NO2S –CH₂SH polar|Ser S serine C3H7NO3 –CH₂OH polar|Thr T threonine C4H9NO3 –CH(OH)CH₃ polar|Tyr Y tyrosine C9H11NO3 –CH₂C₆H₄OH polar|Asn N asparagine C4H8N2O3 –CH₂CONH₂ polar|Gln Q glutamine C5H10N2O3 –CH₂CH₂CONH₂ polar|Asp D aspartic_acid C4H7NO4 –CH₂COOH acidic|Glu E glutamic_acid C5H9NO4 –CH₂CH₂COOH acidic|Lys K lysine C6H14N2O2 –(CH₂)₄NH₂ basic|Arg R arginine C6H14N4O2 –(CH₂)₃NHC(NH)NH₂ basic|His H histidine C6H9N3O2 –CH₂_imidazole basic'.split('|').map(x => { const [k3, k1, name, f, r, t] = x.split(' '); return { k3, k1, name: name.replace('_', ' '), f, r: r.replace(/_/g, ' '), t }; });
  L.push({ key: 'peptide', mod: 'mod-organic', title: 'Amino acids and peptides', sub: 'The parts of a peptide, its formula and molar mass, with all 20 amino acids.', wide: true,
    f: [{ id: 'seq', label: 'Sequence, from the free NH₂ end', ph: 'Ser-Ala-Phe or SAF' }], ex: [['Ser-Ala-Phe', { seq: 'Ser-Ala-Phe' }], ['Ser-Val', { seq: 'Ser-Val' }]],
    calc(v) {
      const all = tbl(['', '', 'Side chain R', 'Type', 'M (g/mol)'], AA.map(a => [`<b>${a.k3}</b> (${a.k1})`, a.name, a.r, a.t, N(C.mass(a.f), '', 5)])), ref = `<details class="note-block"><summary>All 20 amino acids: H₂N–CH(R)–COOH</summary><div class="note-body">${all}</div></details>`;
      if (!has(v.seq)) return { html: ref, kind: '' };
      const t = v.seq.trim(), parts = /[-\s,]/.test(t) || AA.some(a => a.k3.toLowerCase() === t.toLowerCase()) ? t.split(/[-\s,–]+/) : [...t], s = parts.map(q => { const a = AA.find(a => [a.k3, a.k1, a.name].some(y => y.toLowerCase() === q.toLowerCase())); if (!a) throw new Error(`Unknown amino acid "${q}"`); return a; }), at = {};
      for (const a of s) for (const [e, k] of Object.entries(C.formula(a.f).atoms)) at[e] = (at[e] || 0) + k; at.H -= 2 * (s.length - 1); at.O -= s.length - 1; const f = hill(at), fac = q => q < 2 ? 1 : q * fac(q - 1), cnt = {}; s.forEach(a => { cnt[a.k3] = (cnt[a.k3] || 0) + 1; });
      return { html: rt(`H₂N–${s.map(a => a.k3).join('–')}–COOH`) + res([['Amino acids', s.length], ['Peptide bonds (–CO–NH–)', s.length - 1, 1], ['Formula', show(f), 1], ['Molar mass', N(C.mass(f), 'g/mol', 5), 1], ['Different orders of these', fac(s.length) / Object.values(cnt).reduce((a, k) => a * fac(k), 1)]]) + tbl(['', 'Side chain R', 'Type'], s.map(a => [`${a.k3} (${a.name})`, a.r, a.t])) + p('Each peptide bond is made by removing one H₂O. The order is read from the end with the free NH₂ group.') + ref, vals: { f, M: C.mass(f), seq: s.map(a => a.k3).join('-') } };
    } });
  const TGROUPS = [['Alkene', 'C=C', 'propene', 'sp² carbons, planar'], ['Alkyne', 'C≡C', 'ethyne', 'sp carbons, linear'], ['Aromatic ring', 'C₆H₅– (phenyl)', 'benzene', 'planar, sp²'], ['Alcohol (hydroxyl)', '–OH', 'ethanol', 'hydrogen bonds'], ['Ether', 'C–O–C', 'diethyl ether', ''], ['Aldehyde', '–CHO', 'ethanal', 'C=O at the end of a chain'], ['Ketone', 'C–CO–C', 'propanone (acetone)', 'C=O between two carbons'], ['Carboxylic acid', '–COOH', 'ethanoic acid', 'weak acid'], ['Ester', '–COO–C', 'ethyl ethanoate', 'acid + alcohol, removes H₂O'], ['Amine', '–NH₂, –NHR, –NR₂', 'methylamine', 'weak base'], ['Amide (peptide bond)', '–CO–NH–', 'ethanamide', 'not basic'], ['Nitrile', '–C≡N', 'ethanenitrile', ''], ['Nitro', '–NO₂', 'nitromethane', ''], ['Haloalkane', '–F, –Cl, –Br, –I', 'chloromethane', ''], ['Thiol', '–SH', 'cysteine', ''], ['Peroxide', '–O–O–', 'H₂O₂', 'O has oxidation number −1']];
  L.push({ key: 'tbl-groups', mod: 'mod-organic', title: 'Functional groups', sub: 'Find the group by its name or its atoms.', wide: true, f: [{ id: 'q', label: 'Search', ph: 'ester, COOH, C=O ...' }],
    calc(v) { const w = String(v.q || '').toLowerCase().trim(), norm = s => s.toLowerCase().replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)); const r = TGROUPS.filter(x => !w || norm(x.join(' ')).includes(norm(w))); return { html: r.length ? tbl(['Group', 'Structure', 'Example', 'Note'], r.map(([a, b, c, d]) => [`<b>${a}</b>`, b, c, d])) : p('No group matches.'), kind: '' }; } });
  const POLY = [['Polyethylene (PE)', '–CH₂–CH₂–', 'ethene, CH₂=CH₂', 'addition'], ['Polypropylene (PP)', '–CH₂–CH(CH₃)–', 'propene', 'addition'], ['Polyvinyl chloride (PVC)', '–CH₂–CHCl–', 'chloroethene', 'addition'], ['Polystyrene (PS)', '–CH₂–CH(C₆H₅)–', 'styrene (phenylethene)', 'addition'], ['PTFE (Teflon)', '–CF₂–CF₂–', 'tetrafluoroethene', 'addition'], ['Polyacrylonitrile', '–CH₂–CH(CN)–', 'propenenitrile', 'addition'], ['PMMA (acrylic glass)', '–CH₂–C(CH₃)(COOCH₃)–', 'methyl methacrylate', 'addition'], ['Polybutylene', '–CH₂–CH(C₂H₅)–', '1-butene', 'addition'], ['Polyester (PET)', '–CO–C₆H₄–COO–CH₂CH₂–O–', 'terephthalic acid + ethane-1,2-diol', 'condensation, H₂O leaves'], ['Nylon 6,6', '–NH–(CH₂)₆–NH–CO–(CH₂)₄–CO–', 'hexane-1,6-diamine + hexanedioic acid', 'condensation, H₂O leaves'], ['Protein', '–NH–CHR–CO–', 'amino acids', 'condensation, H₂O leaves'], ['Starch, cellulose', '–C₆H₁₀O₅–', 'glucose', 'condensation, H₂O leaves']];
  L.push({ key: 'tbl-polymers', mod: 'mod-organic', title: 'Polymers and their monomers', sub: 'From the repeating unit back to the monomer.', wide: true, f: [{ id: 'q', label: 'Search', ph: 'PVC, nylon ...' }],
    calc(v) { const w = String(v.q || '').toLowerCase().trim(), r = POLY.filter(x => x.join(' ').toLowerCase().includes(w)); return { html: (r.length ? tbl(['Polymer', 'Repeating unit', 'Monomer', 'Type'], r.map(([a, ...b]) => [`<b>${a}</b>`, ...b])) : p('No polymer matches.')) + p('Addition polymer: take two neighbouring carbons of the chain with their side groups and put a double bond between them. That is the monomer.'), kind: '' }; } });

  // ================= Tables and tools =================
  L.push({ key: 'calculator', mod: 'mod-ref', title: 'Scratch calculator', sub: 'One sum per line. M(H2O) gives a molar mass; R, F, NA, h and c are the constants in SI units.',
    f: [{ id: 'x', label: 'Sums', type: 'area', ph: '15.0/M(FeCl3*6H2O)\nexp(-50000/(R*298))' }], ex: [['Example', { x: '15.0/M(FeCl3*6H2O)\nexp(-50000/(R*298))' }]],
    calc(v) { const l = String(v.x || '').split('\n').filter(s => s.trim()); if (!l.length) return null; const o = l.map(s => { let y; try { y = C.expr(s.replace(/·10\^/g, 'e')); } catch (e) { return [esc(s), esc(e.message)]; } return [esc(s), `<b>${N(y, '', 7)}</b>`, y]; }); return { html: tbl(['', '='], o.map(r => r.slice(0, 2))), vals: { x: o.at(-1)[2] } }; } });
  const CONV = { Energy: { J: 1, kJ: 1e3, cal: 4.184, kcal: 4184, eV: C.EV, 'kJ/mol (per particle)': 1e3 / C.NA, 'L·atm': 101.325, kWh: 3.6e6 }, Pressure: { atm: 101325, bar: 1e5, kPa: 1e3, Pa: 1, 'mmHg (torr)': 101325 / 760 }, Temperature: { '°C': 0, K: 0, '°F': 0 }, Volume: { L: 1e-3, mL: 1e-6, 'm³': 1, 'cm³': 1e-6, 'dm³': 1e-3 }, Mass: { g: 1, kg: 1e3, mg: 1e-3, 'µg': 1e-6, tonne: 1e6, u: 1 / C.NA }, Length: { m: 1, cm: 1e-2, mm: 1e-3, 'µm': 1e-6, nm: 1e-9, 'Å': 1e-10, pm: 1e-12 }, Time: { s: 1, min: 60, h: 3600, day: 86400, year: 31557600 }, Density: { 'g/mL (g/cm³)': 1, 'g/L': 1e-3, 'kg/m³': 1e-3 } };
  L.push({ key: 'converter', mod: 'mod-ref', title: 'Unit converter', sub: 'One value in every unit of its kind.',
    f: [{ id: 'x', label: 'Value', ph: '2.85' }, { id: 'u', label: 'Unit', type: 'sel', opts: Object.entries(CONV).flatMap(([k, o]) => Object.keys(o).map(u => [`${k}|${u}`, `${u} (${k.toLowerCase()})`])) }], ex: [['2.85 mmHg', { x: '2.85', u: 'Pressure|mmHg (torr)' }]],
    calc(v) {
      const x = n(v.x); if (x === undefined) return null; const [k, u] = (v.u || 'Energy|J').split('|'); let o;
      if (k === 'Temperature') { const c = u === 'K' ? x - 273.15 : u === '°F' ? (x - 32) / 1.8 : x; o = { '°C': c, K: c + 273.15, '°F': c * 1.8 + 32 }; } else o = Object.fromEntries(Object.entries(CONV[k]).map(([w, f]) => [w, x * CONV[k][u] / f]));
      return { html: res(Object.entries(o).map(([w, y]) => [w, N(y, '', 6), w === u])), vals: o };
    } });
  const TABLES = {
    thermo: ['Thermodynamics, 25 °C (ΔH°f, ΔG°f, S°)', ['Substance', 'ΔH°f (kJ/mol)', 'ΔG°f (kJ/mol)', 'S° (J/(mol·K))'], () => D.thermo.map(([f, s, w, h, g, S]) => [f, `${show(`${f}(${s})`)}${w ? ` ${w}` : ''}`, N(h), g === null ? '' : N(g), S === null ? '' : N(S)])],
    e0: ['Standard reduction potentials, 25 °C', ['Half-reaction', 'E° (V)'], () => [...C.halves].sort((a, b) => b.E - a.E).map(h => [h.text, C.eqHtml(h.r), N(h.E, '', 5)])],
    ka: ['Ka of weak acids, 25 °C', ['Acid', 'Name', 'Ka', 'pKa'], () => D.ka.map(([a, d, f, K]) => [`${f} ${a} ${d}`, show(f), a + (d ? ` (${d})` : ''), N(K), fmt(-Math.log10(K), 3)])],
    kb: ['Kb of weak bases, 25 °C', ['Base', 'Name', 'Kb', 'pKb'], () => D.kb.map(([a, d, f, K]) => [`${f} ${a} ${d}`, show(f), a + (d ? ` (${d})` : ''), N(K), fmt(-Math.log10(K), 3)])],
    ksp: ['Solubility products Ksp, 25 °C', ['Salt', 'Ksp', 'Solubility from Ksp (M)'], () => D.ksp.map(([f, K]) => { let s = null; try { s = C.salt(f); } catch {} return [f, /[α-ω]/.test(f) ? f : show(f), N(K), s && s.an !== 'S' ? N((K / (s.a ** s.a * s.b ** s.b)) ** (1 / (s.a + s.b)), '', 3) : '']; })],
    kf: ['Formation constants Kf of complexes', ['Reaction', 'Kf'], () => D.complexes.map(([r, K]) => [r, C.eqHtml(C.equation(r)).replace('→', '⇌'), N(K)])],
    bonds: ['Bond energies and lengths', ['Bond', 'Energy (kJ/mol)', 'Length (Å)'], () => D.bonds.map(([b, E, l]) => [b + b.replace(/[–=≡]/, ''), b, E, l ?? ''])],
    elements: ['Elements', ['', 'Name', 'Z', 'M (g/mol)', 'Electronegativity', 'Ionization energy (kJ/mol)', 'Covalent radius (pm)'], () => D.elements.map(([s, a, d, M, en, ie, r], i) => [`${s} ${a} ${d}`, `<b>${s}</b>`, a + (d ? ` (${d})` : ''), i + 1, M, en ?? '', ie ?? '', r ?? ''])],
    solvents: ['Boiling and freezing constants of solvents', ['Solvent', 'Boiling point (°C)', 'Kb (°C/m)', 'Freezing point (°C)', 'Kf (°C/m)'], () => D.solvents.map(([a, f, ...x]) => [`${a} ${f}`, `${a} ${show(f)}`, ...x.map(y => N(y))])],
    vapour: ['Vapour pressure of water', ['°C', 'mmHg', 'Pa', 'atm'], () => D.vapour.map(([t, a, b]) => [`${t} water vand`, t, a, N(b, '', 5), N(b / 101325)])],
    kw: ['Kw of water', ['°C', 'Kw', 'pKw'], () => D.kw.map(([t, k, q]) => [`${t} water vand`, t, N(k * 1e-14), q])],
    heat: ['Specific heat', ['Substance', 'J/(g·°C)'], () => D.heat.map(([a, f, x]) => [`${a} ${f}`, `${a}${f ? ` ${show(f)}` : ''}`, x])],
  };
  L.push({ key: 'data-tables', mod: 'mod-ref', title: 'Data tables', sub: 'All the book\'s tables, with one search box. Search a formula or a name (English or Danish).', wide: true,
    f: [{ id: 't', label: 'Table', type: 'sel', opts: Object.entries(TABLES).map(([k, x]) => [k, x[0]]) }, { id: 'q', label: 'Search', ph: 'SO4, silver, eddikesyre ...' }], ex: [['Ksp with SO₄', { t: 'ksp', q: 'SO4' }], ['E° with MnO₄⁻', { t: 'e0', q: 'MnO4' }]],
    calc(v) { const [, head, rows] = TABLES[v.t || 'thermo'], q = String(v.q || '').trim().replace(/−/g, '-').toLowerCase(), all = rows(), hit = all.filter(r => !q || String(r[0]).toLowerCase().replace(/\^/g, '').includes(q.replace(/[\^\s]/g, '')) || String(r[0]).toLowerCase().includes(q)); return { html: hit.length ? `<div class="cc-scroll">${tbl(head, hit.map(r => r.slice(1)))}</div>` + p(`${hit.length} of ${all.length} rows.`) : p('No row matches in this table.'), kind: '', vals: { n: hit.length } }; } });
  const GLOSS = 'amount (mol)|stofmængde (n)|amount of substance;molar mass|molarmasse;yield|udbytte;limiting reactant|begrænsende reaktant;in excess|i overskud;precipitate|bundfald;solubility|opløselighed;solubility product|opløselighedsprodukt;solution|opløsning;solvent|opløsningsmiddel;solute|opløst stof;concentration|koncentration;dilution|fortynding;density|massefylde, densitet;pressure|tryk;vapour pressure|damptryk;partial pressure|partialtryk;boiling point|kogepunkt;freezing point, melting point|frysepunkt, smeltepunkt;osmotic pressure|osmotisk tryk;reaction rate|reaktionshastighed;rate constant|hastighedskonstant;half-life|halveringstid;activation energy|aktiveringsenergi;catalyst|katalysator;equilibrium|ligevægt;equilibrium constant|ligevægtskonstant;reaction quotient|reaktionsbrøk;enthalpy|entalpi;entropy|entropi;Gibbs energy|Gibbs-energi;heat|varme;heat of formation|dannelsesentalpi;spontaneous|spontan;acid|syre;base|base;buffer|puffer, bufferopløsning;equivalence point|ækvivalenspunkt;titration|titrering;oxidation number|oxidationstal;oxidation|oxidation (afgiver elektroner);reduction|reduktion (optager elektroner);electrode potential|elektrodepotentiale;cell potential|cellespænding;half-reaction|halvreaktion;battery|batteri;corrosion|korrosion;electron configuration|elektronkonfiguration;unpaired electron|uparret elektron;lone pair|ledigt elektronpar;valence electron|valenselektron;ionization energy|ioniseringsenergi;electronegativity|elektronegativitet;work function|løsrivelsesarbejde;wavelength|bølgelængde;frequency|frekvens;bond|binding;bond energy|bindingsenergi;hydrogen bond|hydrogenbinding, brintbinding;hybridisation|hybridisering;double bond|dobbeltbinding;unit cell|enhedscelle;lattice|gitter;salt|salt;ligand|ligand;complex|kompleks;coordination number|koordinationstal;isomer|isomer;functional group|funktionel gruppe;alcohol|alkohol;carboxylic acid|carboxylsyre;amine|amin;amide|amid;ester|ester;polymer|polymer;amino acid|aminosyre;excited state|exciteret tilstand;atomic mass|atommasse;isotope|isotop;abundance|hyppighed, forekomst;combustion|forbrænding;decomposition|dekomponering, sønderdeling;balance (a reaction)|afstemme;stoichiometry|støkiometri, mængdeberegning;pressure of dry gas|tryk af tør gas'.split(';').map(x => x.split('|'));
  L.push({ key: 'glossary', mod: 'mod-ref', title: 'English–Danish glossary', sub: 'Words from the exam questions.', f: [{ id: 'q', label: 'Search', ph: 'udbytte, precipitate ...' }],
    calc(v) { const w = String(v.q || '').toLowerCase().trim(), r = GLOSS.filter(x => x.join(' ').toLowerCase().includes(w)); return { html: r.length ? `<div class="cc-scroll">${tbl(['English', 'Danish'], r.map(x => [x[0], x[1]]))}</div>` : p('No word matches.'), kind: '' }; } });
  const CONST = [['Gas constant', 'R', '8.314 J/(mol·K)'], ['Gas constant', 'R', '0.08206 L·atm/(mol·K)'], ['Avogadro\'s number', 'N<sub>A</sub>', '6.022·10<sup>23</sup> 1/mol'], ['Planck\'s constant', 'h', '6.626·10<sup>−34</sup> J·s'], ['Speed of light', 'c', '2.998·10<sup>8</sup> m/s'], ['Faraday\'s constant', 'F', '96 485 C/mol'], ['Electron volt', 'eV', '1.602·10<sup>−19</sup> J'], ['Electron mass', 'm<sub>e</sub>', '9.109·10<sup>−31</sup> kg'], ['Atomic mass unit', 'u', '1.661·10<sup>−24</sup> g'], ['Pressure', '1 atm', '101 325 Pa = 1.013 bar = 760 mmHg'], ['Absolute zero', '0 K', '−273.15 °C'], ['Water', 'K<sub>w</sub>', '1.0·10<sup>−14</sup> at 25 °C'], ['Water, freezing constant', 'K<sub>f</sub>', '1.86 °C/m'], ['Water, boiling constant', 'K<sub>b</sub>', '0.512 °C/m'], ['Water, heat of vaporization', 'ΔH<sub>vap</sub>', '40.7 kJ/mol'], ['Water, heat of fusion', 'ΔH<sub>fus</sub>', '6.09 kJ/mol (the book\'s value; most tables say 6.01)'], ['Water, specific heat', 'c<sub>s</sub>', '4.184 J/(g·°C)'], ['Oxygen in air', '', '21 % by volume'], ['1 mol gas at 0 °C, 1 atm', 'V', '22.4 L'], ['1 mol gas at 25 °C, 1 atm', 'V', '24.5 L']];
  L.push({ key: 'constants', mod: 'mod-ref', title: 'Constants', sub: 'The values the calculators use.', f: [], calc: () => ({ html: tbl(['', 'Symbol', 'Value'], CONST), kind: '' }) });
  L.push({ key: 'periodic-table', mod: 'mod-ref', title: 'Periodic table', sub: 'Click an element for its values.', wide: true, f: [{ id: 'q', label: 'Element', ph: 'Fe, iron or jern' }], ptable: true,
    calc(v) {
      const w = String(v.q || '').trim(); if (!w) return null; const e = C.EL[w] || C.EL[w[0].toUpperCase() + w.slice(1).toLowerCase()] || Object.values(C.EL).find(x => x.name === w.toLowerCase() || x.da === w.toLowerCase()); if (!e) return { html: p('No element matches.'), kind: 'warn' };
      const c = C.config(e.s), g = C.groupNo(e.s);
      return { html: res([[`${e.s}, number ${e.Z}`, e.name + (e.da ? ` (${e.da})` : ''), 1], ['Molar mass', `${e.M} g/mol`, 1], ['Group and period', `${g || 'f-block'}, period ${C.period(e.s)}`], ['Configuration', `${c.core ? `[${c.core}] ` : ''}${C.orb(c, c.rest)}`], ['Unpaired electrons', c.unpaired], ['Electronegativity', e.en ?? 'no value'], ['Ionization energy', e.ie ? `${e.ie} kJ/mol` : 'no value'], ['Covalent radius', e.r ? `${e.r} pm` : 'no value']]), vals: { M: e.M } };
    } });
  return L;
})();
