// The Mechanics builder of the Diagram Studio: place blocks, wheels, pulleys, slopes and ropes (or parts that end up
// turning together), type what is known, and choose the letter to find. mechanics-engine.js (MECH) writes and solves
// the equations; this file is the drawing, the fields and the answer.
//
//   MechanicsBuilder(el, {colors, presets})  fills el and returns {draw}
//     colors   the Diagram Studio's canvas colours
//     presets  [{name, scene, ...}]: the example buttons (in the course's data file)
// The drawing is saved in the browser (localStorage), so it is still there next time.
const MechanicsBuilder = (el, { colors, presets }) => {
  const STORE = 'ucs:mechanics', W = 640, H = 400;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const copy = o => JSON.parse(JSON.stringify(o));
  const EMPTY = { ropes: { mode: 'ropes', objs: [], vals: {}, find: 'v', state: 'moves', view: 'side', sense: 'auto', ref: '' }, spin: { mode: 'spin', parts: [], vals: {}, find: 'ω2', after: 'ω2' } };
  const TOOLS = [['select', 'Select / move'], ['block', 'Block'], ['round', 'Cylinder / ball'], ['pulley', 'Pulley'], ['mpulley', 'Moving pulley'],
    ['flat', 'Flat surface'], ['incline', 'Slope'], ['fix', 'Fixed point'], ['rope', 'Rope'], ['field', 'Electric field'], ['delete', 'Delete']];
  const HINT = {
    select: 'Drag things to move them. Drop a block or cylinder on a surface to put it there. Click one to change it below.',
    block: 'Click on a surface to put the block on it, or in the air to let it hang.',
    round: 'Click on a surface to put the cylinder on it, or in the air to let it hang.',
    pulley: 'Click where the pulley is fastened. Near the end of a surface it follows that surface.',
    mpulley: 'Click where the pulley hangs. It is carried by a rope and moves up and down.',
    flat: 'Click where the left end of the surface is.', incline: 'Click where the lower end of the slope is.',
    fix: 'Click where the rope is fastened (a ceiling, a wall or a post).',
    field: 'Click where the arrow of the field should be. The field is the same everywhere in the figure. Give things a charge when you click them.',
    rope: 'Click the thing at one end, then each pulley in order, then the thing at the other end.', delete: 'Click what you want to remove.',
  };
  const SHAPES = [['cyl', 'Solid cylinder or disc, ½mr²'], ['hoop', 'Thin ring or hollow cylinder, mr²'], ['ball', 'Solid ball, ⅖mr²'], ['shell', 'Hollow ball, ⅔mr²'], ['custom', 'Type I myself']];
  const SPIN = [['disc', 'Solid disc or cylinder, ½mr²'], ['ring', 'Thin ring, mr²'], ['ball', 'Solid ball, ⅖mr²'], ['shell', 'Hollow ball, ⅔mr²'], ['rodc', 'Rod turning about its middle, 1/12·mL²'],
    ['rode', 'Rod turning about its end, ⅓mL²'], ['point', 'Small thing at distance r, mr²'], ['custom', 'Type I myself']];

  let scene, tool = 'select', sel = null, pend = null, drag = null, res = null, last = '', sig = '';
  const undo = [];
  try { scene = JSON.parse(localStorage.getItem(STORE)); } catch {}
  if (!scene || !(scene.objs || scene.parts)) scene = copy(presets[0].scene);

  el.innerHTML = `<div class="card mb">
  <div class="card-head">
    <h2 class="card-title">Mechanics builder</h2>
    <span class="card-sub">Build the figure, type what you know, choose what to find. You get the formula, the equations and the number with ±.</span>
  </div>
  <div class="btn-row mb-presets"><span>Examples:</span>${presets.map((p, i) => `<button type="button" class="btn btn-sm" data-mb="preset" data-i="${i}">${esc(p.name)}</button>`).join('')}</div>
  <div class="diag-split">
    <div>
      <div class="mb-bar">
        <select class="mb-mode" aria-label="Kind of problem">
          <option value="ropes">Blocks, wheels, slopes and ropes</option>
          <option value="spin">Parts that end up turning together</option>
        </select>
        <button type="button" class="btn btn-sm" data-mb="undo">Undo</button>
        <button type="button" class="btn btn-sm" data-mb="clear">Clear</button>
      </div>
      <div class="mb-tools" role="group" aria-label="Tools"></div>
      <canvas class="diag-canvas mb-canvas" tabindex="0" role="img" aria-label="The figure"></canvas>
      <p class="mb-hint" aria-live="polite"></p>
      <div class="mb-parts" role="group" aria-label="Things in the figure"></div>
      <div class="mb-insp"></div>
    </div>
    <div>
      <div class="mb-setup"></div>
      <div class="tbl-wrap"><table class="data-tbl mb-vals"></table></div>
      <div class="mb-out" aria-live="polite"></div>
    </div>
  </div>
</div>`;
  const q = s => el.querySelector(s), canvas = q('.mb-canvas');
  const obj = id => scene.objs?.find(o => o.id === id);
  const field = (label, k, v, unit = '', ph = '') => `<div class="field"><label>${label}${unit ? ` <span class="unit">${unit}</span>` : ''}<input data-k="${k}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off" spellcheck="false"></label></div>`;
  const menu = (label, k, v, opts) => `<div class="field"><label>${label}<select data-k="${k}">${opts.map(([a, b]) => `<option value="${esc(a)}"${a === String(v) ? ' selected' : ''}>${esc(b)}</option>`).join('')}</select></label></div>`;

  // ---------- New things ----------
  const allLetters = () => {
    const s = new Set(['g', ...Object.keys(MECH.MOTION)]);
    for (const o of scene.objs || scene.parts) for (const k of ['m', 'r', 'r2', 'I', 'th', 'mu', 'F', 'Fang', 'T', 'w', 'v', 'q', 'E', 'ang', 'l', 'a0', 'a1']) for (const w of String(o[k] ?? '').match(/[\p{L}][\p{L}\p{N}_]*/gu) || []) s.add(MECH.letter(w));
    return s;
  };
  function fresh(base) {                       // m1, m2, ... : the first letter that isn't used yet
    const used = allLetters();
    for (let i = 1; ; i++) if (!used.has(base + i)) return base + i;
  }
  const nid = () => { let i = 1; const l = scene.objs || scene.parts; while (l.some(o => o.id === 'o' + i)) i++; return 'o' + i; };
  const named = base => { const l = scene.objs || scene.parts; let i = 1; while (l.some(o => o.name === `${base} ${i}`)) i++; return `${base} ${i}`; };
  function place(kind, x, y) {
    const o = { id: nid(), x, y };
    if (kind === 'block') Object.assign(o, { t: 'block', name: named('Block'), m: fresh('m'), q: '', on: null, u: 0, F: '', Fdir: '+', Fang: '' });
    if (kind === 'round') Object.assign(o, { t: 'round', name: named('Cylinder'), shape: 'cyl', m: fresh('m'), r: fresh('r'), q: '', I: '', roll: true, on: null, u: 0, F: '', Fdir: '+', Fang: '' });
    if (kind === 'pulley' || kind === 'mpulley') Object.assign(o, { t: 'pulley', name: named('Pulley'), fixed: kind === 'pulley', shape: 'none', m: '', r: '', r2: '', I: '', on: null, u: 0 });
    if (kind === 'flat') Object.assign(o, { t: 'surf', name: named('Surface'), len: Math.min(240, W - 10 - x), inc: false, th: '', up: 'r', mu: '' });
    if (kind === 'incline') {
      const th = allLetters().has('θ') ? fresh('θ') : 'θ';
      Object.assign(o, { t: 'surf', name: named('Slope'), len: 280, inc: true, th, up: x > W / 2 ? 'l' : 'r', mu: '', deg: 30 });
      if (!scene.vals[th]?.v) scene.vals[th] = { v: '30', u: '' };
    }
    if (kind === 'fix') Object.assign(o, { t: 'fix', name: named('Fixed point') });
    if (kind === 'field') Object.assign(o, { t: 'field', name: named('Field'), E: allLetters().has('E') ? fresh('E') : 'E', ang: '0' });
    scene.objs.push(o);
    if (o.t !== 'surf' && o.t !== 'fix') settle(o, x, y);
    if ((o.t === 'block' || o.t === 'round') && !obj(scene.ref)) scene.ref = o.id;
    return o;
  }
  // Put a thing down at x, y: on the surface under it, at the end of a surface (fixed pulleys), or in the air
  function settle(o, x, y) {
    const P = MECH.layout(scene), h = MECH.size(o);
    delete o.stick; o.on = null;
    if (o.t === 'fix' || o.t === 'field') { o.x = Math.max(8, Math.min(W - 8, x)); o.y = Math.max(8, Math.min(H - 8, y)); return; }
    if (o.fixed) {
      let best = 40;
      for (const s of scene.objs) if (s.t === 'surf') for (const e of [0, 1]) {
        const p = P[s.id], d = Math.hypot((e ? p.x2 : p.x) - x, (e ? p.y2 : p.y) - y);
        if (d < best) { best = d; o.stick = { s: s.id, e, a: (e ? 1 : -1) * (s.inc ? 26 : 18), n: 8 }; }
      }
    } else {
      let best = 36;
      for (const s of scene.objs) if (s.t === 'surf') {
        const p = P[s.id], u = (x - p.x) * p.dir[0] + (y - p.y) * p.dir[1], n = (x - p.x) * p.nor[0] + (y - p.y) * p.nor[1];
        if (u > -8 && u < s.len + 8 && Math.abs(n - h / 2) < best) { best = Math.abs(n - h / 2); o.on = s.id; o.u = Math.round(Math.max(h, Math.min(s.len - h, u))); }
      }
    }
    o.x = Math.max(h, Math.min(W - h, x)); o.y = Math.max(h, Math.min(H - h, y));
  }
  // A string from a fixed point: its length and the directions where the body starts (a0) and where we look (a1)
  const near = (a, to) => a + 360 * Math.round((to - a) / 360);
  const aim = (r, O, x, y) => (r.from === 'right' ? Math.atan2(O.y - y, x - O.x) : Math.atan2(x - O.x, y - O.y)) * 180 / Math.PI;
  const angle = (r, k) => MECH.angleOf(scene, r['a' + k] || '0', r['g' + k] ?? 0);
  function setAngle(o, k, g, a) {              // type the number, or give the letter that is there this value
    o[g] = a;
    const s = MECH.letter(MECH.clean(o[k])), v = scene.vals[s];
    if (!MECH.clean(o[k]) || MECH.number(o[k], 'ang') !== null) o[k] = String(a);
    else if (v && s !== scene.find && MECH.number(v.v, 'ang') !== null) { v.v = String(a); const i = q(`.mb-vals input[data-s="${CSS.escape(s)}"]:not([data-u])`); if (i) i.value = v.v; }
  }
  function startSwing({ rope: r, body, fix }) {
    const x = body.x - fix.x, y = body.y - fix.y, top = scene.view === 'top', l = allLetters();
    r.from = top ? 'right' : 'down';
    r.len = Math.round(Math.max(60, Math.min(190, Math.hypot(x, y))));
    r.l = l.has('l') ? fresh('l') : 'l';
    const a = Math.round(aim(r, fix, body.x, body.y) / 5) * 5, f = scene.objs.find(o => o.t === 'field');
    setAngle(r, 'a0', 'g0', a);
    setAngle(r, 'a1', 'g1', !top ? 0 : f ? near(MECH.angleOf(scene, f.ang, 0), a) : a - 90);
    if (!top && a === 0) { scene.state = 'verge'; if (scene.find in MECH.MOTION) scene.find = MECH.letter(MECH.clean(r.T)); }
  }
  function remove(id) {
    const P = MECH.layout(scene), o = obj(id);
    if (o?.t === 'surf') for (const b of scene.objs) {
      if (b.on === id) { b.on = null; b.x = P[b.id].x; b.y = P[b.id].y; }
      if (b.stick?.s === id) { delete b.stick; b.x = P[b.id].x; b.y = P[b.id].y; }
    }
    scene.objs = scene.objs.filter(b => b.id !== id && !(b.t === 'rope' && b.pts.some(p => p.o === id)));
    if (scene.ref === id) scene.ref = scene.objs.find(b => b.t === 'block' || b.t === 'round')?.id || '';
    if (sel === id) sel = null;
  }
  function ropeClick(id) {
    const o = obj(id);
    if (!o || o.t === 'surf' || o.t === 'rope' || o.t === 'field') return;
    const at = o.t === 'pulley' && o.fixed ? 'rim' : 'c';
    if (!pend) { pend = [{ o: id, at }]; return; }
    const before = pend[pend.length - 1];
    if (before.o === id) {
      // the same pulley again: the rope ends there
      if (pend.length > 1) { before.at = at; ropeDone(); }
      return;
    }
    pend.push({ o: id, at });
    if (o.t !== 'pulley') ropeDone();
  }
  function ropeDone() {
    if (pend?.length > 1) {
      pend.slice(1, -1).forEach(p => { p.at = 'c'; });
      const used = allLetters(), o = { id: nid(), t: 'rope', name: named('Rope'), T: used.has('T') || used.has('T1') ? fresh('T') : 'T', pts: pend };
      scene.objs.push(o); sel = o.id;
    }
    pend = null; tool = 'select';
  }

  // ---------- Drawing ----------
  const view = () => {
    const w = canvas.clientWidth || W, h = canvas.clientHeight || H, k = Math.min(w / W, h / H);
    return { w, h, k, ox: (w - W * k) / 2, oy: (h - H * k) / 2 };
  };
  const mouse = e => {
    const r = canvas.getBoundingClientRect(), v = view(), z = r.width ? canvas.offsetWidth / r.width : 1;
    return [((e.clientX - r.left) * z - canvas.clientLeft - v.ox) / v.k, ((e.clientY - r.top) * z - canvas.clientTop - v.oy) / v.k];
  };
  // The way a rope runs: straight pieces between tangent points, and arcs round the pulleys
  function ropePath(pts, P) {
    const c = pts.map((p, i) => {
      const o = obj(p.o), at = P[p.o], end = i === 0 || i === pts.length - 1;
      if (o.t === 'pulley' && !end) { const s = MECH.turnSign(P[pts[i - 1].o], at, P[pts[i + 1].o]); return { x: at.x, y: at.y, r: -s * MECH.size(o), s }; }
      if (end && p.at !== 'c' && (o.t === 'pulley' || (o.t === 'round' && !o.on)) && pts.length > 1) {
        const s = MECH.windSign(at, P[pts[i ? i - 1 : 1].o]) * (i ? -1 : 1);
        return { x: at.x, y: at.y, r: -s * MECH.wheelR(o, p.at), s };
      }
      if (end && p.at === 'rim' && o.on) return { x: at.x + at.nor[0] * MECH.size(o), y: at.y + at.nor[1] * MECH.size(o), r: 0 };
      return { x: at.x, y: at.y, r: 0 };
    });
    const seg = [];
    for (let i = 0; i + 1 < c.length; i++) {
      const a = c[i], b = c[i + 1], dx = b.x - a.x, dy = -(b.y - a.y), L = Math.hypot(dx, dy) || 1;
      const n = Math.atan2(dy, dx) + Math.acos(Math.max(-1, Math.min(1, (a.r - b.r) / L)));
      seg.push([a.x + a.r * Math.cos(n), a.y - a.r * Math.sin(n), b.x + b.r * Math.cos(n), b.y - b.r * Math.sin(n)]);
    }
    return { c, seg };
  }
  const label = s => MECH.clean(s).replace(/\*/g, '·').replace(/[a-z]+/gi, w => MECH.letter(w)).replace(/([\p{L}])(\d+)/gu, (_, a, n) => a + [...n].map(d => '₀₁₂₃₄₅₆₇₈₉'[d]).join(''));

  function paint() {
    const v = view(), dpr = window.devicePixelRatio || 1, ctx = canvas.getContext('2d'), col = colors();
    canvas.width = Math.round(v.w * dpr); canvas.height = Math.round(v.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = col.bg; ctx.fillRect(0, 0, v.w, v.h);
    ctx.translate(v.ox, v.oy); ctx.scale(v.k, v.k);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const text = (s, x, y, c = col.ink, size = 17, al = 'center') => { ctx.font = `italic ${size}px "Times New Roman", Georgia, serif`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = c; ctx.fillText(s, x, y); };
    const arrow = (x1, y1, x2, y2, c, w = 2.4) => {
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.strokeStyle = ctx.fillStyle = c; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - 5 * Math.cos(a), y2 - 5 * Math.sin(a)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 10 * Math.cos(a - 0.42), y2 - 10 * Math.sin(a - 0.42)); ctx.lineTo(x2 - 10 * Math.cos(a + 0.42), y2 - 10 * Math.sin(a + 0.42)); ctx.closePath(); ctx.fill();
    };
    if (scene.mode === 'spin') paintSpin(ctx, col, text, arrow); else paintRopes(ctx, col, text, arrow);
  }

  function paintRopes(ctx, col, text, arrow) {
    const P = MECH.layout(scene), circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };
    const mark = o => { ctx.strokeStyle = o.id === sel ? col.accent : col.ink; ctx.lineWidth = o.id === sel ? 3.4 : 2; };
    if (!scene.objs.length) { text('Choose a tool above and click here to place the first thing', W / 2, H / 2, col.axis, 18); return; }
    if (scene.view === 'top') text('seen from above', W - 12, 16, col.axis, 15, 'right');
    // Electric fields: small arrows everywhere, and the one with the letter
    const fields = scene.objs.filter(o => o.t === 'field'), aimOf = f => MECH.angleOf(scene, f.ang || '0', f.deg ?? 0) * Math.PI / 180;
    if (fields.length === 1) {
      const a = aimOf(fields[0]), dx = 13 * Math.cos(a), dy = -13 * Math.sin(a);
      ctx.globalAlpha = 0.28;
      for (let x = 40; x < W; x += 80) for (let y = 40; y < H; y += 80) arrow(x - dx, y - dy, x + dx, y + dy, col.warn, 1.6);
      ctx.globalAlpha = 1;
    }
    for (const f of fields) {
      const a = aimOf(f), dx = 30 * Math.cos(a), dy = -30 * Math.sin(a), k = Math.abs(dx) > Math.abs(dy);
      arrow(f.x - dx, f.y - dy, f.x + dx, f.y + dy, col.warn, f.id === sel ? 4.4 : 3);
      text(label(f.E), f.x + (k ? 0 : 17), f.y - (k ? 16 : 0), col.warn, 19);
      if (f.id === sel) { ctx.fillStyle = col.accent; circle(f.x + dx, f.y + dy, 6); ctx.fill(); }
    }
    // Where a body on a string goes: its path and the place we look at
    for (const o of scene.objs) {
      const p = P[o.id], s = p?.end && MECH.swingOf(scene, o.id);
      if (!s) continue;
      ctx.strokeStyle = col.axis; ctx.lineWidth = 1.6;
      if (scene.state === 'moves') {
        ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.arc(p.O.x, p.O.y, p.L, -p.t0, -p.t1, p.t1 > p.t0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.O.x, p.O.y); ctx.lineTo(p.end.x, p.end.y); ctx.stroke();
        const R = MECH.size(o); ctx.beginPath(); if (o.t === 'round') ctx.arc(p.end.x, p.end.y, R, 0, 7); else ctx.rect(p.end.x - R, p.end.y - R, 2 * R, 2 * R);
        ctx.fillStyle = col.bg; ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        text(label(s.rope.l), (p.O.x + p.end.x) / 2 + 13 * Math.sin(p.t1), (p.O.y + p.end.y) / 2 + 13 * Math.cos(p.t1), col.ink, 16);
      }
      // the angle from straight down (or from the right), when it isn't a multiple of 90
      const from = s.rope.from === 'right' ? 0 : -Math.PI / 2;
      for (const [t, w] of [[p.t0, s.rope.a0], ...(scene.state === 'moves' ? [[p.t1, s.rope.a1]] : [])]) {
        const turn = Math.abs(t - from) / (Math.PI / 2);
        if (!MECH.clean(w) || Math.abs(turn - Math.round(turn)) < 1e-6) continue;
        ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(p.O.x, p.O.y); ctx.lineTo(p.O.x + 62 * Math.cos(from), p.O.y - 62 * Math.sin(from)); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(p.O.x, p.O.y, 40, -from, -t, t > from); ctx.stroke();
        const h = (t + from) / 2; text(label(w) + (MECH.number(w, 'ang') !== null && !/°/.test(w) ? '°' : ''), p.O.x + 56 * Math.cos(h), p.O.y - 56 * Math.sin(h), col.ink, 15);
      }
    }
    for (const o of scene.objs) if (o.t === 'surf') {
      const p = P[o.id];
      if (o.inc) {
        ctx.fillStyle = col.grid; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x2, p.y2); ctx.lineTo(p.x2, p.y); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = col.axis; ctx.lineWidth = 1.5; ctx.stroke();
        const k = o.up === 'l' ? -1 : 1, a = MECH.drawAngle(scene, o) * Math.PI / 180;
        ctx.beginPath(); ctx.arc(p.x, p.y, 44, k > 0 ? -a : Math.PI, k > 0 ? 0 : Math.PI + a); ctx.stroke();
        text(label(o.th), p.x + k * 58 * Math.cos(a / 2), p.y - 58 * Math.sin(a / 2) + 1);
      } else {
        ctx.strokeStyle = col.axis; ctx.lineWidth = 1.2; ctx.beginPath();
        for (let x = p.x + 6; x <= p.x2; x += 12) { ctx.moveTo(x, p.y); ctx.lineTo(x - 9, p.y + 11); }
        ctx.stroke();
      }
      mark(o); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x2, p.y2); ctx.stroke();
      if (MECH.clean(o.mu)) { const u = scene.objs.some(b => b.stick?.s === o.id && !b.stick.e) ? 0.85 : 0.15; text(label(o.mu), p.x + (p.x2 - p.x) * u + p.nor[0] * 14, p.y + (p.y2 - p.y) * u + p.nor[1] * 14); }
      if (o.id === sel) { ctx.fillStyle = col.accent; circle(p.x2, p.y2, 7); ctx.fill(); }
    }
    // Fastenings of the fixed pulleys
    for (const o of scene.objs) if (o.t === 'pulley' && o.fixed) {
      const p = P[o.id]; ctx.strokeStyle = col.ink; ctx.lineWidth = 3;
      if (o.stick) { const s = P[o.stick.s]; ctx.beginPath(); ctx.moveTo(o.stick.e ? s.x2 : s.x, o.stick.e ? s.y2 : s.y); ctx.lineTo(p.x, p.y); ctx.stroke(); }
      else { const y = p.y - 34; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, y); ctx.moveTo(p.x - 18, y); ctx.lineTo(p.x + 18, y); ctx.stroke(); }
    }
    const rope = (o, pts, c) => {
      const { c: C, seg } = ropePath(pts, P);
      ctx.strokeStyle = c; ctx.lineWidth = o?.id === sel && o ? 3.4 : 2;
      ctx.beginPath();
      seg.forEach((s, i) => {
        ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]);
        const n = seg[i + 1], w = C[i + 1];
        if (n && w.r) { const R = Math.abs(w.r); ctx.arc(w.x, w.y, R, Math.atan2(s[3] - w.y, s[2] - w.x), Math.atan2(n[1] - w.y, n[0] - w.x), w.s > 0); }
      });
      ctx.stroke();
      if (o) seg.forEach((s, i) => {
        // the letter of the tension beside the piece
        const L = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1;
        if (L < 36 || (i && i < seg.length - 1)) return;
        const f = seg.length < 2 ? 0.35 : i ? 0.35 : 0.65, nx = -(s[3] - s[1]) / L, ny = (s[2] - s[0]) / L, k = Math.abs(ny) > Math.abs(nx) ? (ny < 0 ? 1 : -1) : (nx > 0 ? 1 : -1);
        const lastPiece = 'abcdef'[o.pts.slice(1, -1).filter(p => obj(p.o).shape !== 'none').length];
        const cutHere = lastPiece !== 'a';
        text(label(o.T) + (cutHere ? (i ? lastPiece : 'a') : ''), s[0] + (s[2] - s[0]) * f + nx * 13 * k, s[1] + (s[3] - s[1]) * f + ny * 13 * k, col.warn, 15);
      });
    };
    const overlay = [], inside = o => [o.m, o.q].filter(MECH.clean).map(label).join(', ');
    for (const o of scene.objs) if (o.t === 'rope') { rope(o, o.pts, o.id === sel ? col.accent : col.ink); overlay.push(o); }
    for (const o of scene.objs) {
      const p = P[o.id];
      if (o.t === 'fix') { ctx.fillStyle = col.ink; circle(p.x, p.y, 5); ctx.fill(); mark(o); if (scene.view !== 'top') { ctx.beginPath(); ctx.moveTo(p.x - 16, p.y - 5); ctx.lineTo(p.x + 16, p.y - 5); ctx.stroke(); } else if (o.id === sel) { circle(p.x, p.y, 8); ctx.stroke(); } if (o.name.length < 3) text(o.name, p.x + 14, p.y + 14); }
      if (o.t === 'pulley') {
        const R = MECH.size(o);
        ctx.fillStyle = o.shape && o.shape !== 'none' ? col.grid : col.bg; circle(p.x, p.y, R); ctx.fill(); mark(o); ctx.stroke();
        if (MECH.clean(o.r2)) { circle(p.x, p.y, R * 0.55); ctx.stroke(); }
        ctx.fillStyle = col.ink; circle(p.x, p.y, 3); ctx.fill();
        if (o.shape !== 'none' && MECH.clean(o.shape === 'custom' ? o.I : o.m)) text(label(o.shape === 'custom' ? o.I : o.m), p.x + R + 12, p.y - R - 2, col.ink, 15);
      }
      if (o.t === 'block') {
        const a = o.on ? Math.atan2(P[o.on].dir[1], P[o.on].dir[0]) : 0, s = MECH.size(o);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.cos(a) < 0 ? a + Math.PI : a);
        ctx.fillStyle = col.fill; ctx.fillRect(-s, -s, 2 * s, 2 * s); mark(o); ctx.strokeRect(-s, -s, 2 * s, 2 * s); ctx.restore();
        text(inside(o), p.x, p.y, col.ink, MECH.clean(o.q) ? 16 : 18);
      }
      if (o.t === 'round') {
        const R = MECH.size(o); ctx.fillStyle = o.shape === 'hoop' || o.shape === 'shell' ? col.bg : col.fill; circle(p.x, p.y, R); ctx.fill(); mark(o); ctx.stroke();
        if (o.shape === 'hoop' || o.shape === 'shell') { circle(p.x, p.y, R - 5); ctx.stroke(); }
        text(inside(o), p.x - 1, p.y + (overlay.length ? 11 : 0), col.ink, 16);
        ctx.fillStyle = col.ink; if (overlay.length) { circle(p.x, p.y, 2.5); ctx.fill(); }
      }
      if ((o.t === 'block' || o.t === 'round') && MECH.clean(o.F)) {
        const n = MECH.number(o.Fang, 'ang') ?? MECH.number(scene.vals[MECH.letter(MECH.clean(o.Fang))]?.v ?? '', 'ang') ?? 0;
        const s = o.Fdir === '-' ? -1 : 1, d = p.dir, a = (o.on ? n : 0) * Math.PI / 180, nor = p.nor || [0, 0], R = MECH.size(o) + 2;
        const ux = s * d[0] * Math.cos(a) + nor[0] * Math.sin(a), uy = s * d[1] * Math.cos(a) + nor[1] * Math.sin(a);
        arrow(p.x + ux * R, p.y + uy * R, p.x + ux * (R + 44), p.y + uy * (R + 44), col.err, 3);
        text(label(o.F), p.x + ux * (R + 56), p.y + uy * (R + 56), col.err);
      }
    }
    // The rope of a cylinder is fastened to its axle, on top of it
    for (const o of overlay) for (const i of [0, o.pts.length - 1]) if (obj(o.pts[i].o)?.t === 'round' && o.pts[i].at === 'c') {
      const s = ropePath(o.pts, P).seg[i ? i - 1 : 0], [x, y, a, b] = i ? [s[2], s[3], s[0], s[1]] : s, L = Math.hypot(a - x, b - y) || 1, R = Math.min(L, MECH.size(obj(o.pts[i].o)));
      ctx.strokeStyle = o.id === sel ? col.accent : col.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (a - x) / L * R, y + (b - y) / L * R); ctx.stroke();
    }
    // Which way things move
    if (res?.dirs && res.ok && scene.state !== 'verge' && !drag) for (const o of scene.objs) {
      const s = res.dirs[o.id], p = P[o.id];
      if (!s || o.t === 'pulley') continue;
      const R = MECH.size(o) + 11, n = p.nor || [1, 0], x = p.x + n[0] * R, y = p.y + n[1] * R, d = p.dir;
      arrow(x - s * d[0] * 16, y - s * d[1] * 16, x + s * d[0] * 18, y + s * d[1] * 18, col.ok, 2.6);
    }
    if (pend) {
      for (const p of pend) { ctx.strokeStyle = col.accent; ctx.lineWidth = 3; circle(P[p.o].x, P[p.o].y, MECH.size(obj(p.o)) + 7); ctx.stroke(); }
      if (pend.length > 1) rope(null, pend, col.accent);
    }
  }

  const spinHit = [];
  function paintSpin(ctx, col, text, arrow) {
    spinHit.length = 0;
    const n = scene.parts.length;
    if (!n) { text('Add the parts with the buttons above', W / 2, H / 2, col.axis, 18); return; }
    text('Before', 165, 22, col.axis, 18); text('After', 480, 22, col.axis, 18);
    ctx.strokeStyle = col.grid; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(322, 40); ctx.lineTo(322, H - 20); ctx.stroke();
    const one = (p, cx, cy, small, on) => {
      const rx = (p.shape === 'point' ? 13 : 92) * small, ry = rx * 0.2, h = 24 * small;
      ctx.strokeStyle = on ? col.accent : col.ink; ctx.lineWidth = on ? 3.2 : 1.8; ctx.fillStyle = col.fill;
      if (p.shape === 'point' || p.shape === 'ball' || p.shape === 'shell') {
        const R = p.shape === 'point' ? rx : 24 * small; ctx.beginPath(); ctx.arc(p.shape === 'point' ? cx + 74 * small : cx, cy, R, 0, 7); ctx.fill(); ctx.stroke();
      } else if (/^rod/.test(p.shape)) {
        const x = p.shape === 'rode' ? cx : cx - rx; ctx.beginPath(); ctx.rect(x, cy - 5, p.shape === 'rode' ? rx : 2 * rx, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col.ink; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill();
      } else {
        ctx.beginPath(); ctx.ellipse(cx, cy + h / 2, rx, ry, 0, 0, Math.PI); ctx.lineTo(cx - rx, cy - h / 2); ctx.ellipse(cx, cy - h / 2, rx, ry, 0, Math.PI, 0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy - h / 2, rx, ry, 0, 0, 7); ctx.fill(); ctx.stroke();
        if (p.shape === 'ring') { ctx.fillStyle = col.bg; ctx.beginPath(); ctx.ellipse(cx, cy - h / 2, rx * 0.78, ry * 0.72, 0, 0, 7); ctx.fill(); ctx.stroke(); }
      }
    };
    const turn = (cx, cy, s) => {                          // the arrow that shows it turns, with ω beside it
      ctx.strokeStyle = ctx.fillStyle = col.ok; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.ellipse(cx, cy, 34, 9, 0, 0.35, Math.PI * 1.75); ctx.stroke();
      const x = cx + 34 * Math.cos(0.35), y = cy + 9 * Math.sin(0.35);
      ctx.beginPath(); ctx.moveTo(x + 6, y - 7); ctx.lineTo(x - 8, y - 1); ctx.lineTo(x + 3, y + 7); ctx.closePath(); ctx.fill();
      text(s, cx + 46, cy - 6, col.ok, 17, 'left');
    };
    const what = p => p.shape === 'custom' ? label(p.I) : [p.m, p.r].filter(MECH.clean).map(label).join(', ');
    // the last part is on top, so the first one is lowest
    const gap = Math.min(110, 320 / n), y0 = H - 46, small = Math.min(1, gap / 82);
    scene.parts.forEach((p, i) => {
      const y = y0 - i * gap;
      one(p, 150, y, small, p.id === sel);
      spinHit.push([p.id, y - gap / 2, y + gap / 2]);
      text(what(p), 254, y, col.ink, 17, 'left');
      const v = p.shape === 'point' && p.by === 'v' ? p.v : p.w;
      if (p.shape === 'point' && p.by === 'v') { if (MECH.clean(v)) { arrow(150 + 88 * small, y - 12 * small, 150 + 88 * small + 26, y - 38 * small, col.ok); text(label(v), 150 + 88 * small + 38, y - 38 * small, col.ok); } }
      else if (MECH.clean(v) && MECH.clean(v) !== '0') turn(150, y - 34 * small, label(v));
    });
    const step = Math.min(27, 230 / n);
    scene.parts.forEach((p, i) => one(p, 465, y0 - i * step, 1, p.id === sel));
    turn(465, y0 - (n - 1) * step - 36, label(scene.after || 'ω'));
  }

  // ---------- Fields ----------
  function parts() {
    const l = scene.objs || scene.parts;
    q('.mb-parts').innerHTML = l.map(o => `<button type="button" data-mb="pick" data-id="${o.id}" aria-pressed="${o.id === sel}">${esc(o.name)}</button>`).join('');
  }
  function inspector() {
    const box = q('.mb-insp');
    if (scene.mode === 'spin') {
      const p = scene.parts.find(o => o.id === sel);
      if (!p) { box.innerHTML = ''; return; }
      const rod = /^rod/.test(p.shape), c = p.shape === 'custom';
      box.innerHTML = `<div class="mb-insp-head"><h3>${esc(p.name)}</h3><button type="button" class="btn btn-sm" data-mb="del">Remove</button></div><div class="form-grid">
        ${menu('Shape', 'shape', p.shape, SPIN)}
        ${c ? field('Moment of inertia <i class="m">I</i>', 'I', p.I, 'letter or kg·m²') + field('<i class="m">I</i> after, if it changes', 'I2', p.I2, '', 'same')
          : field('Mass', 'm', p.m, 'letter or kg') + field(rod ? 'Length' : p.shape === 'point' ? 'Distance from the axis' : 'Radius', 'r', p.r, 'letter or m') + field(rod ? 'Length after, if it changes' : 'After, if it changes', 'r2', p.r2, '', 'same')}
        ${p.shape === 'point' ? menu('Before, it', 'by', p.by || 'w', [['w', 'turns with ω'], ['v', 'moves with speed v, straight past the axis']]) : ''}
        ${p.shape === 'point' && p.by === 'v' ? field('Speed before, at right angles to r', 'v', p.v, 'letter or m/s', '0') : field('<i class="m">ω</i> before', 'w', p.w, 'letter or rad/s', '0, not turning')}
      </div><p class="mb-note">Use the same letter twice for things that are equal. Put a minus in front of something that turns the other way.</p>`;
      return;
    }
    const o = obj(sel);
    if (!o) { box.innerHTML = ''; return; }
    let h = '';
    const charge = () => field('Charge', 'q', o.q, 'letter or C', 'none');
    const mass = ph => field('Mass', 'm', o.m, 'letter or kg', ph);
    const force = () => {
      const on = obj(o.on), dirs = !on ? [['+', 'Down'], ['-', 'Up']] : on.inc ? [['+', 'Up the slope'], ['-', 'Down the slope']] : [['+', 'To the right'], ['-', 'To the left']];
      return field('Pushed or pulled with', 'F', o.F, 'letter or N', 'no force') + (MECH.clean(o.F) ? menu('Direction', 'Fdir', o.Fdir, dirs) + (on ? field('Angle above the surface', 'Fang', o.Fang, 'letter or °', '0') : '') : '');
    };
    if (o.t === 'block') h = mass() + charge() + force();
    if (o.t === 'round') h = menu('Shape', 'shape', o.shape, SHAPES) + mass() + field('Radius', 'r', o.r, 'letter or m') + charge() + (o.shape === 'custom' ? field('Moment of inertia <i class="m">I</i>', 'I', o.I, 'letter or kg·m²') : '')
      + (o.on ? menu('On the surface it', 'roll', o.roll ? '1' : '', [['1', 'rolls without slipping'], ['', 'slides without turning']]) : '') + force();
    if (o.t === 'pulley') h = menu('Pulley', 'fixed', o.fixed ? '1' : '', [['1', 'Fixed, it only turns'], ['', 'Moving, carried by a rope']])
      + menu('Mass that turns', 'shape', o.shape || 'none', [['none', 'None (massless, no friction)'], ...SHAPES.filter(s => s[0] !== 'ball' && s[0] !== 'shell')])
      + (o.shape !== 'none' || !o.fixed ? mass(o.shape === 'none' ? '0' : '') : '') + (o.shape === 'custom' ? field('Moment of inertia <i class="m">I</i>', 'I', o.I, 'letter or kg·m²') : '')
      + field('Radius', 'r', o.r, 'letter or m') + field('Inner radius, for a second rope', 'r2', o.r2, 'letter or m', 'none');
    if (o.t === 'surf') h = menu('Surface', 'inc', o.inc ? '1' : '', [['', 'Flat'], ['1', 'Slope']]) + (o.inc ? field('Angle', 'th', o.th, 'letter or °') + menu('Goes up towards the', 'up', o.up, [['r', 'right'], ['l', 'left']]) : '')
      + field('Friction coefficient <i class="m">μ</i>', 'mu', o.mu, 'letter or number', 'smooth');
    if (o.t === 'field') {
      const n = MECH.number(o.ang, 'ang'), std = ['0', '90', '180', '270'].includes(String(n));
      h = field('Strength', 'E', o.E, 'letter or N/C') + menu('Points', 'points', std && !o.other ? String(n) : 'other', [['0', 'to the right'], ['90', 'up'], ['180', 'to the left'], ['270', 'down'], ['other', 'at an angle']])
        + (std && !o.other ? '' : field('Angle, anticlockwise from the right', 'ang', o.ang, 'letter or °'));
    }
    const swing = o.t === 'rope' && MECH.swingOf(scene, o.pts.map(p => p.o).find(i => obj(i).t !== 'fix'));
    if (swing) {
      const still = scene.state !== 'moves';
      h = field('Tension', 'T', o.T, 'letter') + field('Length', 'l', o.l, 'letter or m') + field(still ? 'Angle of the string' : 'Angle at the start', 'a0', o.a0, 'letter or °')
        + (still ? '' : field('Angle where we look', 'a1', o.a1, 'letter or °')) + menu('Angles are from', 'from', o.from, [['down', 'straight down'], ['right', 'the right']]);
    } else if (o.t === 'rope') {
      const ends = [[0, 'First end'], [o.pts.length - 1, 'Other end']];
      h = field('Tension', 'T', o.T, 'letter') + ends.map(([i, name]) => {
        const b = obj(o.pts[i].o);
        if (b.t === 'pulley') return menu(`${name}: ${esc(b.name)}`, 'at' + i, o.pts[i].at, [['c', 'fastened to the axle'], ['rim', 'wound around the rim'], ['in', 'wound around the inner radius']]);
        if (b.t === 'round') return menu(`${name}: ${esc(b.name)}`, 'at' + i, o.pts[i].at, [['c', 'fastened to the centre'], ['rim', 'wound around the rim (on top)']]);
        return '';
      }).join('');
    }
    box.innerHTML = `<div class="mb-insp-head"><h3>${esc(o.name)}</h3><button type="button" class="btn btn-sm" data-mb="del">Remove</button></div>${h ? `<div class="form-grid">${h}</div>` : ''}
      ${swing ? '<p class="mb-note">Angles count anticlockwise. You can also drag the body to where it starts, and its dashed copy to where you want to look.</p>' : ''}
      ${o.t === 'fix' || o.t === 'rope' ? '' : '<p class="mb-note">Use the same letter for things that are equal, such as two masses <i class="m">M</i>. Give the letters their values in the list.</p>'}`;
  }

  // Setup and the list of letters. Built again only when it changes, so typing isn't disturbed.
  function setup() {
    const spin = scene.mode === 'spin', rows = [...(res.symbols || [])];
    const motion = spin ? [] : (res.swing ? ['v', 'v0'] : ['d', 'v', 'v0', 't', 'a']).filter(s => rows.some(r => r.s === s));
    const main = rows.filter(r => !motion.includes(r.s) && r.s !== 'g'), g = rows.filter(r => r.s === 'g');
    const bodies = (scene.objs || []).filter(o => o.t === 'block' || o.t === 'round' || (o.t === 'pulley' && !o.fixed));
    const on = obj(obj(scene.ref)?.on), [pos, neg] = !on ? ['Down', 'Up'] : on.inc ? ['Up the slope', 'Down the slope'] : ['To the right', 'To the left'];
    const seen = scene.view === 'top' ? 'top' : 'side', sw = !!res.swing;
    const now = JSON.stringify([seen, sw, scene.mode, scene.find, scene.state, scene.sense, scene.ref, scene.after, pos, bodies.map(b => b.id + b.name), rows.map(r => [r.s, r.kind, r.err])]);
    if (now === sig) return;
    sig = now;
    const act = document.activeElement, key = act && el.contains(act) && act.dataset.s ? [act.dataset.s, act.dataset.u ?? '', act.type, act.selectionStart, act.selectionEnd] : null;
    q('.mb-setup').innerHTML = spin ? `<div class="form-grid">${field('<i class="m">ω</i> of everything after', 'after', scene.after, 'letter')}</div>`
      : `<div class="form-grid">${menu('What happens', 'state', sw && scene.state !== 'moves' ? 'verge' : scene.state, sw ? [['moves', 'Swings on the string'], ['verge', 'Hangs at rest']] : [['moves', 'Accelerates'], ['const', 'Constant speed'], ['verge', 'At rest, just about to slip']])}
        ${menu('We see it', 'view', seen, [['side', 'From the side'], ['top', 'From above, no gravity']])}
        ${bodies.length ? menu('Speed and distance are for', 'ref', scene.ref, bodies.map(b => [b.id, b.name])) + (sw ? '' : menu('It moves', 'sense', scene.sense, [['auto', 'Work it out'], ['+', pos], ['-', neg]])) : ''}</div>`;
    const NAMES = { d: 'distance moved', v: 'speed at the end', v0: 'speed at the start', t: 'time', a: 'acceleration', g: 'gravity' };
    if (sw) NAMES.v = 'speed where we look';
    const row = r => {
      const val = scene.vals[r.s] || {}, k = MECH.KINDS[r.kind] || MECH.KINDS.num, find = scene.find === r.s, T = !spin && res.ropes?.some(t => r.s === t || r.s.startsWith(t) && /^[a-f]$/.test(r.s.slice(t.length)));
      const ph = r.s === 'g' ? '9.82' : r.s === 'v0' ? '0' : motion.includes(r.s) || T ? 'not given' : 'letter';
      return `<tr${find ? ' class="mb-find"' : ''}><td><label class="mb-radio"><input type="radio" name="mb-find" data-find="${esc(r.s)}"${find ? ' checked' : ''} aria-label="Find ${esc(r.s)}"></label></td>
        <th scope="row"><span class="m">${MECH.sym(r.s)}</span> <small>${T ? 'tension' : NAMES[r.s] || k[0]}</small></th>
        <td>${find ? '<b>find this</b>' : `<input data-s="${esc(r.s)}" value="${esc(val.v)}" placeholder="${ph}" aria-label="Value of ${esc(r.s)}" autocomplete="off" spellcheck="false">`}</td>
        <td>${find ? '' : `<input data-s="${esc(r.s)}" data-u="1" value="${esc(val.u)}" placeholder="±" aria-label="Uncertainty of ${esc(r.s)}" autocomplete="off">`}</td><td class="mb-unit">${k[1]}</td></tr>`;
    };
    const ms = motion.map(s => rows.find(r => r.s === s));
    q('.mb-vals').innerHTML = rows.length ? `<thead><tr><th scope="col">Find</th><th scope="col">Letter</th><th scope="col">Value</th><th scope="col">±</th><th scope="col">Unit</th></tr></thead><tbody>${main.map(row).join('')}${g.map(row).join('')}
      ${ms.length ? `<tr class="mb-sub"><td colspan="5">Motion of ${esc(obj(scene.ref)?.name || 'the part')}: fill in what the question gives</td></tr>${ms.map(row).join('')}` : ''}</tbody>` : '';
    if (key) {
      const back = [...el.querySelectorAll('.mb-vals input')].find(i => i.dataset.s === key[0] && (i.dataset.u ?? '') === key[1]);
      if (back) { back.focus(); try { back.setSelectionRange(key[3], key[4]); } catch {} }
    }
  }

  const unit = (k, o) => o?.unit || MECH.KINDS[k]?.[1] || '';
  const numH = (o, k) => Number.isFinite(o.x) ? `${MECH.fmtPm(o.x, o.u).replace(/^(.* ± .*)$/, unit(k, o) && !/^\(/.test(MECH.fmtPm(o.x, o.u)) ? '($1)' : '$1')}${unit(k, o) === '°' ? '' : ' '}${unit(k, o)}` : '';
  function answer() {
    const box = q('.mb-out'), call = (l, c) => l.length ? `<div class="callout ${c}">${l.map(t => `<div>${/<(span|i|sub|sup)\b/.test(t) ? t : esc(t)}</div>`).join('')}</div>` : '';
    if (res.empty) { box.innerHTML = '<div class="out-box">Place a block or a cylinder to start.</div>'.replace('Place a block or a cylinder', scene.mode === 'spin' ? 'Add a part' : 'Place a block or a cylinder'); return; }
    const A = res.answer;
    let h = '';
    if (A) {
      const n = numH(A, A.kind);
      h += `<div class="mb-ans"><div class="m">${A.name} = ${A.html || `<small>from ${A.eq}</small>`}</div>${n ? `<div class="mb-num">${A.name} = ${n}</div>` : ''}</div>`;
      if (!n && A.missing.length) h += `<p class="mb-note">Give ${A.missing.map(s => `<span class="m">${MECH.sym(s)}</span>`).join(', ')} a value to get a number too.</p>`;
      if (A.parts?.length > 1) {
        const tot = A.parts.reduce((s, p) => s + p[1] ** 2, 0);
        h += `<p class="mb-note">Where the ± comes from: ${A.parts.sort((a, b) => b[1] - a[1]).map(([s, u]) => `<span class="m">${MECH.sym(s)}</span> ${Math.round(100 * u * u / tot)}%`).join(', ')}</p>`;
      }
    } else if (!res.errors.length) h += '<p class="mb-note">Choose what to find in the first column of the list.</p>';
    const steps = res.steps.map(s => `<h4>${s.title}</h4>${s.lines.map(l => `<div class="mb-eq">${l.label ? `<span>${esc(l.label)}</span>` : ''}<div class="m">${l.html}</div></div>`).join('')}${s.foot ? `<p class="mb-note">${s.foot}</p>` : ''}`).join('');
    const outs = res.outputs.length ? `<h4>Also</h4>${res.outputs.map(o => `<div class="mb-eq"><span>${o.label}</span><div class="m">${[o.html === '0' && o.x === 0 ? '' : o.html, numH(o, o.kind)].filter(Boolean).join(' = ')}</div></div>`).join('')}` : '';
    box.innerHTML = `<div class="out-box ${res.errors.length ? 'err' : res.warns.length ? 'warn' : A ? 'ok' : ''}">${call(res.errors, '')}${call(res.warns, '')}${h}${call(res.notes, '')}</div>
      ${steps || outs ? `<div class="out-box mb-steps">${steps}${outs}</div>` : ''}`;
  }

  // ---------- Everything together ----------
  function tools() {
    q('.mb-mode').value = scene.mode;
    q('.mb-tools').innerHTML = scene.mode === 'spin'
      ? [['disc', '+ Disc'], ['ring', '+ Ring'], ['rodc', '+ Rod'], ['point', '+ Small thing'], ['custom', '+ Part with known I']].map(([k, n]) => `<button type="button" data-mb="add" data-k="${k}">${n}</button>`).join('')
      : TOOLS.map(([k, n]) => `<button type="button" data-mb="tool" data-k="${k}" aria-pressed="${k === tool}">${n}</button>`).join('');
    canvas.style.cursor = scene.mode === 'spin' ? 'pointer' : tool === 'select' ? 'grab' : 'crosshair';
    const end = pend && obj(pend[pend.length - 1].o), more = end && (end.t === 'pulley' && pend.length > 1 ? ` Click ${end.name} again to end the rope there.` : '');
    q('.mb-hint').textContent = scene.mode === 'spin' ? 'The lowest part is first in the list. Click a part to change it below.' : pend ? `The rope starts at ${obj(pend[0].o).name}. Click the next pulley, or the thing at the other end.${more} Esc cancels.` : HINT[tool];
  }
  function draw() {
    if (scene.mode === 'ropes') {
      const b = obj(scene.ref);
      for (const o of scene.objs) { const s = MECH.swingOf(scene, o.id); if (s && s.rope.l === undefined) startSwing(s); }
      if (!b) scene.ref = scene.objs.find(o => o.t === 'block' || o.t === 'round')?.id || scene.objs.find(o => o.t === 'pulley' && !o.fixed)?.id || '';
    }
    if (!drag) {
      const now = JSON.stringify(scene);
      if (last && now !== last) { undo.push(last); if (undo.length > 60) undo.shift(); }
      if (now !== last) try { localStorage.setItem(STORE, now); } catch {}
      last = now;
    }
    res = MECH.solve(scene);
    paint(); setup(); answer();
    q('[data-mb=undo]').disabled = !undo.length;
  }
  function all() { tools(); parts(); draw(); inspector(); }
  function open(s) { scene = copy(s); sel = null; pend = null; tool = 'select'; sig = ''; all(); }

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-mb]');
    if (!b) return;
    const k = b.dataset.mb;
    if (k === 'preset') open(presets[b.dataset.i].scene);
    if (k === 'tool') { tool = b.dataset.k; pend = null; tools(); paint(); }
    if (k === 'clear') open(EMPTY[scene.mode]);
    if (k === 'undo' && undo.length) { last = ''; const s = JSON.parse(undo.pop()); open(s); }
    if (k === 'pick') { sel = b.dataset.id; if (tool === 'rope') ropeClick(sel); all(); q(`[data-mb=pick][data-id="${sel}"]`)?.focus(); }
    if (k === 'del' && sel) { if (scene.mode === 'spin') { scene.parts = scene.parts.filter(p => p.id !== sel); sel = null; } else remove(sel); all(); }
    if (k === 'add') {
      const shape = b.dataset.k, p = { id: nid(), name: named({ disc: 'Disc', ring: 'Ring', rodc: 'Rod', point: 'Small thing', custom: 'Part' }[shape]), shape, m: '', r: '', r2: '', I: '', I2: '', w: '', v: '', by: 'w' };
      if (shape === 'custom') p.I = fresh('I'); else { p.m = fresh('m'); p.r = fresh(shape === 'rodc' ? 'L' : 'r'); }
      if (!scene.parts.length) p.w = 'ω1';
      scene.parts.push(p); sel = p.id; all();
    }
  });
  el.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('.mb-vals input[data-s]')) { (scene.vals[t.dataset.s] ||= { v: '', u: '' })[t.dataset.u ? 'u' : 'v'] = t.value; return; }   // the studio redraws after a moment
    if (!t.dataset.k || t.tagName === 'SELECT') return;
    const o = t.closest('.mb-setup') ? scene : (scene.objs || scene.parts).find(p => p.id === sel);
    if (!o) return;
    const had = MECH.clean(o[t.dataset.k]) !== '';
    o[t.dataset.k] = t.value;
    if (t.dataset.k === 'F' && had !== (MECH.clean(t.value) !== '')) {      // the direction fields come and go
      const at = t.selectionStart; inspector();
      const f = q('.mb-insp [data-k=F]'); f.focus(); f.setSelectionRange(at, at);
    }
  });
  el.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('.mb-mode')) { const s = t.value; if (s !== scene.mode) open(EMPTY[s]); return; }
    if (t.dataset.find) { scene.find = t.dataset.find; draw(); q(`[data-find="${CSS.escape(scene.find)}"]`)?.focus(); return; }
    if (t.tagName !== 'SELECT' || !t.dataset.k) return;
    const k = t.dataset.k, v = t.value;
    if (t.closest('.mb-setup')) {
      scene[k] = v;
      const s = MECH.swingOf(scene, scene.ref);
      if (k === 'view') for (const r of scene.objs) if (r.t === 'rope' && r.from) turnFrom(r, v === 'top' ? 'right' : 'down');
      if (k === 'state' && v !== 'moves' && scene.find in MECH.MOTION) scene.find = s ? s.rope.T : (scene.objs.find(o => o.t === 'surf' && MECH.clean(o.mu)) || {}).mu || '';
      if (k === 'state') scene.find = MECH.letter(MECH.clean(scene.find));
      draw(); inspector(); q(`.mb-setup [data-k=${k}]`)?.focus(); return;
    }
    const o = (scene.objs || scene.parts).find(p => p.id === sel);
    if (!o) return;
    if (/^at\d/.test(k)) o.pts[+k.slice(2)].at = v;
    else if (k === 'from') turnFrom(o, v);
    else if (k === 'points') { o.other = v === 'other'; if (!o.other) o.ang = v; }
    else if (k === 'fixed') { const p = MECH.layout(scene)[o.id]; o.fixed = !!v; o.on = null; delete o.stick; o.x = p.x; o.y = p.y; }
    else if (k === 'inc') { o.inc = !!v; if (o.inc && !MECH.clean(o.th)) { o.th = allLetters().has('θ') ? fresh('θ') : 'θ'; if (!scene.vals[o.th]?.v) scene.vals[o.th] = { v: '30', u: '' }; } }
    else o[k] = k === 'roll' ? !!v : v;
    if (o.shape && !['none', 'custom'].includes(o.shape) && !MECH.clean(o.m)) o.m = fresh('m');
    if (o.shape === 'custom' && !MECH.clean(o.I)) o.I = fresh('I');
    const wound = scene.objs?.some(r => r.t === 'rope' && r.pts.some((p, i) => p.o === o.id && (i === 0 || i === r.pts.length - 1) && p.at !== 'c'));
    if (o.t === 'pulley' && (o.shape !== 'none' || wound) && !MECH.clean(o.r)) o.r = fresh('r');
    all(); q(`.mb-insp [data-k=${k}]`)?.focus();
  });

  // Measure a string's angles from another direction, without turning the string
  function turnFrom(r, from) {
    if (r.from === from) return;
    r.from = from;
    for (const k of ['0', '1']) if (MECH.number(r['a' + k] || '0', 'ang') !== null) { r['g' + k] = angle(r, k) + (from === 'right' ? -90 : 90); r['a' + k] = String(r['g' + k]); }
  }

  // ---------- Pointer and keys on the figure ----------
  function hit(x, y, noSurf) {
    const P = MECH.layout(scene), l = [...scene.objs].reverse(), far = (s, pad) => { const dx = s[2] - s[0], dy = s[3] - s[1], t = Math.max(0, Math.min(1, ((x - s[0]) * dx + (y - s[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - s[0] - t * dx, y - s[1] - t * dy) > pad; };
    for (const o of l) if (!['surf', 'rope'].includes(o.t) && Math.hypot(P[o.id].x - x, P[o.id].y - y) < (o.t === 'field' ? 24 : (MECH.size(o) || 8) + 6)) return o;
    if (noSurf) return null;
    for (const o of l) if (o.t === 'rope' && ropePath(o.pts, P).seg.some(s => !far(s, 7))) return o;
    for (const o of l) if (o.t === 'surf') {
      const p = P[o.id];
      if (!far([p.x, p.y, p.x2, p.y2], 9)) return o;
      if (o.inc && (x - p.x) * (x - p.x2) < 0 && y < p.y && y > p.y + (x - p.x) / (p.x2 - p.x) * (p.y2 - p.y)) return o;
    }
    return null;
  }
  const tipFar = (f, x, y) => { const a = MECH.angleOf(scene, f.ang || '0', f.deg ?? 0) * Math.PI / 180; return Math.hypot(f.x + 30 * Math.cos(a) - x, f.y - 30 * Math.sin(a) - y); };
  const grid = v => Math.round(v / 5) * 5;
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return;
    const [x, y] = mouse(e);
    if (scene.mode === 'spin') { sel = spinHit.find(s => y >= s[1] && y < s[2])?.[0] || null; parts(); inspector(); paint(); return; }
    if (tool === 'delete') { const o = hit(x, y); if (o) { remove(o.id); all(); } return; }
    if (tool === 'rope') { const o = hit(x, y, true); if (o) ropeClick(o.id); all(); return; }
    if (tool !== 'select') { sel = place(tool, grid(x), grid(y)).id; tool = 'select'; all(); return; }
    const S = obj(sel), P = MECH.layout(scene);
    if (S?.t === 'surf' && Math.hypot(P[sel].x2 - x, P[sel].y2 - y) < 14) drag = { end: sel };
    else if (S?.t === 'field' && tipFar(S, x, y) < 13) drag = { tip: sel };
    else {
      const ghost = scene.state === 'moves' && !hit(x, y, true) && scene.objs.find(b => P[b.id]?.end && Math.hypot(P[b.id].end.x - x, P[b.id].end.y - y) < 26);
      if (ghost) { sel = MECH.swingOf(scene, ghost.id).rope.id; drag = { ghost: ghost.id }; canvas.setPointerCapture(e.pointerId); parts(); inspector(); paint(); return; }
      const o = hit(x, y); sel = o?.id || null;
      if (o && o.t !== 'rope') drag = { id: o.id, dx: x - P[o.id].x, dy: y - P[o.id].y, x, y };
    }
    if (drag) canvas.setPointerCapture(e.pointerId);
    parts(); inspector(); paint();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const [x, y] = mouse(e), o = obj(drag.id || drag.end || drag.tip || drag.ghost), s = MECH.swingOf(scene, o.id), five = v => Math.round(v / 5) * 5;
    if (drag.id && !drag.on && Math.hypot(x - drag.x, y - drag.y) < 4) return;
    drag.on = true;
    if (drag.tip) { const a = five(Math.atan2(o.y - y, x - o.x) * 180 / Math.PI); setAngle(o, 'ang', 'deg', (a + 360) % 360); }
    else if (s) {
      const r = s.rope, k = drag.ghost ? '1' : '0', bx = drag.ghost ? x : x - drag.dx, by = drag.ghost ? y : y - drag.dy;
      setAngle(r, 'a' + k, 'g' + k, near(five(aim(r, s.fix, bx, by)), angle(r, k)));
      if (!drag.ghost) r.len = Math.round(Math.max(60, Math.min(190, Math.hypot(bx - s.fix.x, by - s.fix.y))));
    } else if (drag.end) {
      const k = o.up === 'l' ? -1 : 1;
      if (o.inc) {
        const a = Math.max(5, Math.min(80, Math.round(Math.atan2(o.y - y, k * (x - o.x)) * 180 / Math.PI)));
        o.deg = a; o.len = Math.max(80, Math.min(560, Math.round(Math.hypot(x - o.x, y - o.y))));
        if (MECH.number(o.th, 'ang') !== null) o.th = String(a);
        else { const s = MECH.letter(MECH.clean(o.th)), v = scene.vals[s]; if (v && MECH.number(v.v, 'ang') !== null && s !== scene.find) { v.v = String(a); const i = q(`.mb-vals input[data-s="${CSS.escape(s)}"]:not([data-u])`); if (i) i.value = v.v; } }
      } else o.len = Math.max(60, Math.min(600, Math.round(x - o.x)));
    } else if (o.t === 'surf') { o.x = Math.max(5, Math.min(W - 5, grid(x - drag.dx))); o.y = Math.max(30, Math.min(H - 12, grid(y - drag.dy))); }
    else settle(o, grid(x - drag.dx), grid(y - drag.dy));
    res = MECH.solve(scene); paint(); answer();
  });
  const drop = () => { if (!drag) return; const moved = drag.on; drag = null; if (moved) all(); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', e => {
    const o = scene.mode === 'ropes' && obj(sel), d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
    if (e.key === 'Escape') { pend = null; tool = 'select'; all(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && o) { e.preventDefault(); remove(sel); all(); }
    else if (d && o && o.t !== 'rope') {
      e.preventDefault();
      const p = MECH.layout(scene)[sel], s = MECH.swingOf(scene, sel);
      if (s) setAngle(s.rope, 'a0', 'g0', angle(s.rope, '0') + (d[0] + -d[1] > 0 ? 5 : -5));
      else if (o.on) o.u = Math.max(0, Math.min(obj(o.on).len, o.u + (d[0] * p.dir[0] + d[1] * p.dir[1] >= 0 ? 5 : -5)));
      else if (o.t === 'surf') { o.x += d[0]; o.y += d[1]; } else settle(o, p.x + d[0], p.y + d[1]);
      all();
    }
  });

  tools(); parts();
  return { draw };
};
