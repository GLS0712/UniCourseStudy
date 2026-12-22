// The Graph builder of the Diagram Studio: choose the axes, draw a graph of straight pieces, add what else is known, and
// read every quantity it gives at any place. graph-engine.js (GRAPH) does the maths; this file is the drawing, the
// fields and the values. It writes numbers with MECH.fmtPm (mechanics-engine.js).
//
//   GraphBuilder(el, {colors, presets})  fills el and returns {draw}
//     colors   the Diagram Studio's canvas colours
//     presets  [{name, scene, ...}]: the example buttons (in the course's data file). The scene is described in
//              graph-engine.js, plus t (the place to read at) and t1 (changes are counted from there), as typed.
// The graph is saved in the browser (localStorage), so it is still there next time.
const GraphBuilder = (el, { colors, presets }) => {
  const STORE = 'ucs:graph', PAD = { l: 62, r: 18, t: 18, b: 44 }, SUB = 128;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const copy = o => JSON.parse(JSON.stringify(o));
  const show = GRAPH.show, clean = v => Number(v.toPrecision(10));
  const HINT = {
    draw: 'Click to add a point, drag a point to move it. The points are joined by straight lines. Two points above each other make a jump.',
    read: 'Move over the graph to read the values there. Click to stay at that place.',
    delete: 'Click a point to remove it.',
  };

  let scene, tool = 'read', sel = -1, drag = false, pin = false, hover = null, ghost = null, res, last = '', bad = [];
  const undo = [];
  try { scene = JSON.parse(localStorage.getItem(STORE)); } catch {}
  if (!scene?.x || !scene.y || !Array.isArray(scene.pts)) scene = copy(presets[0].scene);

  el.innerHTML = `<div class="card mb gb">
  <div class="card-head">
    <h2 class="card-title">Graph builder</h2>
    <span class="card-sub">Choose the axes, draw the graph and add what else you know. You get the value, slope and area, and what they mean, at any place.</span>
  </div>
  <div class="btn-row mb-presets"><span>Examples:</span>${presets.map((p, i) => `<button type="button" class="btn btn-sm" data-gb="preset" data-i="${i}">${esc(p.name)}</button>`).join('')}</div>
  <div class="diag-split">
    <div>
      <div class="gb-bar">
        <div class="mb-tools" role="group" aria-label="Tools">${[['draw', 'Draw points'], ['read', 'Read values'], ['delete', 'Delete points']].map(([k, n]) => `<button type="button" data-gb="tool" data-k="${k}">${n}</button>`).join('')}</div>
        <button type="button" class="btn btn-sm" data-gb="fit">Fit axes to the points</button>
        <button type="button" class="btn btn-sm" data-gb="undo">Undo</button>
        <button type="button" class="btn btn-sm" data-gb="clear">Clear</button>
      </div>
      <canvas class="diag-canvas gb-main" tabindex="0" role="img" aria-label="The graph"></canvas>
      <p class="mb-hint"></p>
      <canvas class="diag-canvas gb-sub" role="img" aria-label="The curves that follow from the graph"></canvas>
      <details class="gb-list">
        <summary>Points as a list</summary>
        <div class="field"><label>One point per line: <code>x, y</code> or <code>x, y, ± y</code><textarea rows="6" spellcheck="false" data-gb-points></textarea></label></div>
        <p class="mb-note gb-bad" role="status"></p>
      </details>
    </div>
    <div>
      <div class="gb-axes"></div>
      <div class="gb-known"></div>
      <div class="gb-at"></div>
      <div class="gb-out"></div>
    </div>
  </div>
</div>`;
  const q = s => el.querySelector(s), main = q('.gb-main'), sub = q('.gb-sub'), list = q('[data-gb-points]');
  const sym = s => s.length > 1 ? esc(s) : `<i>${esc(s)}</i>`;
  const field = (label, k, v, ph = '', unit = '') => `<div class="field"><label>${label}${unit ? ` <span class="unit">${esc(unit)}</span>` : ''}<input data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false"></label></div>`;
  const options = (l, v) => l.map(([a, b]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(b)}</option>`).join('');
  const menu = (label, k, v, l) => `<div class="field"><label>${label}<select data-k="${k}">${options(l, v)}</select></label></div>`;

  // ---------- Fields ----------
  const xName = () => GRAPH.info(scene.x, 'x')[0];
  const withX = v => esc(`${show(v)}${scene.x.unit ? '\u00a0' + scene.x.unit : ''}`);     // v in the axis' unit
  const canKnow = o => !o.base && !o.since && (o.n > 0 || o.n === 'c' || o.as);
  function fields() {
    const a = document.activeElement, key = a && el.contains(a) && a.dataset.k;
    const axis = (s, name, ids) => {
      const ax = scene[s], own = ax.q === 'own', units = own ? [] : Object.keys(GRAPH.Q[ax.q][2]);
      return `<fieldset><legend>${name}</legend><div class="gb-axis">
        ${menu('Quantity', s + '.q', ax.q, ids.map(id => [id, id === 'own' ? 'Something else' : `${GRAPH.Q[id][1]} ${GRAPH.Q[id][0]}`]))}
        ${own ? field('Name', s + '.name', ax.name, s) + field('Unit', s + '.unit', ax.unit, 'none') : menu('Unit', s + '.unit', ax.unit, units.map(u => [u, u]))}
        ${field('From', s + '.min', ax.min)}${field('To', s + '.max', ax.max)}${field('Grid step', s + '.step', ax.step, 'auto')}
        ${field('± on reading', s === 'x' ? 'ux' : 'uy', s === 'x' ? scene.ux : scene.uy, 'none')}</div></fieldset>`;
    };
    q('.gb-axes').innerHTML = axis('y', 'Vertical axis', GRAPH.Y) + axis('x', 'Horizontal axis', GRAPH.X);
    const qs = GRAPH.quantities(scene), can = qs.filter(canKnow), pars = [...new Set(qs.flatMap(o => o.needs || []))];
    const rows = scene.known.map((k, i) => `<div class="gb-row">
        <select data-k="known.${i}.q" aria-label="Known quantity">${options(can.map(o => [o.id, o.sym]), k.q)}</select>
        <span>at <span class="m">${sym(xName())}</span> =</span><input data-k="known.${i}.at" value="${esc(k.at)}" aria-label="Where it is known" placeholder="${esc(scene.x.unit)}" autocomplete="off">
        <span>is</span><input data-k="known.${i}.v" value="${esc(k.v)}" aria-label="Known value" autocomplete="off">
        <span>±</span><input data-k="known.${i}.u" value="${esc(k.u)}" aria-label="± on the known value" autocomplete="off">
        <span class="mb-unit">${esc(can.find(o => o.id === k.q)?.unit)}</span>
        <button type="button" class="btn btn-sm" data-gb="forget" data-i="${i}" aria-label="Remove this known value">✕</button></div>`).join('');
    q('.gb-known').innerHTML = `<h3>Also known</h3>
      ${can.length ? `${rows}<button type="button" class="btn btn-sm" data-gb="know">+ Add a known value</button>` : '<p class="mb-note">These axes need no known value.</p>'}
      ${pars.length ? `<div class="gb-pars">${pars.map(p => { const P = GRAPH.PARS[p], v = scene.par[p] || {}; return `<div class="gb-row"><label>${P[1]} <span class="m">${sym(P[0])}</span> = <input data-k="par.${p}.v" value="${esc(v.v)}" placeholder="${GRAPH.DEFAULT_PAR[p] || 'if known'}" autocomplete="off"></label><span>±</span><input data-k="par.${p}.u" value="${esc(v.u)}" aria-label="± on ${P[1].toLowerCase()}" autocomplete="off"><span class="mb-unit">${Object.keys(P[2])[0]}</span></div>`; }).join('')}</div>` : ''}`;
    q('.gb-at').innerHTML = `<h3>Values</h3><div class="form-grid">${field(`At <span class="m">${sym(xName())}</span> =`, 't', scene.t, '', scene.x.unit)}${field(`Change counted from <span class="m">${sym(xName())}</span> =`, 't1', scene.t1, 'auto', scene.x.unit)}</div>`;
    if (key) q(`[data-k="${CSS.escape(key)}"]`)?.focus();
  }

  // ---------- Where to read ----------
  const readX = s => { const r = GRAPH.info(scene.x, 'x'); return GRAPH.num(s, r[2], scene.x.unit); };     // SI
  function place() {                         // {x, x1}: read at x; changes are counted from x1
    const x = hover !== null ? hover * res.fx : readX(scene.t);
    let x1 = readX(scene.t1);
    if (x1 === null && res.ok) {
      const k = res.used.find(k => k.o.n === 1 || k.o.as) || res.used[0];
      x1 = k && Math.abs(k.at - x) > 1e-9 * (res.hi - res.lo) ? k.at : res.lo;
    }
    return { x, x1 };
  }

  // ---------- Drawing ----------
  const mouse = (c, e) => { const r = c.getBoundingClientRect(), z = r.width ? c.offsetWidth / r.width : 1; return [(e.clientX - r.left) * z - c.clientLeft, (e.clientY - r.top) * z - c.clientTop]; };
  function start(c) {
    const w = c.clientWidth, h = c.clientHeight, dpr = window.devicePixelRatio || 1, ctx = c.getContext('2d');
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineJoin = ctx.lineCap = 'round';
    return { ctx, w, h };
  }
  const text = (ctx, s, x, y, c, al = 'center', font = '13px Figtree, system-ui, sans-serif', base = 'middle') => { ctx.font = font; ctx.textAlign = al; ctx.textBaseline = base; ctx.fillStyle = c; ctx.fillText(s, x, y); };
  const line = (ctx, x1, y1, x2, y2, c, w = 1) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const chip = (ctx, s, x, y, w, col, c) => {  // a small label that stays inside the canvas
    ctx.font = '600 13px Figtree, system-ui, sans-serif';
    const L = ctx.measureText(s).width + 12; x = Math.max(PAD.l + 2, Math.min(w - PAD.r - L, x));
    ctx.fillStyle = col.bg; ctx.fillRect(x, y - 10, L, 20); ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.strokeRect(x, y - 10, L, 20);
    text(ctx, s, x + 6, y + 1, col.ink, 'left', ctx.font);
  };
  const ticks = r => { const l = []; for (let i = Math.ceil(r.a / r.step - 1e-9); i * r.step <= r.b + 1e-9 * r.step; i++) l.push(clean(i * r.step)); return l; };
  const label = ax => { const i = GRAPH.info(ax, ax === scene.x ? 'x' : 'y'); return i[0] + (ax.unit ? ` (${ax.unit})` : ''); };
  let map = null;                            // from the axes' units to pixels on the main canvas
  function paint() {
    const { ctx, w, h } = start(main), col = colors(), rx = GRAPH.range(scene.x, 'x'), ry = GRAPH.range(scene.y, 'y');
    ctx.fillStyle = col.bg; ctx.fillRect(0, 0, w, h);
    map = null;
    if (!rx || !ry) { text(ctx, 'Give each axis a “from” and a larger “to”', w / 2, h / 2, col.axis); return; }
    const L = PAD.l, R = w - PAD.r, T = PAD.t, B = h - PAD.b;
    const X = v => L + (v - rx.a) / (rx.b - rx.a) * (R - L), Y = v => B - (v - ry.a) / (ry.b - ry.a) * (B - T);
    map = { X, Y, rx, ry, x: p => rx.a + (p - L) / (R - L) * (rx.b - rx.a), y: p => ry.a + (B - p) / (B - T) * (ry.b - ry.a), L, R, T, B };
    // small squares, grid lines, numbers
    ctx.globalAlpha = 0.4;
    for (const [r, f] of [[rx, v => line(ctx, X(v), T, X(v), B, col.grid)], [ry, v => line(ctx, L, Y(v), R, Y(v), col.grid)]])
      if ((r.b - r.a) / r.snap < 90) for (const v of ticks({ ...r, step: r.snap })) f(v);
    ctx.globalAlpha = 1;
    for (const v of ticks(rx)) { line(ctx, X(v), T, X(v), B, col.grid, 1.4); text(ctx, show(v), X(v), B + 14, col.axis); }
    for (const v of ticks(ry)) { line(ctx, L, Y(v), R, Y(v), col.grid, 1.4); text(ctx, show(v), L - 8, Y(v), col.axis, 'right'); }
    if (ry.a < 0 && ry.b > 0) line(ctx, L, Y(0), R, Y(0), col.axis, 1.6);
    ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6; ctx.strokeRect(L, T, R - L, B - T);
    text(ctx, label(scene.x), (L + R) / 2, h - 13, col.ink, 'center', '600 14px Figtree, system-ui, sans-serif');
    ctx.save(); ctx.translate(13, (T + B) / 2); ctx.rotate(-Math.PI / 2); text(ctx, label(scene.y), 0, 0, col.ink, 'center', '600 14px Figtree, system-ui, sans-serif'); ctx.restore();

    const pts = scene.pts, { x, x1 } = place(), fx = res.fx, fy = res.qs[0].f;
    ctx.save(); ctx.beginPath(); ctx.rect(L - 7, T - 7, R - L + 14, B - T + 14); ctx.clip();
    if (res.ok && x !== null && x1 !== null) {        // the area that the changes come from
      ctx.fillStyle = col.accent; ctx.globalAlpha = 0.16;
      const base = Y(Math.max(ry.a, Math.min(ry.b, 0)));
      for (const p of res.pieces(Math.min(x, x1), Math.max(x, x1))) { ctx.beginPath(); ctx.moveTo(X(p.x1 / fx), base); ctx.lineTo(X(p.x1 / fx), Y(p.y1 / fy)); ctx.lineTo(X(p.x2 / fx), Y(p.y2 / fy)); ctx.lineTo(X(p.x2 / fx), base); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = col.accent; ctx.lineWidth = 2.6; ctx.beginPath();
    pts.forEach((p, i) => ctx[i ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]))); ctx.stroke();
    const U = GRAPH.num(scene.uy) || 0, pct = /%/.test(scene.uy || '') && GRAPH.num(scene.uy.replace('%', ''));
    pts.forEach((p, i) => {
      const u = p[2] ?? (pct ? Math.abs(p[1]) * pct / 100 : U);
      if (u > 0) line(ctx, X(p[0]), Y(p[1] - u), X(p[0]), Y(p[1] + u), col.ink, 1.4);
      ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), i === sel ? 7 : tool === 'read' ? 3.5 : 5, 0, 7);
      ctx.fillStyle = i === sel ? col.warn : col.accent; ctx.fill(); if (tool !== 'read') { ctx.strokeStyle = col.bg; ctx.lineWidth = 1.5; ctx.stroke(); }
    });
    ctx.restore();
    if (!pts.length) text(ctx, tool === 'draw' ? 'Click here to place the first point' : 'Choose “Draw points” and click here', (L + R) / 2, (T + B) / 2, col.axis, 'center', '16px Figtree, system-ui, sans-serif');
    if (ghost && tool === 'draw' && !drag) {
      ctx.globalAlpha = 0.5; ctx.fillStyle = col.accent; ctx.beginPath(); ctx.arc(X(ghost[0]), Y(ghost[1]), 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      if (pts.length) { ctx.setLineDash([4, 4]); const n = pts.findLast(p => p[0] <= ghost[0]); if (n) line(ctx, X(n[0]), Y(n[1]), X(ghost[0]), Y(ghost[1]), col.accent, 1.4); ctx.setLineDash([]); }
    }
    const g = drag && pts[sel] ? pts[sel] : tool === 'draw' ? ghost : null;
    if (g) chip(ctx, `${show(g[0])}, ${show(g[1])}`, X(g[0]) + 12, Math.max(T + 12, Y(g[1]) - 18), w, col, col.accent);
    if (res.ok && x !== null && res.inside(x) && !g) {
      const px = X(x / fx), v = res.at('y', x);
      line(ctx, px, T, px, B, col.warn, 1.6);
      for (const o of [v, v.after]) if (o) { ctx.beginPath(); ctx.arc(px, Y(o.x / fy), 5.5, 0, 7); ctx.fillStyle = col.warn; ctx.fill(); }
      chip(ctx, `${xName()} = ${show(x / fx)}${scene.x.unit ? ' ' + scene.x.unit : ''}, ${res.qs[0].sym} = ${show(v.x / fy)}${scene.y.unit ? ' ' + scene.y.unit : ''}`, px + 8, T + 13, w, col, col.warn);
    }
    paintSub(col, x);
  }
  function paintSub(col, x) {
    const plots = res.ok ? res.qs.filter(o => o.plot && !res.lacks(o.id).length).map(o => [o, res.curve(o.id)]).filter(p => p[1]) : [];
    sub.hidden = !plots.length || !map;
    if (sub.hidden) return;
    const H = plots.length * SUB + 26;
    sub.style.height = H + 4 + 'px';
    const { ctx, w } = start(sub), fx = res.fx;
    ctx.fillStyle = col.bg; ctx.fillRect(0, 0, w, H + 4);
    plots.forEach(([o, c], i) => {
      const T = i * SUB + 26, B = (i + 1) * SUB - 4, all = c.pieces.flat().map(p => p[1] / o.f).filter(Number.isFinite);
      let a = Math.min(0, ...all), b = Math.max(0, ...all);
      if (b - a < 1e-300) { a = -1; b = 1; }
      const step = GRAPH.niceStep(b - a, 3), r = { a: Math.floor(a / step + 1e-6) * step, b: Math.ceil(b / step - 1e-6) * step, step };
      const X = v => map.X(v / fx), Y = v => B - (v / o.f - r.a) / (r.b - r.a) * (B - T);
      for (const v of ticks(map.rx)) line(ctx, map.X(v), T, map.X(v), B, col.grid);
      for (const v of ticks(r)) { line(ctx, map.L, Y(v * o.f), map.R, Y(v * o.f), Math.abs(v) < step / 1e6 ? col.axis : col.grid); text(ctx, show(v), map.L - 8, Y(v * o.f), col.axis, 'right', '12px Figtree, system-ui, sans-serif'); }
      text(ctx, `${c.delta ? `change in ${o.sym} since the start` : o.sym}${o.unit ? ` (${o.unit})` : ''}`, map.L, T - 13, col.ink, 'left', '600 13px Figtree, system-ui, sans-serif');
      ctx.save(); ctx.beginPath(); ctx.rect(map.L - 4, T - 4, map.R - map.L + 8, B - T + 8); ctx.clip();
      ctx.strokeStyle = col.ok; ctx.lineWidth = 2.4; ctx.beginPath();
      let on = false;
      for (const l of c.pieces) for (const [j, p] of l.entries()) {
        if (!Number.isFinite(p[1])) { on = false; continue; }
        ctx[on && !(o.n === -1 && j === 0) ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1])); on = true;
      }
      ctx.stroke();
      if (!c.delta) for (const k of res.used) if (k.o === o) { const v = res.at(o.id, k.at); ctx.fillStyle = col.ink; ctx.fillRect(X(k.at) - 4, Y(v.x) - 4, 8, 8); }
      if (x !== null && res.inside(x)) {
        line(ctx, X(x), T, X(x), B, col.warn, 1.6);
        const v = c.delta ? (x > res.lo ? res.change(o.id, res.lo, x) : { x: 0 }) : res.at(o.id, x);
        for (const p of [v, v?.after]) if (p && Number.isFinite(p.x)) { ctx.beginPath(); ctx.arc(X(x), Y(p.x), 4.5, 0, 7); ctx.fillStyle = col.warn; ctx.fill(); }
      }
      ctx.restore();
    });
    for (const v of ticks(map.rx)) text(ctx, show(v), map.X(v), H - 12, col.axis);
  }

  // ---------- Values ----------
  const number = (v, o) => !v ? '' : !Number.isFinite(v.x) ? 'not reached' : MECH.fmtPm(Math.abs(v.x / o.f) < 1e-13 ? 0 : v.x / o.f, v.u / o.f);
  const both = (v, o) => v?.after ? `${number(v, o)} <small>before,</small> ${number(v.after, o)} <small>after</small>` : number(v, o);
  function missing(o) {
    const l = res.lacks(o.id), by = id => res.qs.find(q => q.id === id), where = scene.x.q === 't' ? 'one time' : 'one place';
    if (l.length) return `give ${l.map(p => `<span class="m">${sym(GRAPH.PARS[p][0])}</span>`).join(', ')}`;
    if (o.fn) { const f = by(o.from[0]); return f ? missing(f) : ''; }
    const v = o.n === 2 && res.qs.find(q => q.n === 1 && !q.since && canKnow(q) && !res.lacks(q.id).length && !res.at(q.id, res.lo));
    return `give ${v ? `<span class="m">${sym(v.sym)}</span> and ` : ''}<span class="m">${sym(o.sym)}</span> at ${where}`;
  }
  function values() {
    const box = q('.gb-out'), msgs = [...res.errors, ...res.warns];
    const call = msgs.length ? `<div class="callout">${msgs.map(m => `<div>${esc(m)}</div>`).join('')}</div>` : '';
    const say = t => { box.innerHTML = `<div class="out-box ${res.errors.length ? 'err' : res.warns.length ? 'warn' : ''}">${call}${t}</div>`; };
    if (!res.ok) { say(res.errors.length ? '' : 'Draw at least two points to get values.'); return; }
    const { x, x1 } = place(), fx = res.fx, range = `The graph goes from ${withX(res.lo / fx)} to ${withX(res.hi / fx)}.`;
    if (x === null) { say(String(scene.t).trim() ? `“${esc(scene.t)}” is not a number with a unit I know.` : `Type where to read, or move over the graph. ${range}`); return; }
    if (!res.inside(x)) { say(`${withX(x / fx)} is outside the graph. ${range}`); return; }
    if (x1 === null || !res.inside(x1)) { say(`The place that changes are counted from is outside the graph. ${range}`); return; }
    const a = Math.min(x, x1), b = Math.max(x, x1), wide = b - a > 1e-9 * (res.hi - res.lo), at = v => withX(clean(v / fx));
    const rows = res.qs.map(o => {
      const v = o.since ? null : res.at(o.id, x), d = wide && o.n !== -1 ? res.change(o.id, a, b) : null;
      const units = Object.keys(o.units);
      const unit = o.base || units.length < 2 ? esc(o.unit) : `<select data-unit="${o.id}" aria-label="Unit of ${esc(o.name.toLowerCase())}">${options(units.map(u => [u, u]), o.unit)}</select>`;
      return `<tr><th scope="row">${o.sym === o.name.toLowerCase() ? '' : `<span class="m">${sym(o.sym)}</span> `}<small>${esc(o.name)}, ${esc(o.how)}</small></th>
        <td class="gb-num">${v ? both(v, o) : `<small>${o.since ? 'only a change' : missing(o)}</small>`}</td><td class="gb-num">${d ? number(d, o) : '<small>–</small>'}</td><td class="mb-unit">${unit}</td></tr>`;
    }).join('');
    box.innerHTML = `${call ? `<div class="out-box warn">${call}</div>` : ''}<div class="out-box ok"><div class="tbl-wrap"><table class="data-tbl gb-vals">
      <thead><tr><th scope="col">Quantity</th><th scope="col">At ${at(x)}</th><th scope="col">Change${wide ? ` from ${at(a)} to ${at(b)}` : ''}</th><th scope="col">Unit</th></tr></thead><tbody>${rows}</tbody></table></div></div>${how(x, x1, a, b, wide, at)}`;
  }
  // The working: slope, area piece by piece, and known value + change
  function how(x, x1, a, b, wide, at) {
    const l = [], eq = (n, h) => l.push(`<div class="mb-eq"><span>${n}</span><div class="m">${h}</div></div>`), Y = res.qs[0];
    const named = res.qs.find(o => o.n === 1 && !o.needs), si = named && named.id !== 'area', fx = si ? 1 : res.fx, fy = si ? 1 : Y.f;
    const own = GRAPH.info(scene.y, 'y')[2], uy = si ? Object.keys(own)[0] : scene.y.unit, ux = si ? Object.keys(GRAPH.info(scene.x, 'x')[2])[0] : scene.x.unit;
    const ua = named ? Object.keys(named.units)[0] : [scene.y.unit, scene.x.unit].filter(Boolean).join('·'), n = v => MECH.fmt(Math.abs(v) < 1e-13 ? 0 : v), par = v => v < 0 ? `(${show(v)})` : show(v);
    if (wide) {
      const ps = res.pieces(a, b), A = res.area(a, b), flat = p => Math.abs(p.y1 - p.y2) < 1e-9 * (Math.abs(p.y1) + Math.abs(p.y2)) || p.y1 === p.y2;
      l.push(`<h4>Area under ${esc(Y.sym)}, from ${at(a)} to ${at(b)}${si && (res.fx !== 1 || Y.f !== 1) ? ' (in SI units)' : ''}</h4>`);
      for (const p of ps) {
        const w = show((p.x2 - p.x1) / fx), y1 = p.y1 / fy, y2 = p.y2 / fy;
        eq(`${at(p.x1)} to ${at(p.x2)}`, `${flat(p) ? `${par(y1)} · ${w}` : `½ · (${show(y1)} ${y2 < 0 ? '−' : '+'} ${show(Math.abs(y2))}) · ${w}`} = ${n(p.area / fx / fy)} ${esc(ua)}`);
      }
      if (ps.length > 1) eq('Total', `${n(A.x / fx / fy)} ${esc(ua)}`);
      eq(`Average ${sym(Y.sym)}`, `area / width = ${n(A.x / fx / fy)} / ${show((b - a) / fx)} = ${n(A.x / (b - a) / fy)} ${esc(uy)}`);
      const list = res.qs.filter(o => o.n === 1 || o.n === 2).filter(o => !o.since).map(o => [o, res.at(o.id, x), res.at(o.id, x1), res.change(o.id, a, b)]).filter(r => r[1] && r[2] && r[3]);
      if (list.length) l.push('<h4>Start from what is known</h4>');
      for (const [o, v, v1, d] of list) {
        const S = sym(o.sym), k = d.x / o.f;
        eq(esc(o.how.replace(/^the area/, 'Δ is the area')), `${S}(${at(x)}) = ${S}(${at(x1)}) ${x > x1 ? '+' : '−'} Δ${S} = ${n(v1.x / o.f)} ${x > x1 ? '+' : '−'} ${k < 0 ? `(${n(k)})` : n(k)} = ${n(v.x / o.f)} ${esc(o.unit)}`);
      }
    }
    const s = res.pieces(res.lo, res.hi).filter(p => x >= p.x1 - 1e-9 * (res.hi - res.lo) && x <= p.x2 + 1e-9 * (res.hi - res.lo));
    l.push(`<h4>Slope of ${esc(Y.sym)}</h4>`);
    for (const p of s) eq(`${at(p.x1)} to ${at(p.x2)}`, `(${show(p.y2 / fy)} − ${par(p.y1 / fy)}) / (${show(p.x2 / fx)} − ${par(p.x1 / fx)}) = ${n((p.y2 - p.y1) / fy / ((p.x2 - p.x1) / fx))}${uy || ux ? ` ${esc([uy, ux && `per ${ux}`].filter(Boolean).join(' '))}` : ''}`);
    if (scene.x.q === 'vol') l.push('<p class="mb-note">The area is counted from the small to the large volume. When the gas is compressed instead, the work has the opposite sign.</p>');
    return `<div class="out-box mb-steps">${l.join('')}</div>`;
  }

  // ---------- Everything together ----------
  const listText = () => scene.pts.map(p => p.map(v => clean(v)).join(', ')).join('\n');
  function tools() {
    el.querySelectorAll('[data-gb=tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === tool));
    main.style.cursor = { draw: 'crosshair', read: 'col-resize', delete: 'pointer' }[tool];
    const rx = GRAPH.range(scene.x, 'x'), ry = GRAPH.range(scene.y, 'y'), far = (v, r) => r && (v < r.a - 1e-9 || v > r.b + 1e-9);
    const n = scene.pts.filter(p => far(p[0], rx) || far(p[1], ry)).length;
    q('.mb-hint').textContent = HINT[tool] + (n ? ` ${n === 1 ? 'One point is' : `${n} points are`} outside the axes but still counted.` : '');
  }
  function refresh() { res = GRAPH.solve(scene); tools(); paint(); values(); }
  function draw() {
    if (!drag) {
      const now = JSON.stringify(scene);
      if (last && now !== last) { undo.push(last); if (undo.length > 60) undo.shift(); }
      if (now !== last) try { localStorage.setItem(STORE, now); } catch {}
      last = now;
      if (document.activeElement !== list) { list.value = listText(); bad = []; }
      q('.gb-bad').textContent = bad.length ? `Line ${bad.join(', ')} can’t be read, so it is left out.` : '';
    }
    refresh();
    q('[data-gb=undo]').disabled = !undo.length;
  }
  function open(s) { scene = copy(s); sel = -1; hover = ghost = null; fields(); draw(); }
  function fit() {
    if (!scene.pts.length) return;
    for (const [s, j] of [['x', 0], ['y', 1]]) {
      const l = scene.pts.map(p => p[j]), a = Math.min(j ? 0 : Infinity, ...l), b = Math.max(j ? 0 : -Infinity, ...l);
      const step = GRAPH.niceStep(b - a || Math.abs(b) || 1), lo = Math.floor(a / step + 1e-9) * step, hi = Math.ceil(b / step - 1e-9) * step;
      Object.assign(scene[s], { min: String(clean(lo)), max: String(clean(hi > lo ? hi : lo + step)), step: '' });
    }
  }
  function set(k, v) {                       // 'x.min', 'known.0.at', 'par.m.v', 't'
    const p = k.split('.'), l = p.pop();
    let o = scene;
    for (const s of p) o = o[s] ??= {};
    o[l] = v;
  }

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-gb]');
    if (!b) return;
    const k = b.dataset.gb;
    if (k === 'preset') { tool = 'read'; open(presets[b.dataset.i].scene); }
    if (k === 'tool') { tool = b.dataset.k; sel = -1; hover = ghost = null; refresh(); }
    if (k === 'clear') { tool = 'draw'; open({ ...scene, pts: [], known: [], par: {}, t: '', t1: '', ux: '', uy: '' }); }
    if (k === 'undo' && undo.length) { const s = JSON.parse(undo.pop()); last = ''; open(s); }
    if (k === 'fit') { fit(); fields(); draw(); }
    if (k === 'know') { scene.known.push({ q: GRAPH.quantities(scene).find(canKnow).id, at: '', v: '', u: '' }); fields(); draw(); q(`[data-k="known.${scene.known.length - 1}.at"]`).focus(); }
    if (k === 'forget') { scene.known.splice(b.dataset.i, 1); fields(); draw(); q('[data-gb=know]')?.focus(); }
  });
  el.addEventListener('input', e => {        // the studio redraws after a moment
    const t = e.target;
    if (t === list) { const r = GRAPH.parsePoints(t.value); scene.pts = r.pts; bad = r.bad; sel = -1; }
    else if (t.dataset.k && t.tagName !== 'SELECT') set(t.dataset.k, t.value);
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.unit) { (scene.units ||= {})[t.dataset.unit] = t.value; fields(); draw(); q(`[data-unit="${t.dataset.unit}"]`)?.focus(); return; }
    if (t.tagName !== 'SELECT' || !t.dataset.k) return;
    const k = t.dataset.k;
    set(k, t.value);
    if (/^[xy]\.q$/.test(k)) {
      const ax = scene[k[0]];
      ax.unit = ax.q === 'own' ? '' : Object.keys(GRAPH.Q[ax.q][2])[0];
      const can = GRAPH.quantities(scene).filter(canKnow).map(o => o.id);
      scene.known = scene.known.filter(n => can.includes(n.q));
    }
    fields(); draw();
  });
  list.addEventListener('blur', () => { list.value = listText(); bad = []; q('.gb-bad').textContent = ''; });

  // ---------- Pointer and keys on the graph ----------
  const snapTo = (v, r) => clean(Math.max(r.a, Math.min(r.b, Math.round(v / r.snap) * r.snap)));
  const near = (x, y) => { let best = -1, d = 12; scene.pts.forEach((p, i) => { const e = Math.hypot(map.X(p[0]) - x, map.Y(p[1]) - y); if (e < d) { d = e; best = i; } }); return best; };
  const inPlot = (x, y) => map && x > map.L - 12 && x < map.R + 12 && y > map.T - 12 && y < map.B + 12;
  const reading = x => { const lo = scene.pts[0][0], hi = scene.pts.at(-1)[0]; return clean(Math.max(lo, Math.min(hi, snapTo(map.x(x), map.rx)))); };
  main.addEventListener('pointerdown', e => {
    const [x, y] = mouse(main, e);
    if (e.button || !inPlot(x, y) || tool === 'read') return;
    const i = near(x, y);
    if (tool === 'delete') { if (i >= 0) { scene.pts.splice(i, 1); draw(); } return; }
    if (i >= 0) sel = i;
    else {
      const p = [snapTo(map.x(x), map.rx), snapTo(map.y(y), map.ry)];
      sel = scene.pts.findIndex(o => o[0] === p[0] && o[1] === p[1]);
      if (sel < 0) { const j = scene.pts.findIndex(o => o[0] > p[0]); sel = j < 0 ? scene.pts.length : j; scene.pts.splice(sel, 0, p); }
    }
    drag = true; ghost = null; main.setPointerCapture(e.pointerId); refresh();
  });
  main.addEventListener('pointermove', e => {
    if (tool === 'read') return;
    const [x, y] = mouse(main, e);
    if (drag) {
      const p = scene.pts[sel], lo = scene.pts[sel - 1]?.[0] ?? -Infinity, hi = scene.pts[sel + 1]?.[0] ?? Infinity;
      p[0] = Math.max(lo, Math.min(hi, snapTo(map.x(x), map.rx))); p[1] = snapTo(map.y(y), map.ry);
      refresh();
    } else if (tool === 'draw') { ghost = inPlot(x, y) && near(x, y) < 0 ? [snapTo(map.x(x), map.rx), snapTo(map.y(y), map.ry)] : null; paint(); }
  });
  const drop = () => { if (drag) { drag = false; draw(); } };
  main.addEventListener('pointerup', drop);
  main.addEventListener('pointercancel', drop);
  main.addEventListener('pointerleave', () => { if (ghost) { ghost = null; paint(); } });
  // Reading: on the graph with the read tool, and always on the curves below it
  for (const c of [main, sub]) {
    const can = () => map && res.ok && (c === sub || tool === 'read');
    const pinAt = x => { scene.t = String(reading(x)); q('[data-k=t]').value = scene.t; hover = null; };
    c.addEventListener('pointerdown', e => { if (!e.button && can()) { pin = true; c.setPointerCapture(e.pointerId); pinAt(mouse(c, e)[0]); draw(); } });
    c.addEventListener('pointermove', e => {
      if (!can()) return;
      const x = mouse(c, e)[0];
      if (pin) pinAt(x); else if (e.pointerType === 'mouse') hover = reading(x); else return;
      paint(); values();
    });
    for (const ev of ['pointerup', 'pointercancel']) c.addEventListener(ev, () => { if (pin) { pin = false; draw(); } });
    c.addEventListener('pointerleave', () => { if (hover !== null) { hover = null; paint(); values(); } });
  }
  main.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key], p = scene.pts[sel];
    if (e.key === 'Escape') { sel = -1; paint(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && p) { e.preventDefault(); scene.pts.splice(sel, 1); sel = -1; draw(); }
    else if (d && map && tool === 'read' && d[0] && res.ok) {
      e.preventDefault(); hover = null;
      const t = GRAPH.num(scene.t) ?? scene.pts[0][0];
      scene.t = String(clean(Math.max(scene.pts[0][0], Math.min(scene.pts.at(-1)[0], t + d[0] * map.rx.snap)))); q('[data-k=t]').value = scene.t; draw();
    } else if (d && map && p) {
      e.preventDefault();
      p[0] = clean(Math.max(scene.pts[sel - 1]?.[0] ?? map.rx.a, Math.min(scene.pts[sel + 1]?.[0] ?? map.rx.b, p[0] + d[0] * map.rx.snap)));
      p[1] = clean(p[1] + d[1] * map.ry.snap); draw();
    }
  });

  fields();
  return { draw };
};
