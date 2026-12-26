// Additions to the compendium build for this course (scripts/compendium/build.mjs reads this file).
// The compendium is used on paper, so two things are written out while building:
//
// 1. References with numbers. <a data-see="uf-weighted"></a> becomes "section 8.5, page 41", and
//    <div data-index></div> becomes the index, from the lines in each chapter's <!-- index ... --> comment:
//       term | section-id, section-id
//    The page numbers are those of the previous build (compendium.js). When headings moved, the build says so: run it again.
//
// 2. Figures, drawn from a short description in a comment (without the character "greater than"):
//    <figure><!--fig { t: 'array', rows: [{ v: [3, 1, 4], on: [1] }] } --><figcaption>...</figcaption></figure>
//    Shades: on = dark (looked at now), ok = warm with thick border (new, chosen, result), off = pale (finished, ruled out).
//    array  rows: [{ name, v: [..], on, ok, off: [positions], marks: { 2: 'lo' }, bar: [[from, to, 'text']] }], idx: 0 (first index, or false), cell: 30
//    heap   v: [..] (from index 1), on, ok, off: [indices], array: true (also draw the array), tree: false (only the array)
//    tree   root: ['50', ['30', '20', null], '70'] or roots: [..]; null keeps the place of a missing child. End a label with
//           * (on), + (ok) or ~ (off). '^T1' is a triangle (a whole subtree). A node with "a b" is a box with two keys. sub: { '50': 'text' }, up: true (arrows to the parent)
//    graph  at: { a: [0, 0], b: [1, 0] } (in units of 62 px), e: ['a b 4', 'b c - on'] (from, to, weight or -, on | ok | off | x), dir: true, on, ok, off: [vertices], sub: { a: '0' } (under the vertex; subUp: ['a'] puts it above), pos: { 'a b': [dx, dy] } (moves a weight), bend: { 'a b': 14 }
//    list   v: [7, 42], dbl: true, head: 'head', tail: 'tail', on, ok, off, marks: { 1: 'x' }, skip: [[0, 2]] (arrow past nodes), cut: [1] (link after node 1 is gone), nul: false
//    grid   rows: [[1, 2], [3, 4]], on, ok, off: [[row, column]], idx: true, cell: 30
//    plot   x: [0, 10], y: [0, 100], f: [{ f: 'x*x', text: 'n²', dash: true }], vline: [[3, 'n₀']], xlab, ylab, w, h
//    row    items: [figures], text: ['under each'], arrow: true, gap: 26. Wraps to the page width.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const errors = [];
const W = 612;   // the width inside an example box

