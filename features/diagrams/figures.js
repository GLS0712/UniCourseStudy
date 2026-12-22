// The figure sketchpads of the Diagram Studio: pV and TS cycles, "which graph fits?", throws, heating curves, coils and
// current loops, stacked boxes, and the list of ways to read a figure. The calculations are in figures-engine.js (FIG).
//
//   FigurePads(root, {colors, data})  fills the elements dg-cycle, dg-match, dg-throws, dg-heat, dg-loops, dg-stack and
//                                     dg-read, and returns {draw}: pane id → the function that redraws it
//     colors()  the canvas colours (see diagrams.js)
//     data      {examples: {cycle: [{name, scene, expect}], ...}, shapes, guide}, from the course's data file
//
// The scenes are saved in the browser (localStorage), so they are still there next time. A button with
// data-example="<pad>:<number>" opens an example; data-goto="<pane id>" on it opens the sketchpad (diagrams.js).
const FigurePads = (root, { colors, data }) => {
  const STORE = 'ucs:figures', { num, has } = FIG;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const copy = o => JSON.parse(JSON.stringify(o));
  const fmt = (x, sig = 3) => {
    if (!has(x)) return '?';
    if (Math.abs(x) < 1e-300) return '0';
    const a = Math.abs(x);
    if (a >= 1e5 || a < 1e-3) { const e = Math.floor(Math.log10(a) + 1e-9), m = (x / 10 ** e).toPrecision(sig); return `${m.replace('-', '−')}·10${String(e).replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻')}`; }
    return Number(x.toPrecision(Math.max(sig, Math.ceil(Math.log10(a + 1))))).toString().replace('-', '−');
  };
  const clean = x => String(Number(x.toPrecision(3)));
  let S = {};
  try { S = JSON.parse(localStorage.getItem(STORE)) || {}; } catch {}
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch {} };

  // ---------- Page parts ----------
  const opts = (l, v) => l.map(([a, b]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('');
  const field = (label, k, v, unit = '', ph = '') => `<div class="field"><label>${label}${unit ? ` <span class="unit">${unit}</span>` : ''}<input data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}" inputmode="decimal" autocomplete="off" spellcheck="false"></label></div>`;
  const pick = (label, k, v, l) => `<div class="field${l.some(q => String(q[1]).length > 18) ? ' fg-wide' : ''}"><label>${label}<select data-k="${k}">${opts(l, v)}</select></label></div>`;
  const cell = (k, v, name) => `<input data-k="${k}" value="${esc(v)}" aria-label="${esc(name)}" inputmode="decimal" autocomplete="off" spellcheck="false">`;
  const btn = (act, text, i = '') => `<button type="button" class="btn btn-sm" data-fg="${act}" data-i="${i}">${text}</button>`;
  const res = items => `<div class="res-grid">${items.map(([l, v, hi]) => `<div class="res-item${hi ? ' hi' : ''}"><div class="res-label">${l}</div><div class="res-val">${v}</div></div>`).join('')}</div>`;
  const note = (t, c = '') => `<div class="callout ${c}">${t}</div>`;
  const table = (head, rows) => `<div class="tbl-wrap"><table class="data-tbl"><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const sign = (s, pos, neg, zero = '0') => s > 0 ? `<span class="badge-dir ok">${pos}</span>` : s < 0 ? `<span class="badge-dir err">${neg}</span>` : s === 0 ? `<span class="badge-dir">${zero}</span>` : '<span class="badge-dir warn">?</span>';
  const DIR = { up: '↑', down: '↓', left: '←', right: '→' };

  // ---------- Drawing ----------
  function prep(c) {
    const dpr = window.devicePixelRatio || 1, w = c.clientWidth || 540, h = c.clientHeight || 340;
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const col = colors(); x.fillStyle = col.bg; x.fillRect(0, 0, w, h);
    x.font = '13px Figtree, system-ui, sans-serif'; x.lineJoin = 'round';
    return { x, w, h, col };
  }
  function arrow(x, x1, y1, x2, y2, color, width = 2.4, head = 9) {
    const a = Math.atan2(y2 - y1, x2 - x1); if (Math.hypot(x2 - x1, y2 - y1) < 2) return;
    x.save(); x.strokeStyle = x.fillStyle = color; x.lineWidth = width;
    x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2 - head * .6 * Math.cos(a), y2 - head * .6 * Math.sin(a)); x.stroke();
    x.beginPath(); x.moveTo(x2, y2); for (const d of [-.42, .42]) x.lineTo(x2 - head * Math.cos(a + d), y2 - head * Math.sin(a + d)); x.closePath(); x.fill(); x.restore();
  }
  // Text with a background, kept inside the canvas
  function label(P, t, px, py, color, align = 'left', bold = false) {
    const { x, w, h, col } = P; x.save(); x.font = `${bold ? '700 ' : ''}13px Figtree, system-ui, sans-serif`;
    const tw = x.measureText(t).width; let l = align === 'center' ? px - tw / 2 : align === 'right' ? px - tw : px;
    l = Math.max(3, Math.min(w - tw - 3, l)); py = Math.max(13, Math.min(h - 4, py));
    x.globalAlpha = .82; x.fillStyle = col.bg; x.fillRect(l - 2, py - 12, tw + 4, 16); x.globalAlpha = 1; x.fillStyle = color || col.ink; x.textAlign = 'left'; x.fillText(t, l, py); x.restore();
  }
  const step = (d, n) => { const e = 10 ** Math.floor(Math.log10(d / n)), f = d / n / e; return e * (f > 5 ? 10 : f > 2 ? 5 : f > 1 ? 2 : 1); };
  // Axes in the box (l, t, r, b); returns the transforms.
  function axes(P, { l = 56, r = 14, t = 14, b = 38, x0, x1, y0, y1, xn = '', yn = '', ticks = true }) {
    const { x, w, h, col } = P; if (!(x1 > x0)) x1 = x0 + 1; if (!(y1 > y0)) { y0 -= 1; y1 += 1; }
    const W = w - l - r, H = h - t - b, sx = v => l + (v - x0) / (x1 - x0) * W, sy = v => t + (y1 - v) / (y1 - y0) * H;
    x.save(); x.lineWidth = 1;
    if (ticks) {
      const dx = step(x1 - x0, Math.max(3, W / 80)), dy = step(y1 - y0, Math.max(2, H / 42)); x.fillStyle = col.axis; x.font = '12px "JetBrains Mono", ui-monospace, monospace';
      const lab = (v, d) => { const s = Math.abs(v) < d / 1e6 ? 0 : v; return Math.abs(s) >= 1e5 || (s && Math.abs(s) < 1e-3) ? s.toExponential(1) : String(Number(s.toPrecision(6))).replace('-', '−'); };
      for (let v = Math.ceil(x0 / dx - 1e-9) * dx; v <= x1 + dx * 1e-6; v += dx) { x.strokeStyle = col.grid; x.beginPath(); x.moveTo(sx(v), t); x.lineTo(sx(v), t + H); x.stroke(); x.textAlign = 'center'; x.fillText(lab(v, dx), sx(v), t + H + 15); }
      for (let v = Math.ceil(y0 / dy - 1e-9) * dy; v <= y1 + dy * 1e-6; v += dy) { x.strokeStyle = col.grid; x.beginPath(); x.moveTo(l, sy(v)); x.lineTo(l + W, sy(v)); x.stroke(); x.textAlign = 'right'; x.fillText(lab(v, dy), l - 6, sy(v) + 4); }
    }
    x.strokeStyle = col.axis; x.lineWidth = 1.5;
    x.beginPath(); x.moveTo(l, t); x.lineTo(l, t + H); x.lineTo(l + W, t + H); x.stroke();
    if (y0 < 0 && y1 > 0) { x.beginPath(); x.moveTo(l, sy(0)); x.lineTo(l + W, sy(0)); x.stroke(); }
    x.fillStyle = col.ink; x.font = '600 13px Figtree, system-ui, sans-serif'; x.textAlign = 'right'; x.fillText(xn, l + W, h - 6);
    x.restore(); if (yn) label(P, yn, l + 6, t + 13, col.ink, 'left', true);
    return { sx, sy, l, t, W, H, x0, x1, y0, y1, ix: p => x0 + (p - l) / W * (x1 - x0), iy: p => y1 - (p - t) / H * (y1 - y0) };
  }
  function line(P, pts, color, width = 2.4, dash) {
    const { x } = P; x.save(); x.strokeStyle = color; x.lineWidth = width; if (dash) x.setLineDash(dash); x.beginPath();
    let on = false; for (const [a, b] of pts) { if (!has(a) || !has(b)) { on = false; continue; } on ? x.lineTo(a, b) : x.moveTo(a, b); on = true; } x.stroke(); x.restore();
  }
  const dot = (P, a, b, color, r = 5) => { P.x.save(); P.x.fillStyle = color; P.x.beginPath(); P.x.arc(a, b, r, 0, 7); P.x.fill(); P.x.restore(); };
  const range = (vs, zero = true, pad = .08) => { const v = vs.filter(has); if (!v.length) return [0, 1]; let a = Math.min(...v), b = Math.max(...v); if (zero) { a = Math.min(a, 0); b = Math.max(b, 0); } const d = (b - a || Math.abs(b) || 1) * pad; return [a < 0 || !zero ? a - d : 0, b + d]; };

  const wide = vs => { const v = vs.filter(has); return Math.min(...v) < .4 * Math.max(...v); }; // is it worth starting the axis at zero?

  // ---------- The pads ----------
  // Each: {id, title, sub, hint, height, form(s), draw(P, s, out) → html of the answer, act(s, name, i), down/move(s, view, px, py)}
  const pads = {};

  // ----- pV and TS cycles -----
  const PROC = [['line', 'Straight line'], ['p', 'Isobaric (p)'], ['V', 'Isochoric (V)'], ['T', 'Isothermal (T)'], ['S', 'Adiabatic (Q=0)']];
  const PNAME = { line: 'straight line', p: 'isobaric', V: 'isochoric', T: 'isothermal', S: 'adiabatic' };
  pads.cycle = {
    id: 'dg-cycle', title: 'pV and TS cycles', height: 400,
    sub: 'Copy the diagram from the question. You get W, Q and ΔU with signs for every process, missing p, V and T, and whether it is an engine or a refrigerator.',
    hint: 'Red: heat is added. Blue: heat is removed. No colour: no heat. Drag a state to move it. In the table, type what the question gives and leave the rest blank: the blanks are worked out from the kind of process.',
    form(s) {
      const u = s.rel ? ['p₁', 'V₁', 'p₁V₁/nR'] : [s.pu, s.vu, s.tu];
      return `<div class="form-grid">
        ${pick('Numbers', 'rel', s.rel ? '1' : '', [['', 'With units'], ['1', 'Letters: multiples of p₁ and V₁']])}
        ${s.rel ? '' : pick('p in', 'pu', s.pu, Object.keys(FIG.PU).map(k => [k, k])) + pick('V in', 'vu', s.vu, Object.keys(FIG.VU).map(k => [k, k])) + pick('T in', 'tu', s.tu, [['K', 'K'], ['°C', '°C']]) + field('Amount <i class="m">n</i>', 'n', s.n, 'mol', 'if given')}
        ${pick('Gas', 'f', s.f, [[3, 'Monatomic (f = 3, γ = 5/3)'], [5, 'Diatomic (f = 5, γ = 7/5)'], [6, 'f = 6 (γ = 4/3)']])}
        ${pick('Last state', 'closed', s.closed ? '1' : '', [['1', 'Goes back to the first: a cycle'], ['', 'Stops there']])}
        ${pick('Show as', 'view', s.view, [['pV', 'p against V'], ['TS', 'T against S'], ['ST', 'S against T']])}
      </div>
      <div class="tbl-wrap"><table class="data-tbl fg-in"><thead><tr><th>State</th><th>p (${u[0]})</th><th>V (${u[1]})</th><th>T (${u[2]})</th><th>Process to the next state</th><th></th></tr></thead><tbody>
      ${s.st.map((q, i) => `<tr><td>${cell(`st.${i}.n`, q.n, 'Name')}</td>${['p', 'V', 'T'].map(k => `<td>${cell(`st.${i}.${k}`, q[k], `${k} at ${q.n}`)}</td>`).join('')}<td>${i < s.st.length - 1 || s.closed ? `<select data-k="ed.${i}" aria-label="Process after ${esc(q.n)}">${opts(PROC, s.ed[i] || 'line')}</select>` : ''}</td><td>${s.st.length > 2 ? `<button type="button" class="btn btn-sm" data-fg="del" data-i="${i}" aria-label="Remove state ${esc(q.n)}">✕</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div><div class="btn-row">${btn('add', 'Add a state')}${btn('rev', 'Reverse the direction')}${btn('clear', 'Empty the table')}</div>`;
    },
    act(s, a, i) {
      if (a === 'add') { const used = s.st.map(q => q.n), low = /^[a-z]$/.test(used[0]); s.st.push({ n: [...'ABCDEFGHIJ'].map(c => low ? c.toLowerCase() : c).find(c => !used.includes(c)) || '?', p: '', V: '', T: '' }); s.ed.push('line'); }
      if (a === 'del') { s.st.splice(i, 1); s.ed.splice(i, 1); }
      if (a === 'rev') { s.st.reverse(); const e = s.ed.slice(0, s.st.length); s.ed = s.closed ? [...e.slice(0, -1).reverse(), e[e.length - 1]] : e.slice(0, s.st.length - 1).reverse(); }
      if (a === 'clear') s.st.forEach(q => { q.p = q.V = q.T = ''; });
    },
    draw(P, s, v) {
      const r = FIG.cycle(s), C = P.col, pu = s.rel ? 1 : FIG.PU[s.pu], vu = s.rel ? 1 : FIG.VU[s.vu], T0 = !s.rel && s.tu === '°C' ? 273.15 : 0, eu = s.rel ? ' p₁V₁' : ' J';
      if (r.st.length) {
        const pv = s.view === 'pV', hasT = r.ed.some(e => e.path.some(q => has(q.T))) || pv;
        const X = q => pv ? q.V / vu : s.view === 'TS' ? q.s : q.T, Y = q => pv ? q.p / pu : s.view === 'TS' ? q.T : q.s;
        const L = r.ed.map((e, i) => e.path.map(q => pv ? q : { T: has(q.T) ? q.T : q.p * q.V, s: r.st[i].s + q.s }));
        const all = [...r.st.map(q => pv ? q : { T: has(q.T) ? q.T : q.p * q.V, s: q.s }), ...L.flat()];
        const [x0, x1] = v.lock?.x || range(all.map(X), pv && wide(all.map(X)), .12), [y0, y1] = v.lock?.y || range(all.map(Y), pv && wide(all.map(Y)), .14); v.x = [x0, x1]; v.y = [y0, y1];
        const tn = !hasT ? 'T (relative)' : s.rel ? 'T (p₁V₁/nR)' : 'T (K)', sn = 'S (nR)';
        const A = axes(P, { x0, x1, y0, y1, xn: pv ? (s.rel ? 'V/V₁' : `V (${s.vu})`) : s.view === 'TS' ? sn : tn, yn: pv ? (s.rel ? 'p/p₁' : `p (${s.pu})`) : s.view === 'TS' ? tn : sn }); v.A = A; v.pu = pu; v.vu = vu;
        if (pv && s.closed && r.known) { P.x.save(); P.x.globalAlpha = .28; P.x.fillStyle = C.fill; P.x.beginPath(); L.flat().forEach((q, i) => P.x[i ? 'lineTo' : 'moveTo'](A.sx(X(q)), A.sy(Y(q)))); P.x.fill(); P.x.restore(); }
        L.forEach((l, i) => { if (!l.length) return; const pt = l.map(q => [A.sx(X(q)), A.sy(Y(q))]), c = { 1: C.err, '-1': C.accent }[r.ed[i].sQ] || C.ink; line(P, pt, c, 2.8); const m = Math.floor(pt.length / 2); arrow(P.x, ...pt[m - 1], ...pt[m + 1], c, 2.8, 13); });
        v.hit = []; r.st.forEach((q, i) => { const a = all[i], px = A.sx(X(a)), py = A.sy(Y(a)); if (!has(px) || !has(py)) return; v.hit.push([i, px, py]); dot(P, px, py, C.ink); label(P, q.n, px + 9, py - 8, C.ink, 'left', true); });
        if (!r.st.some((q, i) => has(X(all[i])) && has(Y(all[i])))) label(P, 'Type p and V (or T) for the states, or load an example.', P.w / 2, P.h / 2, C.axis, 'center');
      }
      let h = r.errors.map(e => note(e, 'err')).join('');
      const why = e => ({ V: 'V constant, so W = 0 and Q = ΔU', p: 'Q = n·C_p·ΔT', T: 'T constant, so ΔU = 0 and Q = W', S: 'Q = 0, so W = −ΔU', line: 'Q = ΔU + W' })[e.kind].replace('C_p', 'C<sub>p</sub>');
      h += table(['Process', 'W by the gas', 'ΔU', 'Q to the gas', 'ΔS'], r.ed.map(e => [`<b>${esc(e.from)}→${esc(e.to)}</b> ${PNAME[e.kind]}<br><small>${why(e)}</small>`,
        ...[['W', e.sW], ['dU', e.sU], ['Q', e.sQ]].map(([k, sg]) => `${sign(sg, '> 0', '< 0', '= 0')}${has(e[k]) && sg !== 0 ? `<br>${fmt(e[k])}${eu}` : ''}`), `${sign(e.kind === 'S' ? 0 : has(e.dSr) ? Math.sign(Math.round(e.dSr * 1e9)) : NaN, '> 0', '< 0', '= 0')}${has(e.dS) && !s.rel && e.kind !== 'S' ? `<br>${fmt(e.dS)} J/K` : ''}`]));
      if (r.ed.some(e => e.mixed)) h += note('On a straight line that goes down and to the right, heat can be added on one part and removed on the other. The table shows the total for the whole line.');
      h += table(['State', 'p', 'V', 'T'], r.st.map((q, i) => { const g = (x, k, u) => has(x) ? `${num(s.st[i][k]) === num(s.st[i][k]) ? '' : '<b>'}${fmt(x, 4)}${u}${num(s.st[i][k]) === num(s.st[i][k]) ? '' : '</b>'}` : '?'; return [`<b>${esc(q.n)}</b>`, g(q.p / pu, 'p', s.rel ? ' p₁' : ' ' + s.pu), g(q.V / vu, 'V', s.rel ? ' V₁' : ' ' + s.vu), has(q.T) ? g(q.T - T0, 'T', s.rel ? ' p₁V₁/nR' : ' ' + s.tu) + (T0 ? ` (${fmt(q.T, 4)} K)` : '') : '?']; }));
      if (has(r.Wnet)) {
        const d = r.dir;
        h += res([['The cycle is', d > 0 ? 'a heat engine' : d < 0 ? 'a refrigerator or heat pump' : 'neither: no net work', 1], ['Net work by the gas (the area inside)', fmt(r.Wnet) + eu], ['Heat added', fmt(r.Qin) + eu], ['Heat removed', fmt(r.Qout) + eu],
          ...(d > 0 ? [['Efficiency e = W/Q<sub>in</sub>', fmt(r.e), 1]] : d < 0 ? [['K<sub>R</sub> = Q<sub>c</sub>/|W|', fmt(r.KR), 1], ['K<sub>P</sub> = Q<sub>h</sub>/|W|', fmt(r.KP)]] : []), ...(has(r.carnot) ? [['Carnot limit between the lowest and highest T', `e = ${fmt(r.carnot)}`]] : [])]);
        h += note(`In a pV diagram, clockwise is an engine (W > 0) and anticlockwise is a refrigerator (W < 0). It is the same in a TS diagram with T up. If S is up and T goes to the right, it is the other way round.`);
      } else if (!s.closed) { const W = r.ed.reduce((t, e) => t + e.W, 0), Q = r.ed.reduce((t, e) => t + e.Q, 0); if (has(W)) h += res([['Work by the gas, all processes', fmt(W) + eu, 1], ['Heat to the gas, all processes', fmt(Q) + eu]]); }
      if (!s.rel && !(num(s.n) > 0) && r.st.length && has(r.n) && r.n > 0) h += res([['Amount of gas n = pV/(RT)', fmt(r.n) + ' mol']]);
      return [h, r.ok ? '' : 'warn'];
    },
    down(s, v, px, py) { if (s.view !== 'pV' || !v.hit) return null; const t = v.hit.map(([i, a, b]) => [i, Math.hypot(a - px, b - py)]).sort((a, b) => a[1] - b[1])[0]; if (!t || t[1] > 26) return null; v.lock = { x: v.x, y: v.y }; return t[0]; },
    move(s, v, i, px, py) { const q = s.st[i]; q.p = clean(Math.max(v.A.iy(py), v.y[1] / 200)); q.V = clean(Math.max(v.A.ix(px), v.x[1] / 200)); q.T = ''; },
  };

  // ----- Which graph fits? -----
  // For each kind of graph: axis names, what the slope and the area mean, and which of them has a minus sign.
  const KINDS = {
    x: ['x (m)', 't (s)', 'Velocity v = slope of x(t)', 'Area under x(t): no use here', 0, 0], v: ['v (m/s)', 't (s)', 'Acceleration a = slope of v(t)', 'Position x = x₀ + area under v(t)', 0, 1], a: ['a (m/s²)', 't (s)', 'Slope of a(t): no use here', 'Velocity v = v₀ + area under a(t)', 0, 1],
    B: ['B (out of the page +)', 't', 'Induced current ∝ −slope of B(t), anticlockwise +', 'Area under B(t): no use here', 1, 0], I: ['I (anticlockwise +)', 't', 'Slope of I(t)', 'Field B ∝ −area under I(t), out of the page +', 0, -1],
    V: ['V (V)', 'x (m)', 'Field Eₓ = −slope of V(x)', 'Area under V(x): no use here', 1, 0], U: ['U (J)', 'x (m)', 'Force Fₓ = −slope of U(x)', 'Area under U(x): no use here', 1, 0], F: ['F (N)', 'x (m)', 'Slope of F(x) (spring constant)', 'Work W = area under F(x)', 0, 1], y: ['y', 'x', 'Slope', 'Area', 0, 1],
  };
  pads.match = {
    id: 'dg-match', title: 'Which graph fits?', height: 470,
    sub: 'For questions that show several graphs and ask which one is right: the slope and area of a curve, the shape of a formula, or energies against distance.',
    hint: s => s.mode === 'curve' ? 'Click the top graph to add a point and drag to move it. Click a point to remove it. The curves below follow.' : s.mode === 'shape' ? 'Compare the drawn curve with the options in the question.' : 'Compare each curve with the figure. The words under the graph say how to recognise it.',
    form(s) {
      const top = `<div class="form-grid">${pick('What is the question about?', 'mode', s.mode, [['curve', 'A graph and its slope or area'], ['shape', 'The shape: how y depends on x'], ['energy', 'Energies against distance']])}`;
      if (s.mode === 'shape') return `${top}</div><div class="fg-shapes">${data.shapes.map((q, i) => `<button type="button" data-fg="shape" data-i="${i}" aria-pressed="${i === +s.shape}"><svg viewBox="0 0 60 36" aria-hidden="true"><path d="${spark(q)}"/></svg><span>${q.name}</span></button>`).join('')}</div>`;
      if (s.mode === 'energy') return `${top}
        ${field('Mass <i class="m">m</i>', 'en.m', s.en.m, 'kg')}${field('Slope angle', 'en.ang', s.en.ang, '°', '90 = straight down')}${field('Friction <i class="m">μ<sub>k</sub></i>', 'en.mu', s.en.mu, '', '0')}${field('Start speed <i class="m">v₀</i>', 'en.v0', s.en.v0, 'm/s', '0')}
        ${field('Spring constant <i class="m">k</i>', 'en.k', s.en.k, 'N/m', 'no spring')}${field('Distance before the rope or spring acts', 'en.l', s.en.l, 'm', '0')}${field('<i class="m">U<sub>g</sub></i> = 0 at <i class="m">x</i>', 'en.zero', s.en.zero, 'm', '0')}${field('Stop the graph at', 'en.xmax', s.en.xmax, 'm', 'where it stops')}</div>`;
      return `${top}${pick('The graph you are given', 'kind', s.kind, [['x', 'x(t): position'], ['v', 'v(t): velocity'], ['a', 'a(t): acceleration'], ['B', 'B(t): field through a loop'], ['I', 'I(t): induced current'], ['V', 'V(x): potential'], ['U', 'U(x): potential energy'], ['F', 'F(x): force'], ['y', 'Something else']])}
        ${pick('Between the points', 'smooth', s.smooth ? '1' : '', [['1', 'Smooth curve'], ['', 'Straight lines']])}${KINDS[s.kind][5] ? field(s.kind === 'v' ? 'Start position <i class="m">x₀</i>' : s.kind === 'a' ? 'Start velocity <i class="m">v₀</i>' : 'Start value', 'c', s.c, '', '0') : ''}</div>
        <div class="field"><label>Points, one per line: <code>${esc(KINDS[s.kind][1][0])}, ${esc(KINDS[s.kind][0][0])}</code><textarea data-k="ptext" rows="6" spellcheck="false">${esc(s.pts.map(p => p.join(', ')).join('\n'))}</textarea></label></div><div class="btn-row">${btn('clearpts', 'Remove all points')}</div>`;
    },
    set(s, k, v) { if (k === 'ptext') { s.pts = v.split('\n').map(l => l.trim().split(/[,;\s]+/).map(num)).filter(p => p.length >= 2 && has(p[0]) && has(p[1])).map(p => p.slice(0, 2)); return true; } },
    act(s, a, i) { if (a === 'shape') s.shape = i; if (a === 'clearpts') s.pts = []; },
    draw(P, s, v) {
      const C = P.col, { x, w, h } = P; v.A = null;
      if (s.mode === 'shape') {
        const q = data.shapes[s.shape] || data.shapes[0], pt = sample(q), [y0, y1] = range(pt.map(p => p[1]), true, .1);
        const A = axes(P, { x0: q.from ?? 0, x1: q.to ?? 1, y0, y1, xn: q.x, yn: q.y, ticks: !!q.ticks, l: q.ticks ? 56 : 30 });
        line(P, pt.map(p => [A.sx(p[0]), A.sy(p[1])]), C.accent, 3);
        return [`<h3 class="fg-h">${q.name}</h3><p><span class="m fg-big">${q.f}</span></p><p><b>What the curve looks like:</b> ${q.look}</p>${q.why ? `<p><b>Why:</b> ${q.why}</p>` : ''}${q.exam ? `<p class="mb-note">Past question: ${q.exam}</p>` : ''}`, 'ok'];
      }
      if (s.mode === 'energy') {
        const r = FIG.energy(s.en); if (!r.ok) return [note(r.errors[0]), 'warn'];
        const N = 160, L = Array.from({ length: N + 1 }, (_, i) => r.at(r.X * i / N)), big = Math.max(...L.flatMap(q => [q.K, q.Ug, q.Us, q.E].map(Math.abs))) >= 1e4 ? 1e3 : 1;
        const [y0, y1] = range(L.flatMap(q => [q.K, q.Ug, q.Us, q.E].map(e => e / big)), true, .1), A = axes(P, { x0: 0, x1: r.X, y0, y1, xn: 'distance x (m)', yn: `energy (${big > 1 ? 'kJ' : 'J'})` });
        const curves = [['Ug', 'gravity Ug', C.err], ['Us', 'elastic Us', C.warn], ['K', 'kinetic K', C.ok], ['E', 'total K+Ug+Us', C.ink]].filter(c => c[0] !== 'Us' || has(r.l));
        curves.forEach(([k, n, c], j) => { line(P, L.map(q => [A.sx(q.x), A.sy(q[k] / big)]), c, 2.8, k === 'E' ? [7, 4] : null); const q = L[Math.round(N * [.12, .92, .55, .3][['Ug', 'Us', 'K', 'E'].indexOf(k)])]; label(P, n, A.sx(q.x), A.sy(q[k] / big) - 8, c, 'center', true); });
        for (const [p, t] of [[r.l, 'rope or spring starts'], [has(r.l) ? r.xv : NaN, 'fastest']]) if (has(p) && p > 0 && p < r.X) { line(P, [[A.sx(p), A.t], [A.sx(p), A.t + A.H]], C.axis, 1.2, [3, 4]); label(P, t, A.sx(p) + 4, A.t + A.H - (t === 'fastest' ? 22 : 6), C.axis); }
        const e = r.at(r.X), f = r.at(r.xv);
        return [res([has(r.stop) ? ['It stops at', `x = ${fmt(r.stop)} m`, 1] : ['Speed at the end', `${fmt(e.v)} m/s`, 1], ['Fastest at', `x = ${fmt(r.xv)} m, v = ${fmt(f.v)} m/s`], ['K there', `${fmt(f.K)} J`], ...(r.fr ? [['Turned into heat', `${fmt(e.lost)} J`]] : []), ...(has(r.l) ? [['Elastic energy at the end', `${fmt(e.Us)} J`]] : [])])
          + table(['Curve', 'How to recognise it'], [['Gravity <i class="m">U<sub>g</sub></i>', 'A straight line that goes down. It can be negative, and where it is zero is a free choice.'], ...(has(r.l) ? [['Elastic <i class="m">U<sub>s</sub></i>', 'Exactly zero until the rope or spring starts to stretch. Then it curves upwards like <i class="m">½k(x − l)²</i>. Never negative.']] : []), ['Kinetic <i class="m">K</i>', `Zero where the body is at rest. ${has(r.l) ? 'It rises in a straight line, bends over, and has its top where the forces balance (kx = mg), not where the rope starts to pull.' : 'With constant forces it is a straight line.'} Never negative.`], ['Total', r.fr ? 'Goes down in a straight line: friction takes the same amount per metre.' : 'A horizontal line, because nothing is lost.']]), 'ok'];
      }
      const K = KINDS[s.kind], r = FIG.curve(s), useD = !/no use/.test(K[2]) && s.kind !== 'I', useA = !!K[5], sh = useD && useA ? .3 : .45; let y = 0;
      const part = (f, o) => { const ph = h * f, Q = { ...P, h: ph }; x.save(); x.translate(0, y); const A = axes(Q, o); const oy = y; y += ph; return { Q, A, oy, end: () => x.restore() }; };
      const xs = s.pts.map(p => p[0]), [x0, x1] = v.lock?.x || (xs.length > 1 ? [Math.min(0, ...xs), Math.max(...xs) * 1.02 || 1] : [0, 10]), [y0, y1] = v.lock?.y || (xs.length ? range(r.ok ? r.pts.map(p => p.y) : s.pts.map(p => p[1]), true, .15) : [-5, 5]);
      v.x = [x0, x1]; v.y = [y0, y1];
      const a = part(r.ok ? (useD && useA ? .4 : .55) : 1, { x0, x1, y0, y1, xn: K[1], yn: K[0] }); v.A = a.A;
      if (r.ok) line(a.Q, r.pts.map(p => [a.A.sx(p.x), a.A.sy(p.y)]), C.ink, 2.6);
      v.hit = s.pts.map((p, i) => { const q = [i, a.A.sx(p[0]), a.A.sy(p[1])]; dot(a.Q, q[1], q[2], C.accent, 4.5); return q; }); a.end();
      if (!r.ok) return [note(r.errors[0]), ''];
      const sub = (key, f, name, color) => { const [q0, q1] = range(r.pts.map(p => f * p[key]), true, .12), b = part(sh, { x0, x1, y0: q0, y1: q1, xn: K[1], yn: '' }); line(b.Q, r.pts.map(p => [b.A.sx(p.x), b.A.sy(f * p[key])]), color, 2.4); label(b.Q, name, b.A.l + 6, 13, color, 'left', true); b.end(); };
      const fd = K[4] ? -1 : 1, fA = K[5] || 1; if (useD) sub('d', fd, K[2], C.err); if (useA) sub('A', fA, K[3], C.ok);
      const T = q => fmt(q, 3), t = K[1][0], tops = r.zd, sg = q => q > 0 ? 'positive' : q < 0 ? 'negative' : 'zero', eps = .06 * Math.max(Math.abs(r.ed.max.d), Math.abs(r.ed.min.d));
      const first = Math.abs(r.start.d) < eps ? 0 : fd * r.start.d, hi = fd > 0 ? r.ed.max : r.ed.min, lo = fd > 0 ? r.ed.min : r.ed.max;
      const rows = [['It starts', first ? `${sg(first)} (about ${T(first)})` : 'at about zero'], ['It is zero at', tops.length ? `<i class="m">${t}</i> = ${tops.map(z => T(z.x)).join(', ')}: the tops and bottoms of your graph` : 'no single place: your graph has no top or bottom'], ['It is largest at', `<i class="m">${t}</i> ≈ ${T(hi.x)} (${T(fd * hi.d)})`], ['It is lowest at', `<i class="m">${t}</i> ≈ ${T(lo.x)} (${T(fd * lo.d)})`]];
      const area = r.pts.map(p => fA * p.A), aEnd = area[area.length - 1];
      return ['<p>Check these in each option, and cross out the ones that fail.</p>' + (useD ? `<h3 class="fg-h">${K[2]}</h3>${table(['The right graph', 'Value'], rows)}` : '')
        + (useA ? `<h3 class="fg-h">${K[3]}</h3>${table(['The right graph', 'Value'], [['It ends at', T(aEnd)], ['It has a top or bottom at', r.zy.length ? `<i class="m">${t}</i> = ${r.zy.map(z => T(z.x)).join(', ')}: where your graph crosses zero` : 'no place: your graph never crosses zero']])}` : '')
        + (s.kind === 'I' ? note('The size of <i class="m">B</i> grows when the area curve moves away from zero and shrinks when it moves towards zero.') : ''), 'ok'];
    },
    down(s, v, px, py) {
      if (s.mode !== 'curve' || !v.A || py > v.A.t + v.A.H + 20) return null;
      const t = v.hit.map(([i, a, b]) => [i, Math.hypot(a - px, b - py)]).sort((a, b) => a[1] - b[1])[0]; v.lock = { x: v.x, y: v.y };
      if (t && t[1] < 14) { v.old = true; return t[0]; }
      if (px < v.A.l - 6) { v.lock = null; return null; }
      v.old = false; s.pts.push([Number(clean(v.A.ix(px))), Number(clean(v.A.iy(py)))]); return s.pts.length - 1;
    },
    move(s, v, i, px, py) { s.pts[i] = [Number(clean(Math.max(v.x[0], Math.min(v.x[1], v.A.ix(px))))), Number(clean(Math.max(v.y[0], Math.min(v.y[1], v.A.iy(py)))))]; },
    up(s, v, i, moved) { if (v.old && !moved) s.pts.splice(i, 1); s.pts.sort((a, b) => a[0] - b[0]); },
  };
  const sample = q => { const a = q.from ?? 0, b = q.to ?? 1; return Array.from({ length: 241 }, (_, i) => { const x = a + (b - a) * i / 240, y = q.fn(x); return [x, has(y) && Math.abs(y) < (q.cap ?? 1e9) ? y : NaN]; }); };
  function spark(q) { const p = sample(q), [a, b] = range(p.map(k => k[1]), true, 0), x0 = q.from ?? 0, x1 = q.to ?? 1; let d = '', on = false; p.forEach(([x, y], i) => { if (i % 6) return; if (!has(y)) { on = false; return; } d += `${on ? 'L' : 'M'}${(3 + 54 * (x - x0) / (x1 - x0)).toFixed(1)} ${(33 - 30 * (y - a) / (b - a || 1)).toFixed(1)}`; on = true; }); return d; }

  // ----- Throws -----
  pads.throws = {
    id: 'dg-throws', title: 'Compare throws', height: 400,
    sub: 'Draws every combination of start speed and angle, and finds the one that lands at, or goes through, the mark in the figure.',
    hint: 'Click in the graph to put the mark there, or type where it is.',
    form: s => `<div class="form-grid">${field('Start speeds', 'v', s.v, 'm/s')}${field('Angles', 'a', s.a, '°')}${field('Start height', 'h', s.h, 'm', '0')}${field('<i class="m">g</i>', 'g', s.g, 'm/s²', '9.82')}
      ${pick('The mark is', 'by', s.by, [['land', 'Where it lands'], ['top', 'The highest point'], ['point', 'Some point on the curve']])}${field('Mark <i class="m">x</i>', 'mx', s.mx, 'm')}${s.by === 'land' ? '' : field('Mark <i class="m">y</i>', 'my', s.my, 'm')}</div>`,
    draw(P, s, v) {
      const r = FIG.throws(s), C = P.col; if (!r.ok) return [note(r.errors[0]), 'warn'];
      const mx = num(s.mx), my = s.by === 'land' ? 0 : num(s.my), [x0, x1] = range([...r.all.map(o => o.L), mx], true, .06), [y0, y1] = range([...r.all.map(o => o.top), my], true, .08);
      const A = axes(P, { x0, x1, y0, y1, xn: 'x (m)', yn: 'y (m)' }); v.A = A;
      const pts = o => Array.from({ length: 101 }, (_, i) => { const q = o.L * i / 100; return [A.sx(q), A.sy(o.y(q))]; });
      for (const o of r.all) if (Math.abs(o.vx) > 1e-9) line(P, pts(o), C.axis, 1.3);
      for (const o of r.tie) { line(P, pts(o), C.ok, 3.4); label(P, `${fmt(o.v)} m/s, ${fmt(o.a)}°`, A.sx(o.xt), A.sy(o.top) - 8, C.ok, 'center', true); }
      if (has(mx) && has(my)) dot(P, A.sx(mx), A.sy(my), C.err, 7);
      const b = r.best;
      return [(b ? res([['Best match', r.tie.map(o => `${fmt(o.v)} m/s at ${fmt(o.a)}°`).join(' or '), 1], ['Lands at', `x = ${fmt(b.L, 4)} m after ${fmt(b.T)} s`], ['Highest point', `${fmt(b.top)} m at x = ${fmt(b.xt)} m`]]) : note('Click the mark in the graph to find the throw.'))
        + (r.tie.length > 1 ? note('These throws land in the same place. Two angles that add up to 90° have the same range from flat ground. Use the height of the curve to choose: the steeper throw goes higher.') : '')
        + table(['Speed', 'Angle', 'Lands at x', 'Highest point', 'Time'], r.rank.map(o => [`${fmt(o.v)} m/s`, `${fmt(o.a)}°`, `${fmt(o.L, 4)} m`, `${fmt(o.top)} m`, `${fmt(o.T)} s`])), b ? 'ok' : ''];
    },
    down(s, v) { return v.A ? 0 : null; },
    move(s, v, i, px, py) { s.mx = String(Number(Math.max(0, v.A.ix(px)).toFixed(2))); if (s.by !== 'land') s.my = String(Number(Math.max(0, v.A.iy(py)).toFixed(2))); },
    onclick: true,
  };

  // ----- Heating curve -----
  const PHN = { solid: 'solid', liquid: 'liquid', gas: 'gas' };
  pads.heat = {
    id: 'dg-heat', title: 'Heating and cooling curves', height: 380,
    sub: 'T against t with constant heating: which phase each piece is, and the specific and latent heats from the graph.',
    hint: 'Click to add a corner of the curve and drag to move it. Click a corner to remove it.',
    form: s => `<div class="form-grid">${pick('Phase at the start', 'start', s.start, Object.entries(PHN))}${pick('Time in', 'tu', s.tu, [['s', 's'], ['min', 'min'], ['h', 'hours']])}${field('Heating power <i class="m">P</i>', 'P', s.P, 'W', 'if given')}${field('Mass <i class="m">m</i>', 'm', s.m, 'kg', 'if given')}</div>
      <div class="field"><label>Corners, one per line: <code>t, T</code><textarea data-k="ptext" rows="6" spellcheck="false">${esc(s.pts.map(p => p.join(', ')).join('\n'))}</textarea></label></div><div class="btn-row">${btn('clearpts', 'Remove all points')}</div>`,
    set: pads.match.set, act: pads.match.act,
    draw(P, s, v) {
      const r = FIG.heat(s), C = P.col, xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]);
      const [x0, x1] = v.lock?.x || (xs.length > 1 ? [Math.min(0, ...xs), Math.max(...xs) * 1.05] : [0, 10]), [y0, y1] = v.lock?.y || (ys.length > 1 ? range(ys, true, .12) : [0, 10]); v.x = [x0, x1]; v.y = [y0, y1];
      const A = v.A = axes(P, { x0, x1, y0, y1, xn: `t (${s.tu})`, yn: 'T' }), at = p => [A.sx(p[0]), A.sy(p[1])];
      if (r.seg) for (const q of r.seg) { const [a, b] = [at(q.a), at(q.b)]; line(P, [a, b], q.flat ? C.err : C.accent, 3.4); label(P, q.flat ? `${q.from} + ${q.to}` : q.phase, (a[0] + b[0]) / 2 + (q.flat ? 0 : 8), (a[1] + b[1]) / 2 + (q.flat ? -10 : 14), q.flat ? C.err : C.accent, q.flat ? 'center' : 'left', true); }
      else line(P, s.pts.map(at), C.ink);
      v.hit = s.pts.map((p, i) => { const q = at(p); dot(P, ...q, C.ink); label(P, String.fromCharCode(65 + i % 26), q[0] - 4, q[1] - 10, C.ink, 'right', true); return [i, ...q]; });
      if (!r.seg) return [note(r.errors[0]), ''];
      const L = i => String.fromCharCode(65 + i % 26), pure = {};
      r.seg.filter(q => !q.flat).forEach(q => (pure[q.phase] ||= []).push(L(q.i - 1) + L(q.i)));
      const F = r.seg.filter(q => q.flat), sl = r.seg.filter(q => !q.flat);
      return [r.errors.map(e => note(e)).join('') + res([...Object.entries(pure).map(([k, l]) => [`Only ${k}`, l.join(', '), 1]), ...F.map(q => [q.name[0].toUpperCase() + q.name.slice(1), `${L(q.i - 1)}${L(q.i)} at T = ${fmt(q.a[1])}`])])
        + table(['Piece', 'What happens', 'Heat', 'Gives'], r.seg.map(q => [`<b>${L(q.i - 1)}${L(q.i)}</b>`, q.flat ? `${q.name}: ${q.from} and ${q.to} together, T constant` : `only ${q.phase}, T ${q.dT > 0 ? 'rises' : 'falls'}`, has(q.Q) ? `${fmt(q.Q)} J` : 'P·Δt', q.flat ? (has(q.L) ? `L = ${fmt(q.L)} J/kg` : 'L = PΔt/m') : has(q.c) ? `c = ${fmt(q.c)} J/(kg·K)` : 'c = PΔt/(mΔT)']))
        + (sl.length > 1 || F.length > 1 ? note([sl.length > 1 ? `A steeper piece means a smaller specific heat. Here ${sl.slice(1).map(q => `c<sub>${q.phase}</sub>/c<sub>${sl[0].phase}</sub> = ${fmt(sl[0].slope / q.slope)}`).join(', ')}.` : '', F.length > 1 ? `A longer flat piece means a larger latent heat. Here L<sub>${F[1].name}</sub>/L<sub>${F[0].name}</sub> = ${fmt(F[1].dt / F[0].dt)}.` : ''].join(' ')) : ''), r.ok ? 'ok' : 'warn'];
    },
    down: (s, v, px, py) => pads.match.down({ mode: 'curve', pts: s.pts }, v, px, py), move: pads.match.move, up: pads.match.up,
  };

  // ----- Coils and current loops -----
  const CW = [[1, 'Anticlockwise ↺'], [-1, 'Clockwise ↻']];
  pads.loops = {
    id: 'dg-loops', title: 'Coils and current loops', height: 380,
    sub: 'The field between coils on one axis, and the forces on a rectangular loop near a wire or in a field, also while it moves.',
    hint: s => s.mode === 'coils' ? 'Click along the axis to choose the point where you want the field.' : 'Red arrows are the forces on the sides. The blue arrow in the middle is the total force.',
    form(s) {
      const top = pick('Situation', 'mode', s.mode, [['coils', 'Coils or solenoids on one axis'], ['wire', 'Rectangular loop near a long wire'], ['field', 'Rectangular loop in a field']]);
      if (s.mode === 'coils') return `<div class="form-grid">${top}${field('Field at <i class="m">x</i>', 'x', s.x, 'cm')}</div><div class="tbl-wrap"><table class="data-tbl fg-in"><thead><tr><th>Coil</th><th>x (cm)</th><th>Radius (cm)</th><th>I (A)</th><th>Turns</th><th>Seen from the right end</th><th></th></tr></thead><tbody>${s.coils.map((c, i) => `<tr><td><b>${i + 1}</b></td>${['x', 'R', 'I', 'N'].map(k => `<td>${cell(`coils.${i}.${k}`, c[k], `Coil ${i + 1}: ${k}`)}</td>`).join('')}<td><select data-k="coils.${i}.dir" aria-label="Coil ${i + 1}: direction">${opts(CW, c.dir)}</select></td><td>${s.coils.length > 1 ? `<button type="button" class="btn btn-sm" data-fg="del" data-i="${i}" aria-label="Remove coil ${i + 1}">✕</button>` : ''}</td></tr>`).join('')}</tbody></table></div><div class="btn-row">${btn('add', 'Add a coil')}</div>`;
      const q = s.mode, p = s[q];
      return `<div class="form-grid">${top}${pick('Current in the loop', `${q}.cur`, p.cur, CW)}${field('Current in the loop <i class="m">i</i>', `${q}.i`, p.i, 'A')}${field('Width (horizontal sides)', `${q}.w`, p.w, 'cm')}${field('Height (vertical sides)', `${q}.h`, p.h, 'cm')}${field('Turns', `${q}.turns`, p.turns, '', '1')}
      ${q === 'wire' ? `${field('Current in the wire <i class="m">I</i>', 'wire.I', p.I, 'A')}${pick('Direction in the wire', 'wire.Idir', p.Idir, [[1, 'To the right →'], [-1, 'To the left ←']])}${field('Wire to the nearest side', 'wire.d', p.d, 'cm')}`
        : `${field('<i class="m">B</i> at the top side', 'field.Bt', p.Bt, 'T', '0')}${field('<i class="m">B</i> at the bottom side', 'field.Bb', p.Bb, 'T', '0')}${field('<i class="m">B</i> at the left side', 'field.Bl', p.Bl, 'T', '0')}${field('<i class="m">B</i> at the right side', 'field.Br', p.Br, 'T', '0')}${pick('The loop moves', 'field.move', p.move, [['', 'Not at all'], ['up', 'Up'], ['down', 'Down'], ['left', 'Left'], ['right', 'Right']])}${field('Mass of the loop', 'field.m', p.m, 'kg', 'if given')}`}</div>
      ${q === 'field' ? '<p class="mb-note">Write <i class="m">B</i> as positive when it points out of the page (dots) and negative when it points into the page (crosses). A side outside the field has <i class="m">B</i> = 0.</p>' : ''}`;
    },
    act(s, a, i) { if (a === 'add') s.coils.push({ x: '20', R: '5', I: '1', N: '1', dir: 1 }); if (a === 'del') s.coils.splice(i, 1); },
    draw(P, s, v) {
      const { x, w, h, col: C } = P; v.A = null;
      if (s.mode === 'coils') {
        const r = FIG.coils({ x: num(s.x) / 100, coils: s.coils.map(c => ({ ...c, x: num(c.x) / 100, R: num(c.R) / 100 })) }); if (!r.ok) return [note(r.errors[0]), 'warn'];
        const X = r.cs.map(c => c.x * 100), RR = Math.max(...r.cs.map(c => c.R * 100)), x0 = Math.min(...X, r.x * 100 || 0) - RR * 1.4, x1 = Math.max(...X, has(r.x) ? r.x * 100 : -1e9) + RR * 1.4, hh = h * .46;
        const pts = Array.from({ length: 241 }, (_, i) => x0 + (x1 - x0) * i / 240), all = pts.map(q => r.B(q / 100) * 1e6), one = r.cs.map(c => pts.map(q => r.one(c, q / 100) * 1e6)), [y0, y1] = range([...all, ...one.flat()], true, .15);
        x.save(); x.translate(0, h - hh); const A = axes({ ...P, h: hh }, { x0, x1, y0, y1, xn: 'x (cm)', yn: 'B (µT), right is +' });
        one.forEach(o => line(P, o.map((b, i) => [A.sx(pts[i]), A.sy(b)]), C.axis, 1.4, [5, 4])); line(P, all.map((b, i) => [A.sx(pts[i]), A.sy(b)]), C.accent, 2.8);
        if (has(r.x)) dot(P, A.sx(r.x * 100), A.sy(r.at * 1e6), C.err, 6); x.restore(); v.A = A;
        const cy = (h - hh) / 2, sc = Math.min((h - hh) * .33 / RR, 1e9); arrow(x, A.l, cy, w - 10, cy, C.axis, 1.4); label(P, 'x', w - 16, cy - 8, C.axis);
        r.cs.forEach((c, i) => {
          const cx = A.sx(c.x * 100), ry = Math.max(16, c.R * 100 * sc), rx = ry * .32; x.save(); x.strokeStyle = C.ink; x.lineWidth = 3;
          x.setLineDash([5, 4]); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, Math.PI / 2, Math.PI * 1.5); x.stroke(); x.setLineDash([]); x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2); x.stroke(); x.restore();
          // The full-drawn half is in front. Anticlockwise seen from the right end runs down on that side.
          arrow(x, cx + rx, cy - c.dir * 11, cx + rx, cy + c.dir * 11, C.warn, 3, 11); arrow(x, cx, cy, cx + c.dir * 34, cy, C.err, 3, 10); label(P, `${i + 1}`, cx, cy - ry - 7, C.ink, 'center', true);
        });
        if (has(r.x)) dot(P, A.sx(r.x * 100), cy, C.err, 6);
        return [res([['Direction there', Math.abs(r.at) < 1e-6 * Math.max(...r.each.map(Math.abs)) ? 'the fields cancel: B = 0' : r.at > 0 ? 'to the right (+x)' : r.at < 0 ? 'to the left (−x)' : '?', 1], ['Size', `${fmt(Math.abs(r.at) * 1e6)} µT`], ...r.each.map((b, i) => [`From coil ${i + 1}`, `${b > 0 ? '→' : '←'} ${fmt(Math.abs(b) * 1e6)} µT`])])
          + note(r.same ? 'All currents run the same way, so the fields point the same way everywhere on the axis. They add up for any sizes of the currents.' : `The currents run opposite ways, so on the axis the fields point against each other. Which one wins depends on the sizes of the currents${r.cs.length === 2 ? '. Exactly in the middle of two equal coils, the one with the largest N·I wins, and the field is zero only if they are equal' : ''}.`)
          + '<p class="mb-note">Right hand: curl your fingers along the current, and your thumb points along the field inside the coil. The full line is the half of the coil in front.</p>', 'ok'];
      }
      const wire = s.mode === 'wire', q = s[s.mode], cm = k => num(q[k]) / 100, r = FIG.loop({ ...q, kind: s.mode, w: cm('w'), h: cm('h'), d: cm('d') }); if (!r.ok) return [note(r.errors[0]), 'warn'];
      const W = num(q.w), H = num(q.h), D = wire ? num(q.d) : 0, sc = Math.min((w - 190) / W, (h - 150) / (H + D)), bw = Math.max(50, W * sc), bh = Math.max(44, H * sc), dd = wire ? Math.max(26, D * sc) : 0, lx = (w - bw) / 2, ty = (h - bh - dd) / 2, cu = +q.cur;
      const sym = (px, py, B, a = .75) => { if (!B) return; x.save(); x.globalAlpha = a; x.strokeStyle = x.fillStyle = C.accent; x.lineWidth = 1.5; if (B > 0) { x.beginPath(); x.arc(px, py, 2.6, 0, 7); x.fill(); } else { x.beginPath(); x.moveTo(px - 4, py - 4); x.lineTo(px + 4, py + 4); x.moveTo(px + 4, py - 4); x.lineTo(px - 4, py + 4); x.stroke(); } x.restore(); };
      const T = r.S, mid = { top: [lx + bw / 2, ty, 0, 1], bottom: [lx + bw / 2, ty + bh, 0, -1], left: [lx, ty + bh / 2, 1, 0], right: [lx + bw, ty + bh / 2, -1, 0] };
      for (const [k, [mx, my, ix, iy]] of Object.entries(mid)) for (let j = -2; j <= 2; j++) { const hor = k === 'top' || k === 'bottom'; sym(mx + (hor ? j * bw / 5.2 : ix * 14), my + (hor ? iy * 14 : j * bh / 5.6), T[k].B); if (!wire || k !== 'bottom') sym(mx + (hor ? j * bw / 5.2 : -ix * 14), my + (hor ? -iy * 14 : j * bh / 5.6), T[k].B); }
      x.strokeStyle = C.ink; x.lineWidth = 3; x.strokeRect(lx, ty, bw, bh);
      const cur = (px, py, dx, dy) => arrow(x, px - dx * 9, py - dy * 9, px + dx * 9, py + dy * 9, C.warn, 3.4, 13);
      cur(lx + bw * .22, ty, -cu, 0); cur(lx + bw * .22, ty + bh, cu, 0); cur(lx, ty + bh * .22, 0, cu); cur(lx + bw, ty + bh * .22, 0, -cu); label(P, 'i', lx + bw * .22, ty - 10, C.warn, 'center', true);
      const Fm = Math.max(...Object.values(T).map(f => Math.hypot(f.fx, f.fy)), 1e-300);
      for (const [k, [mx, my]] of Object.entries(mid)) { const f = T[k], m = Math.hypot(f.fx, f.fy); if (m < 1e-9 * Fm) continue; const l = 18 + 34 * m / Fm; arrow(x, mx, my, mx + f.fx / m * l, my - f.fy / m * l, C.err, 3, 11); }
      const net = Math.hypot(r.fx, r.fy) > 1e-6 * Fm, name = f => Math.abs(f.fx) + Math.abs(f.fy) < 1e-9 * Fm ? '0' : Math.abs(f.fx) > Math.abs(f.fy) * 1e3 ? (f.fx > 0 ? '→ right' : '← left') : Math.abs(f.fy) > Math.abs(f.fx) * 1e3 ? (f.fy > 0 ? '↑ up' : '↓ down') : `${f.fx > 0 ? 'right' : 'left'} and ${f.fy > 0 ? 'up' : 'down'}`;
      if (net) { const m = Math.hypot(r.fx, r.fy); arrow(x, lx + bw / 2 - r.fx / m * 16, ty + bh / 2 + r.fy / m * 16, lx + bw / 2 + r.fx / m * 20, ty + bh / 2 - r.fy / m * 20, C.accent, 5, 16); }
      if (wire) { const yy = ty + bh + dd, d = +q.Idir; x.strokeStyle = C.ink; x.lineWidth = 4; x.beginPath(); x.moveTo(20, yy); x.lineTo(w - 20, yy); x.stroke(); arrow(x, w * .8 - d * 14, yy, w * .8 + d * 14, yy, C.warn, 4, 16); label(P, 'I', w * .8, yy - 12, C.warn, 'center', true); }
      if (q.move) { const [a, b] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[q.move]; arrow(x, 34 - a * 16, 40 - b * 16, 34 + a * 16, 40 + b * 16, C.ok, 4, 13); label(P, 'moves', 56, 44, C.ok); }
      let o = res([['Total force on the loop', net ? `${name(r)}, ${fmt(Math.hypot(r.fx, r.fy))} N` : 'zero: the sides cancel', 1], ...(has(r.ay) && s.mode === 'field' ? [['Acceleration with gravity', `${fmt(Math.abs(r.ay))} m/s² ${r.ay > 0 ? 'up' : 'down'}`]] : [])])
        + table(['Side', 'B there', 'Force on it'], Object.entries(T).map(([k, f]) => [k, f.B ? `${fmt(Math.abs(f.B))} T ${f.B > 0 ? 'out ⊙' : 'in ⊗'}` : 'none', f.B ? `${name(f)}, ${fmt(Math.hypot(f.fx, f.fy))} N` : '0']));
      if (wire) o += note(`The side next to the wire decides, because the field is strongest there. Its current runs ${cu === +q.Idir ? 'the same way as the wire, so the loop is attracted' : 'against the wire, so the loop is pushed away'}. The two short sides cancel.`);
      else o += note('F = i·L·B on each side. Opposite sides pull opposite ways, so in a uniform field that covers the whole loop the total is zero. Only a difference in <i class="m">B</i> between two sides gives a force.');
      if (q.move && r.dPhi !== undefined && !wire) o += r.ind ? note(`<b>While it moves ${q.move}:</b> the flux ${T.top.B + T.bottom.B + T.left.B + T.right.B > 0 ? 'out of' : 'into'} the page gets ${r.dPhi * (T.top.B + T.bottom.B + T.left.B + T.right.B) > 0 ? 'larger' : 'smaller'}. By Lenz's law, the induced current runs <b>${r.ind > 0 ? 'anticlockwise' : 'clockwise'}</b>, so the current already in the loop gets <b>${r.grow > 0 ? 'larger' : 'smaller'}</b>.`) : note(`<b>While it moves ${q.move}:</b> the flux stays the same, so no current is induced.`);
      if (has(r.ay) && s.mode === 'field') o += note(r.fy > 0 ? 'The magnetic force points up, so the loop falls slower than g (or rises).' : r.fy < 0 ? 'The magnetic force points down, so the loop falls faster than g.' : 'No magnetic force up or down, so the loop falls with g.');
      return [o, 'ok'];
    },
    down(s, v) { return s.mode === 'coils' && v.A ? 0 : null; }, move(s, v, i, px) { s.x = String(Number(v.A.ix(px).toFixed(1))); }, onclick: true,
  };

  // ----- Stacked boxes -----
  const FC = { gravity: 'err', 'normal force': 'accent', friction: 'warn', pull: 'ok' };
  pads.stack = {
    id: 'dg-stack', title: 'Stacked boxes', height: 400,
    sub: 'Boxes on top of each other with a horizontal pull. Counts the forces on every box, or finds which surfaces slide and the accelerations.',
    hint: 'Each box is drawn on its own with all the forces on it.',
    form: s => `<div class="form-grid">${pick('What do you need?', 'mode', s.mode, [['count', 'Count the forces'], ['slip', 'Find out what slides, with numbers']])}${s.mode === 'count' ? pick('The boxes', 'still', s.still ? '1' : '', [['', 'speed up together'], ['1', 'stand still or move at constant speed']]) : ''}</div>
      <div class="tbl-wrap"><table class="data-tbl fg-in"><thead><tr><th>Box, from the top</th>${s.mode === 'slip' ? '<th>m (kg)</th><th>Pull (N, right is +)</th>' : '<th>Pulled?</th>'}<th>Surface under it</th>${s.mode === 'slip' ? '<th>μ<sub>s</sub></th><th>μ<sub>k</sub></th>' : ''}<th></th></tr></thead><tbody>${s.box.map((b, i) => `<tr><td>${cell(`box.${i}.n`, b.n, 'Name')}</td>${s.mode === 'slip' ? `<td>${cell(`box.${i}.m`, b.m, 'Mass')}</td><td>${cell(`box.${i}.F`, b.F, 'Pull')}</td>` : `<td><select data-k="box.${i}.F" aria-label="Pull on ${esc(b.n)}">${opts([['', 'No'], ['1', 'To the right →'], ['-1', '← To the left']], num(b.F) > 0 ? '1' : num(b.F) < 0 ? '-1' : '')}</select></td>`}<td><select data-k="box.${i}.rough" aria-label="Surface under ${esc(b.n)}">${opts([['1', 'Rough'], ['', 'Smooth']], b.rough ? '1' : '')}</select></td>${s.mode === 'slip' ? (b.rough ? `<td>${cell(`box.${i}.mus`, b.mus, 'μs')}</td><td>${cell(`box.${i}.muk`, b.muk, 'μk')}</td>` : '<td></td><td></td>') : ''}<td>${s.box.length > 1 ? `<button type="button" class="btn btn-sm" data-fg="del" data-i="${i}" aria-label="Remove ${esc(b.n)}">✕</button>` : ''}</td></tr>`).join('')}</tbody></table></div><div class="btn-row">${s.box.length < 4 ? btn('add', 'Add a box at the bottom') : ''}</div>`,
    act(s, a, i) { if (a === 'add') s.box.push({ n: `Box ${s.box.length + 1}`, m: '1', F: '', rough: '1', mus: '', muk: '' }); if (a === 'del') s.box.splice(i, 1); },
    draw(P, s) {
      const { x, w, h, col: C } = P, r = FIG.stack(s), n = s.box.length, cw = w / n, bw = Math.min(84, cw * .36), bh = Math.min(64, h * .17), cy = h * .5;
      s.box.forEach((b, i) => {
        const cx = cw * (i + .5); x.fillStyle = C.fill; x.strokeStyle = C.ink; x.lineWidth = 2; x.fillRect(cx - bw / 2, cy - bh / 2, bw, bh); x.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh); label(P, b.n, cx, 18, C.ink, 'center', true);
        if (i) line(P, [[cw * i, 30], [cw * i, h - 10]], C.grid, 1.5);
        const f = r.forces?.[i] || []; if (r.count) label(P, `${f.length} forces`, cx, h - 8, C.ink, 'center', true);
        for (const d of ['up', 'down', 'left', 'right']) {
          const l = f.filter(q => q.d === d);
          l.forEach((q, j) => {
            const c = C[FC[q.t]], len = (d === 'up' || d === 'down' ? h * .2 : Math.min(cw * .27, 80)), off = (j - (l.length - 1) / 2) * (d === 'up' || d === 'down' ? bw * .42 : bh * .5), t = { gravity: 'mg', 'normal force': 'n', friction: 'f', pull: 'F' }[q.t];
            // friction and normal forces act at the surface they come from
            if (d === 'up') { arrow(x, cx + off, cy + bh / 2, cx + off, cy + bh / 2 - bh - len * .7, c, 2.6); label(P, t, cx + off + 6, cy - bh / 2 - len * .7 + 10, c, 'left', true); }
            else if (d === 'down') { const y0 = q.t === 'gravity' ? cy : cy - bh / 2, y1 = q.t === 'gravity' ? cy + bh / 2 + len : cy - bh / 2 + 6; if (q.t === 'gravity') arrow(x, cx + off, y0, cx + off, y1, c, 2.6); else arrow(x, cx + off, cy - bh / 2 - len * .8, cx + off, y1, c, 2.6); label(P, t, cx + off + 6, q.t === 'gravity' ? y1 - 4 : cy - bh / 2 - len * .8 + 10, c, 'left', true); }
            else { const g = d === 'right' ? 1 : -1, by = q.t === 'friction' ? (i && q.by === s.box[i - 1].n ? cy - bh / 2 + 6 : cy + bh / 2 - 6) : cy, xs = cx + g * bw / 2; arrow(x, xs, by, xs + g * len, by, c, 2.6); label(P, t, xs + g * len * .5, by - 6, c, 'center', true); }
          });
        }
      });
      let o = r.errors.map(e => note(e)).join('');
      if (r.a) {
        const same = r.slide.slice(0, -1).every(q => !q), nm = i => i < n ? esc(s.box[i].n) : 'the floor';
        o += res([[`What happens`, same ? (r.slide[n - 1] ? 'all boxes slide together' : 'nothing moves') : `${r.slide.map((q, i) => q && i < n - 1 ? `${nm(i)} slides on ${nm(i + 1)}` : '').filter(Boolean).join(', ')}`, 1], ...r.a.map((a, i) => [`a of ${nm(i)}`, `${fmt(Math.abs(a))} m/s²${Math.abs(a) < 1e-9 ? '' : a > 0 ? ' →' : ' ←'}`]), ...(n > 1 ? [['a of the common centre of mass', `${fmt(Math.abs(r.acm))} m/s²`, 1]] : [])]);
        o += table(['Surface', 'Normal force', 'Friction', 'Largest static friction'], r.f.map((f, i) => [`${nm(i)} on ${nm(i + 1)}`, `${fmt(r.N[i])} N`, Math.abs(f) < 1e-9 ? 'none' : `${fmt(Math.abs(f))} N, ${r.slide[i] ? 'kinetic (slides)' : 'static (holds)'}`, `${fmt(r.us[i] * r.N[i])} N`]));
        if (n > 1) o += note('The centre of mass only feels the outside forces: a<sub>cm</sub> = (pull + friction from the floor) / total mass. The friction between the boxes cancels.');
      }
      if (r.count) o += r.forces.map((f, i) => `<p><b>${esc(s.box[i].n)}: ${f.length} force${f.length === 1 ? '' : 's'}</b><br>${f.map(q => `${q.t} ${DIR[q.d]} from ${esc(q.by)}${has(q.v) ? ` (${fmt(q.v)} N)` : ''}`).join(', ')}</p>`).join('');
      return [o + note('Count one gravity, one normal force for each surface it touches, one friction for each rough surface that drags or holds it, and one for each pull. Leave out "ma": it is the result, not a force.'), r.ok ? 'ok' : 'warn'];
    },
  };

  // ---------- Build the sketchpads ----------
  const els = {}, view = {}, draws = {};
  for (const [k, pad] of Object.entries(pads)) {
    const el = root.querySelector('#' + pad.id), ex = data.examples[k] || [];
    els[k] = el; view[k] = {};
    if (!S[k]) S[k] = copy(ex[0].scene);
    el.innerHTML = `<div class="card mb fg">
  <div class="card-head"><h2 class="card-title">${pad.title}</h2><span class="card-sub">${pad.sub}</span></div>
  <div class="btn-row mb-presets"><span>Examples:</span>${ex.map((e, i) => `<button type="button" class="btn btn-sm" data-example="${k}:${i}">${esc(e.name)}</button>`).join('')}</div>
  <div class="diag-split"><div class="fg-pic"><canvas class="diag-canvas${pad.down ? ' interactive' : ''}" style="height:${pad.height}px" role="img" aria-label="${esc(pad.title)}"></canvas><p class="mb-hint"></p></div>
  <div><div class="fg-form"></div><div class="out-box" role="status"></div></div></div>
</div>`;
    const cv = el.querySelector('canvas'), out = el.querySelector('.out-box'), formEl = el.querySelector('.fg-form');
    pad.render = () => { formEl.innerHTML = pad.form(S[k]); el.querySelector('.mb-hint').textContent = typeof pad.hint === 'function' ? pad.hint(S[k]) : pad.hint; };
    const draw = () => {
      let r; try { r = pad.draw(prep(cv), S[k], view[k]); } catch (e) { console.warn(e); r = [note('This drawing can\'t be worked out from these numbers.'), 'warn']; }
      out.className = 'out-box' + (r[1] ? ' ' + r[1] : ''); out.innerHTML = r[0]; save();
    };
    draws[k] = draw;
    const set = (t) => {
      const key = t.dataset.k, v = t.value; if (pad.set?.(S[k], key, v)) return;
      const p = key.split('.'); let o = S[k]; while (p.length > 1) o = o[p.shift()]; o[p[0]] = v;
    };
    el.addEventListener('input', e => { if (e.target.matches('[data-k]') && e.target.tagName !== 'SELECT') set(e.target); }); // diagrams.js redraws
    el.addEventListener('change', e => { if (e.target.matches('select[data-k]')) { const at = e.target.dataset.k; set(e.target); pad.render(); formEl.querySelector(`[data-k="${at}"]`)?.focus(); draw(); } else if (e.target.matches('[data-k]')) draw(); });
    el.addEventListener('click', e => { const b = e.target.closest('[data-fg]'); if (b) { pad.act?.(S[k], b.dataset.fg, +b.dataset.i); pad.render(); draw(); } });
    if (pad.down) {
      let i = null, moved = false, from; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      cv.addEventListener('pointerdown', e => { const p = at(e); i = pad.down(S[k], view[k], ...p); if (i === null) return; from = p; moved = false; cv.setPointerCapture(e.pointerId); e.preventDefault(); if (pad.onclick) { pad.move(S[k], view[k], i, ...p); pad.render(); } draw(); });
      cv.addEventListener('pointermove', e => { if (i === null) return; const p = at(e); if (!moved && Math.hypot(p[0] - from[0], p[1] - from[1]) < 4) return; moved = true; pad.move(S[k], view[k], i, ...p); pad.render(); draw(); });
      const end = () => { if (i === null) return; pad.up?.(S[k], view[k], i, moved); i = null; view[k].lock = null; pad.render(); draw(); };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      cv.style.touchAction = 'none';
    }
    try { pad.render(); } catch { S[k] = copy(ex[0].scene); pad.render(); } // saved by an older version
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-example]'); if (!b) return;
    const [k, i] = b.dataset.example.split(':'); S[k] = copy(data.examples[k][i].scene); view[k] = {}; pads[k].render(); draws[k]();
  });

  // ---------- How to read a figure ----------
  const g = data.guide, read = root.querySelector('#dg-read'), nr = Object.fromEntries([...root.closest('.dg').querySelectorAll('.dg-tabs button')].map(b => [b.dataset.pane, b.textContent.replace(/^\d+/, '')]));
  read.innerHTML = `<div class="card fg">
  <div class="card-head"><h2 class="card-title">How to read a figure</h2><span class="card-sub">Find the figure that looks like the one in your question. Each has steps, traps and the past questions that used it.</span></div>
  <details class="fg-first" open><summary>What to do with any figure</summary><ol>${g.first.map(t => `<li>${t}</li>`).join('')}</ol></details>
  <details class="fg-first"><summary>What the slope and the area mean</summary>${table(['Graph', 'Slope', 'Area under it'], g.axes)}</details>
  <div class="field fg-search"><label>Search the figures<input type="search" placeholder="e.g. pV, slope, loop, graf, kredsproces" autocomplete="off" spellcheck="false"></label></div>
  <div class="fg-cats" role="group" aria-label="Topic">${['All', ...new Set(g.figures.map(q => q.cat))].map((c, i) => `<button type="button" class="btn btn-sm" data-cat="${esc(c)}" aria-pressed="${!i}">${esc(c)}</button>`).join('')}</div>
  <div class="fg-list">${g.figures.map((q, i) => `<details data-n="${i}"><summary><b>${q.title}</b><span>${q.look}</span></summary>
    <h4>Steps</h4><ol>${q.steps.map(t => `<li>${t}</li>`).join('')}</ol>${q.traps ? `<h4>Traps</h4><ul>${q.traps.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
    ${q.exams ? `<p><b>Past questions:</b> ${q.exams}</p>` : ''}
    ${q.open ? `<div class="btn-row">${q.open.map(([pane, t, e]) => `<button type="button" class="btn btn-sm" data-goto="${pane}"${e ? ` data-example="${e}"` : ''}>${t || `Open ${esc(nr[pane] || pane)}`}</button>`).join('')}</div>` : ''}</details>`).join('')}</div>
  <p class="fg-none" hidden>No figure matches. Try another word, or read "What to do with any figure" above.</p>
</div>`;
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), text = g.figures.map(q => plain([q.title, q.look, q.words, q.cat, ...q.steps, ...(q.traps || []), q.exams].join(' ').replace(/<[^>]+>/g, '')));
  let cat = 'All'; const box = read.querySelector('[type=search]');
  const filter = () => {
    const w = plain(box.value).split(/\s+/).filter(Boolean); let n = 0;
    read.querySelectorAll('[data-n]').forEach(d => { const i = +d.dataset.n, on = (cat === 'All' || g.figures[i].cat === cat) && w.every(t => text[i].includes(t)); d.hidden = !on; n += on; });
    read.querySelector('.fg-none').hidden = n > 0;
  };
  box.addEventListener('input', filter);
  read.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (!b) return; cat = b.dataset.cat; read.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); filter(); });

  return { draw: Object.fromEntries(Object.entries(pads).map(([k, p]) => [p.id, draws[k]])) };
};