const INK = '#1d1d1f', NAVY = '#1b3a5c', LINE = '#5b6673', PALE = '#b4bcc5', WARM = '#fbe3cb', WARMLINE = '#b0682a';
const esc = s => String(s).replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const r1 = n => Math.round(n * 10) / 10;
const has = (list, k) => (list || []).some(x => String(x) === String(k));
const kind = (o, k) => has(o.on, k) ? 'on' : has(o.ok, k) ? 'ok' : has(o.off, k) ? 'off' : '';
const FILL = { on: NAVY, ok: WARM, off: '#f7f8f9', '': '#fff' }, STROKE = { on: NAVY, ok: WARMLINE, off: PALE, '': LINE };
const INKS = { on: '#fff', ok: INK, off: '#8a95a3', '': INK }, WIDTH = { on: 1.4, ok: 2.2, off: 1, '': 1.2 };
const wide = (s, size = 12) => [...String(s).replace(/&\w+;/g, 'x')].reduce((n, c) => n + (/[iljt.,:;|'!()\[\] ]/.test(c) ? 0.34 : /[mwMW]/.test(c) ? 0.92 : /[A-Z]/.test(c) ? 0.7 : 0.62), 0) * size;
const text = (x, y, s, o = {}) => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 12}" fill="${o.c || INK}"${o.b ? ' font-weight="600"' : ''}${o.halo ? ' stroke="#fff" stroke-width="4" paint-order="stroke" stroke-linejoin="round"' : ''}>${esc(s)}</text>`;
const box = (x, y, w, h, k, r = 2) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${r}" fill="${FILL[k]}" stroke="${STROKE[k]}" stroke-width="${WIDTH[k]}"/>`;
function line(x1, y1, x2, y2, o = {}) {
  const c = o.c || LINE, w = o.w || 1.2;
  let s = `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}" stroke="${c}" stroke-width="${w}"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>`;
  if (o.arrow) s += head(x2, y2, Math.atan2(y2 - y1, x2 - x1), c, w);
  return s;
}
const head = (x, y, a, c, w = 1.2) => { const L = 6 + w * 1.2, B = 0.42; return `<path d="M${r1(x)} ${r1(y)}L${r1(x - L * Math.cos(a - B))} ${r1(y - L * Math.sin(a - B))}L${r1(x - L * Math.cos(a + B))} ${r1(y - L * Math.sin(a + B))}Z" fill="${c}"/>`; };
const curve = (x1, y1, x2, y2, bend, o = {}) => {   // quadratic, bent to the left of the direction by bend px
  const d = Math.hypot(x2 - x1, y2 - y1) || 1, cx = (x1 + x2) / 2 + (y2 - y1) / d * bend, cy = (y1 + y2) / 2 - (x2 - x1) / d * bend, c = o.c || LINE;
  return { s: `<path d="M${r1(x1)} ${r1(y1)}Q${r1(cx)} ${r1(cy)} ${r1(x2)} ${r1(y2)}" fill="none" stroke="${c}" stroke-width="${o.w || 1.2}"${o.dash ? ' stroke-dasharray="4 3"' : ''}/>` + (o.arrow ? head(x2, y2, Math.atan2(y2 - cy, x2 - cx), c, o.w) : ''), mx: (x1 + 2 * cx + x2) / 4, my: (y1 + 2 * cy + y2) / 4 };
};
const mark = v => { const m = String(v).match(/^(.*?)([*+~]?)$/s); return [m[1], { '*': 'on', '+': 'ok', '~': 'off', '': '' }[m[2]]]; };

const FIG = {
  array(o) {
    const rows = o.rows || [o], names = Math.max(0, ...rows.map(r => r.name ? wide(r.name, 12) + 10 : 0));
    const cell = o.cell || Math.min(32, Math.max(24, ...rows.flatMap(r => r.v.map(v => wide(v ?? '') + 10))));
    const n = Math.max(...rows.map(r => r.v.length)), first = o.idx === undefined ? 0 : o.idx;
    let s = '', y = 0;
    if (first !== false) { for (let i = 0; i < n; i++) s += text(names + cell * (i + 0.5), 10, i + first, { s: 9, c: '#6b7785' }); y = 15; }
    for (const r of rows) {
      if (r.name) s += text(names - 8, y + 18, r.name, { a: 'end', b: 1 });
      const order = r.v.map((_, i) => i).sort((a, b) => WIDTH[kind(r, a)] - WIDTH[kind(r, b)]);
      for (const i of order) { const k = kind(r, i); if (r.v[i] === undefined) continue; s += box(names + cell * i, y, cell, 26, k, 0) + text(names + cell * (i + 0.5), y + 17.5, r.v[i] ?? '', { c: INKS[k], b: k === 'on' || k === 'ok' }); }
      y += 26;
      if (r.marks) { for (const [i, t] of Object.entries(r.marks)) s += line(names + cell * (+i + 0.5), y + 11, names + cell * (+i + 0.5), y + 2, { arrow: 1 }) + text(names + cell * (+i + 0.5), y + 22, t, { s: 10.5 }); y += 26; }
      if (r.bar) { for (const [a, b, t] of r.bar) { const x1 = names + cell * a + 3, x2 = names + cell * (b + 1) - 3; s += `<path d="M${r1(x1)} ${y + 3}v4H${r1(x2)}v-4" fill="none" stroke="${LINE}"/>` + text((x1 + x2) / 2, y + 18, t, { s: 10.5 }); } y += 22; }
      y += o.gap ?? 5;
    }
    return { w: names + cell * n, h: y - (o.gap ?? 5), s, pad: 2 };
  },
  heap(o) {
    const make = i => i > o.v.length ? undefined : (() => { const k = kind(o, i), l = String(o.v[i - 1]) + ({ on: '*', ok: '+', off: '~', '': '' })[k]; const c = [make(2 * i), make(2 * i + 1)]; return c[0] === undefined ? [l] : c[1] === undefined ? [l, c[0], null] : [l, ...c]; })();
    const parts = [];
    if (o.tree !== false && o.v.length) { let i = 0; const q = [make(1)], ids = new Map(); while (q.length) { const x = q.shift(); if (!x) continue; ids.set(x, ++i); q.push(...x.slice(1)); } parts.push(FIG.tree({ root: q[0] || [...ids.keys()][0], ids })); }
    if (o.array || o.tree === false) parts.push(FIG.array({ idx: 1, rows: [{ v: o.v, on: (o.on || []).map(i => i - 1), ok: (o.ok || []).map(i => i - 1), off: (o.off || []).map(i => i - 1) }] }));
    return stack(parts, 12);
  },
  tree(o) {
    const roots = o.roots || [o.root], gapY = o.gap || 44, R = 13;
    let s = '', x0 = 0, h = 0, nodes = '';
    // Every node gets a place from left to right; a parent is centred over its children.
    const size = t => t === null ? 20 : Math.max(26, wide(mark(Array.isArray(t) ? t[0] : t)[0].replace(/^\^/, ''), 12) + (/ |\^/.test(Array.isArray(t) ? t[0] : t) ? 16 : 9)) + 9;
    const place = (t, x, d) => {
      if (t === null || t === undefined) return { w: 28, x: x + 14, none: 1 };
      const kids = Array.isArray(t) ? t.slice(1) : [];
      const own = size(t), at = []; let w = 0;
      for (const k of kids) { const p = place(k, x + w, d + 1); at.push(p); w += p.w; }
      if (w < own && at.length) { const dx = (own - w) / 2; for (const p of at) move(p, dx); }
      const W0 = Math.max(own, w), mid = at.length ? (at[0].x + at[at.length - 1].x) / 2 : x + own / 2;
      return { w: W0, x: mid, d, t, at };
    };
    const move = (p, dx) => { p.x += dx; (p.at || []).forEach(q => move(q, dx)); };
    const draw = p => {
      if (p.none) return;
      const [raw, k] = mark(Array.isArray(p.t) ? p.t[0] : p.t), y = R + 2 + p.d * gapY;
      h = Math.max(h, y + R + 2);
      const multi = / /.test(raw) || o.box, tri = raw.startsWith('^');
      p.at.forEach((q, i) => { if (q.none) return; const n = p.at.length, spread = multi ? (wide(raw) + 10) / 2 : 0, fx = p.x + (n > 1 ? (i / (n - 1) * 2 - 1) * spread : 0), y2 = R + 2 + q.d * gapY;
        const a = Math.atan2(y2 - y, q.x - fx), triq = (Array.isArray(q.t) ? q.t[0] : q.t).startsWith?.('^');
        const sx = multi ? fx : p.x + R * Math.cos(a), sy = multi ? y + 11 : y + R * Math.sin(a), ex = triq || multi ? q.x : q.x - R * Math.cos(a), ey = triq ? y2 - R : multi ? y2 - 11 : y2 - R * Math.sin(a);
        s += o.up ? line(ex, ey, sx, sy, { arrow: 1 }) : line(sx, sy, ex, ey); draw(q); });
      const label = tri ? raw.slice(1) : raw, w = wide(label) + 14;
      if (tri) nodes += `<path d="M${r1(p.x)} ${r1(y - R)}L${r1(p.x - w / 2 - 5)} ${r1(y + R + 6)}H${r1(p.x + w / 2 + 5)}Z" fill="${FILL[k]}" stroke="${STROKE[k]}" stroke-width="${WIDTH[k]}"/>` + text(p.x, y + 13, label, { c: INKS[k], s: 11 }), h = Math.max(h, y + R + 8);
      else if (multi) { nodes += box(p.x - w / 2, y - 11, w, 22, k, 4) + text(p.x, y + 4.3, label.replace(/ /g, '  '), { c: INKS[k], b: k === 'on' || k === 'ok' }); }
      else { const rw = Math.max(R, (w - 4) / 2); nodes += `<rect x="${r1(p.x - rw)}" y="${y - R}" width="${r1(2 * rw)}" height="${2 * R}" rx="${R}" fill="${FILL[k]}" stroke="${STROKE[k]}" stroke-width="${WIDTH[k]}"/>` + text(p.x, y + 4.3, label, { c: INKS[k], b: k === 'on' || k === 'ok' }); }
      const under = o.ids?.get(p.t) ?? o.sub?.[label];
      const right = o.ids && p.at.length;   // array indices: to the upper right, but under a leaf, where nothing is in the way
      if (under !== undefined) { nodes += text(p.x + (right ? (multi ? w / 2 : R) + 3 : 0), right ? y - 7 : y + R + (o.ids ? 10 : 11), under, { s: 9, c: '#6b7785', a: right ? 'start' : 'middle', halo: 1 }); h = Math.max(h, y + R + (right ? 2 : 14)); }
    };
    for (const t of roots) { const p = place(t, x0, 0); draw(p); x0 += p.w + (o.space ?? 8); }
    return { w: x0 - (o.space ?? 8) + (o.ids ? 8 : 0), h, s: s + nodes, pad: 5 };
  },
  graph(o) {
    const U = o.unit || 62, R = o.r || 13, P = Object.fromEntries(Object.entries(o.at).map(([k, [x, y]]) => [k, [x * U, y * U]]));
    const xs = Object.values(P).map(p => p[0]), ys = Object.values(P).map(p => p[1]), dx = R + 4 - Math.min(...xs), dy = R + 4 - Math.min(...ys);
    for (const p of Object.values(P)) { p[0] += dx; p[1] += dy; }
    const E = o.e.map(e => e.trim().split(/\s+/)), set = new Set(E.map(e => e[0] + ' ' + e[1]));
    let s = '', labels = '', nodes = '';
    for (const [a, b, w = '-', k = ''] of E) {
      if (!P[a] || !P[b]) throw new Error(`edge ${a} ${b}: unknown vertex`);
      const [x1, y1] = P[a], [x2, y2] = P[b], d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const st = { on: { c: NAVY, w: 3.2 }, ok: { c: WARMLINE, w: 3.2 }, off: { c: PALE, w: 1.1 }, x: { c: LINE, w: 1.2, dash: 1 }, '': { c: LINE, w: 1.3 } }[k];
      const two = o.dir && set.has(b + ' ' + a), bent = (o.bend || {})[a + ' ' + b] ?? (two ? 14 : 0);
      let mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (bent) { const q = Math.sign(bent) * 0.42, ca = Math.atan2(uy, ux); const c = curve(x1 + R * Math.cos(ca - q), y1 + R * Math.sin(ca - q), x2 - (R + 1) * Math.cos(ca + q), y2 - (R + 1) * Math.sin(ca + q), bent, { ...st, arrow: o.dir }); s += c.s; mx = c.mx; my = c.my; }
      else s += line(x1 + ux * R, y1 + uy * R, x2 - ux * (R + 1), y2 - uy * (R + 1), { ...st, arrow: o.dir });
      if (k === 'x') s += text(mx, my + (w === '-' ? 4 : 16), '×', { b: 1, s: 15, c: WARMLINE, halo: 1 });
      if (w !== '-') { const neg = /^-\d/.test(w), t = (o.pos || {})[a + ' ' + b] || (neg ? [12, -6] : 0); labels += text(mx + (t ? t[0] : 0), my + 4 + (t ? t[1] : 0), neg ? '\u2212' + w.slice(1) : w, { s: 11.5, b: k === 'on' || k === 'ok', c: k === 'off' ? '#8a95a3' : INK, halo: 1 }); }
    }
    for (const [v, [x, y]] of Object.entries(P)) {
      const k = kind(o, v), l = o.label?.[v] ?? v, rw = Math.max(R, wide(l) / 2 + 5);
      nodes += `<rect x="${r1(x - rw)}" y="${r1(y - R)}" width="${r1(2 * rw)}" height="${2 * R}" rx="${R}" fill="${FILL[k]}" stroke="${STROKE[k]}" stroke-width="${WIDTH[k]}"/>` + text(x, y + 4.3, l, { c: INKS[k], b: k === 'on' || k === 'ok' });
      if (o.sub?.[v] !== undefined) nodes += text(x, has(o.subUp, v) ? y - R - 5 : y + R + 11, o.sub[v], { s: 10.5, c: WARMLINE, b: 1, halo: 1 });
    }
    return { w: Math.max(...Object.values(P).map(p => p[0])) + R + 4, h: Math.max(...Object.values(P).map(p => p[1])) + R + (o.sub ? 14 : 4), s: s + nodes + labels, pad: o.subUp ? 14 : 8 };
  },
  list(o) {
    const cell = Math.max(28, ...o.v.map(v => wide(v) + 12)), ptr = o.dbl ? 0 : 14, step = cell + ptr + 30, top = o.skip ? 26 : 4;
    let s = '', x = 0;
    const name = (t, i) => text(x + step * i + cell / 2, top + 26 + 24, t, { s: 10.5 }) + line(x + step * i + cell / 2, top + 26 + 14, x + step * i + cell / 2, top + 28, { arrow: 1 });
    if (o.head && !o.headBelow) { const w = wide(o.head, 11); s += text(0, top + 17, o.head, { a: 'start', s: 11 }) + line(w + 5, top + 13, w + 27, top + 13, { arrow: 1 }); x = w + 28; }
    o.v.forEach((v, i) => {
      const k = kind(o, i), X = x + step * i, last = i === o.v.length - 1;
      s += box(X, top, cell, 26, k, 0) + text(X + cell / 2, top + 17.5, v, { c: INKS[k], b: k === 'on' || k === 'ok' });
      if (ptr) s += box(X + cell, top, ptr, 26, k === 'on' ? '' : k, 0) + `<circle cx="${r1(X + cell + ptr / 2)}" cy="${top + 13}" r="2.2" fill="${LINE}"/>`;
      if (last && o.nul === false) return;
      const c = has(o.cut, i) ? { dash: 1, c: PALE, arrow: 1 } : { arrow: 1 };
      if (o.dbl) { if (!last) s += line(X + cell + 1, top + 8, X + step - 1, top + 8, c) + line(X + step - 1, top + 18, X + cell + 1, top + 18, c); }
      else s += line(X + cell + ptr / 2, top + 13, X + step - 1, top + 13, c) + (last ? text(X + step + 2, top + 17, 'null', { a: 'start', s: 11 }) : '');
    });
    for (const [a, b] of o.skip || []) s += curve(x + step * a + cell + ptr / 2, top - 1, x + step * b + cell / 2, top - 1, 30, { arrow: 1, c: WARMLINE, w: 1.8 }).s;
    for (const [i, t] of Object.entries(o.marks || {})) s += name(t, +i);
    if (o.tail) s += name(o.tail, o.v.length - 1);
    const n = o.v.length;
    return { w: x + step * n - 30 + (o.dbl || o.nul === false ? 0 : 56), h: top + 26 + (o.marks || o.tail ? 28 : 2), s, pad: 2 };
  },
  grid(o) {
    const c = o.cell || 28, d = o.idx ? 16 : 0, at = (l, i, j) => (l || []).some(p => p[0] === i && p[1] === j); let s = '';
    const all = o.rows.flatMap((r, i) => r.map((v, j) => ({ v, i, j, k: at(o.on, i, j) ? 'on' : at(o.ok, i, j) ? 'ok' : at(o.off, i, j) ? 'off' : '' }))).sort((a, b) => WIDTH[a.k] - WIDTH[b.k]);
    for (const { v, i, j, k } of all) s += (v === '#' ? `<rect x="${d + c * j}" y="${d + c * i}" width="${c}" height="${c}" fill="#5b6673" stroke="#5b6673"/>` : box(d + c * j, d + c * i, c, c, k, 0) + text(d + c * (j + 0.5), d + c * (i + 0.5) + 4.3, v ?? '', { c: INKS[k], b: !!k && k !== 'off' }));
    if (o.idx) { o.rows[0].forEach((_, j) => s += text(d + c * (j + 0.5), 11, j, { s: 9, c: '#6b7785' })); o.rows.forEach((_, i) => s += text(6, d + c * (i + 0.5) + 4, i, { s: 9, c: '#6b7785' })); }
    return { w: d + c * o.rows[0].length, h: d + c * o.rows.length, s, pad: 2 };
  },
  plot(o) {
    const w = o.w || 250, h = o.h || 150, L = 14, B = 18, X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * w, Y = v => 8 + h - (v - o.y[0]) / (o.y[1] - o.y[0]) * h;
    let s = line(L, 8 + h, L + w + 8, 8 + h, { arrow: 1 }) + line(L, 8 + h, L, 0, { arrow: 1 }), right = 0;
    if (o.xlab) s += text(L + w, 8 + h + 14, o.xlab, { s: 11 });
    if (o.ylab) s += text(L + 8, 10, o.ylab, { s: 11, a: 'start' });
    for (const [v, t] of o.vline || []) s += line(X(v), 8 + h, X(v), 8, { dash: 1, c: PALE }) + text(X(v), 8 + h + 14, t, { s: 11 });
    for (const g of o.f) {
      const fn = new Function('x', 'with (Math) return (' + g.f + ')'), pts = []; let lastp;
      for (let i = 0; i <= 200; i++) { const x = o.x[0] + (o.x[1] - o.x[0]) * i / 200, y = fn(x); if (Number.isFinite(y) && y >= o.y[0] && y <= o.y[1]) { pts.push(`${r1(X(x))} ${r1(Y(y))}`); lastp = [X(x), Y(y)]; } else if (pts.length && y > o.y[1]) break; }
      s += `<path d="M${pts.join('L')}" fill="none" stroke="${g.c === 'ok' ? WARMLINE : NAVY}" stroke-width="${g.dash ? 1.4 : 2}"${g.dash ? ' stroke-dasharray="5 3"' : ''}/>`;
      if (g.text) { const end = lastp[0] > L + w - 2; s += text(lastp[0] + (end ? 5 : 0), Math.max(12, lastp[1] + (end ? 4 : -4)), g.text, { s: 11, a: end ? 'start' : 'middle', halo: 1 }); if (end) right = Math.max(right, wide(g.text, 11) + 6); }
    }
    return { w: L + w + Math.max(12, right), h: 8 + h + B, s, pad: 4 };
  },
  row(o) {
    const gap = o.gap ?? 26, items = o.items.map((f, i) => { const d = draw(f), t = o.text?.[i]; return { d, t, w: Math.max(d.w, t ? wide(t, 11) + 4 : 0) }; });
    const lines = [[]]; let x = 0;
    for (const it of items) { if (x + it.w > W && x) { lines.push([]); x = 0; } lines[lines.length - 1].push(it); x += it.w + gap; }
    let s = '', y = 0;
    const parts = [], full = Math.max(...lines.map(l => l.reduce((n, i) => n + i.w, 0) + gap * (l.length - 1)));
    lines.forEach((l, li) => {
      const h = Math.max(...l.map(i => i.d.h)), from = s.length, y0 = y; x = 0;
      l.forEach((it, i) => {
        s += `<g transform="translate(${r1(x + (it.w - it.d.w) / 2)} ${r1(y + (o.middle ? (h - it.d.h) / 2 : 0))})">${it.d.s}</g>`;
        if (it.t) s += text(x + it.w / 2, y + h + 15, it.t, { s: 11, b: 1, c: NAVY });
        x += it.w + gap;
        if (o.arrow && !(li === lines.length - 1 && i === l.length - 1)) s += line(x - gap + 4, y + h / 2, x - 4, y + h / 2, { arrow: 1, w: 1.6 });
      });
      y += h + (l.some(i => i.t) ? 22 : 4) + (li < lines.length - 1 ? 12 : 0);
      parts.push({ s: s.slice(from), y: y0, h: y - y0 });
    });
    return { w: full + (o.arrow && lines.length > 1 ? gap : 0), h: y, s, pad: 2, parts };
  },
  stack(o) { return stack(o.items.map(draw), o.gap ?? 14); },
};
function stack(parts, gap) { const w = Math.max(...parts.map(p => p.w)); let y = 0, s = ''; for (const p of parts) { s += `<g transform="translate(${r1((w - p.w) / 2)} ${r1(y)})">${p.s}</g>`; y += p.h + gap; } return { w, h: y - gap, s, pad: 5 }; }
function draw(o) { if (!FIG[o.t]) throw new Error(`unknown figure "${o.t}"`); return FIG[o.t](o); }
function svg(src, f) {
  try {
    const d = draw(new Function(`return (${src})`)()), p = d.pad ?? 4, w = d.w + 2 * p, h = d.h + 2 * p;
    if (w > 660) errors.push(`${f}: figure is ${Math.round(w)} px wide, more than the page (650): ${src.trim().slice(0, 70)}`);
    const out = (s, y, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w)}" height="${Math.ceil(h)}" viewBox="${-p} ${r1(y)} ${r1(w)} ${r1(h)}" font-family="Inter, sans-serif">${s}</svg>`;
    // A row that wraps is one drawing per line, so that a page can end between the lines.
    return d.parts?.length > 1 ? d.parts.map(q => `<div style="break-inside:avoid;line-height:0">${out(q.s, q.y - p, q.h + 2 * p)}</div>`).join('') : out(d.s, -p, h);
  } catch (e) { errors.push(`${f}: figure: ${e.message}: ${src.trim().slice(0, 90)}`); return ''; }
}

// Section numbers from the chapter files, page numbers from the last build.
const dir = join(root, 'chapters'), files = readdirSync(dir).filter(f => /^\d\d.*\.html$/.test(f)).sort();
const numbers = {}, terms = [];
let ch = 0;
for (const f of files) {
  const html = readFileSync(join(dir, f), 'utf8'); let sec = 0;
  for (const m of html.matchAll(/<h([123])[^>]*\bid="([^"]+)"/g)) { if (m[1] === '1') { ch++; sec = 0; numbers[m[2]] = `chapter ${ch}`; } else if (m[1] === '2') numbers[m[2]] = `section ${ch}.${++sec}`; else numbers[m[2]] = `section ${ch}.${sec}`; }
  for (const m of html.matchAll(/<!--\s*index\s([\s\S]*?)-->/g)) for (const l of m[1].split('\n').map(l => l.trim()).filter(Boolean)) { const [term, ids] = l.split('|'); if (!ids) { errors.push(`${f}: index line "${l}" has no section`); continue; } terms.push([term.trim(), ids.split(',').map(i => i.trim())]); }
}
const pagesNow = () => { const f = join(root, '..', 'compendium.js'), out = {}; if (existsSync(f)) for (const m of readFileSync(f, 'utf8').matchAll(/"?([\w-]+)"?:\s*\["[^"]*",\s*"(?:[^"\\]|\\.)*",\s*(\d+)\]/g)) out[m[1]] = +m[2]; return out; };
const pages = pagesNow(), used = new Set();
const page = (id, f) => { if (!numbers[id]) errors.push(`${f}: reference to unknown section "${id}"`); used.add(id); return pages[id] ?? '?'; };
process.on('exit', () => { const now = pagesNow(), moved = [...used].filter(id => now[id] !== pages[id]); if (moved.length && !process.argv.includes('--only')) console.log(`Page numbers in ${moved.length} references are from the last build. Run the build again until this line is gone.`); });

function index(f) {
  const all = {};
  for (const [t, ids] of terms) all[t] = [...new Set([...(all[t] || []), ...ids])];
  const key = t => t.toLowerCase().replace(/^[^a-z0-9]+/, ''), letters = {};
  for (const t of Object.keys(all).sort((a, b) => key(a).localeCompare(key(b), 'en'))) (letters[/^[a-z]/.test(key(t)) ? key(t)[0].toUpperCase() : 'Symbols'] ||= []).push(t);
  return '<div class="toc">' + Object.entries(letters).map(([l, ts]) => ts.map((t, i) => {
    const pg = [...new Map(all[t].map(id => [page(id, f), id])).entries()].sort((a, b) => a[0] - b[0]).map(([p, id]) => `<a href="#${id}" style="flex:none">${p}</a>`).join(', ');
    const row = `<div class="r"><span style="flex:1">${esc(t)}</span><span class="pg">${pg}</span></div>`;
    return i ? row : `<div style="break-inside:avoid"><div style="font-weight:600;color:#1b3a5c;margin-top:5pt">${l}</div>${row}</div>`;
  }).join('')).join('') + '</div>';
}

// Page breaks: the title of a long example stays with what follows it, and a text line with the table or figure under it.
const BREAKS = `<style>.example.long>.h,.example.long>p:has(+table),.example.long>p:has(+figure),.example.long>p:has(+pre),.example.long>p:has(+.src){break-after:avoid;break-inside:avoid}.example.long>.src{break-before:avoid}.example.long>.h+.src{break-after:avoid}p{orphans:2;widows:2}tr{break-inside:avoid}.part{break-after:avoid}.toc .n{min-width:25pt}</style>`;

export default {
  errors,
  chapter(html, f) {
    return BREAKS + html
      .replace(/<!--fig\s([\s\S]*?)-->/g, (_, s) => { if (s.includes('>')) errors.push(`${f}: a figure description must not contain ">"`); return svg(s, f); })
      .replace(/<pre>/g, '<pre style="break-inside:avoid">')   // code is not cut by a page break
      .replace(/<figure>(?=\s*<div style="break-inside)/g, '<figure style="break-inside:auto">')
      .replace(/<!--\s*index\s[\s\S]*?-->/g, '')
      .replace(/<a data-see="([^"]+)"><\/a>/g, (_, id) => `<a href="#${id}">${numbers[id] || '?'}, page ${page(id, f)}</a>`)
      .replace(/<div data-index><\/div>/g, () => index(f));
  },
};
