// The calculations behind the figure sketchpads of the Diagram Studio (figures.js draws them): pV and TS cycles, curves
// with their slope and area, energy against distance, throws, heating curves, coils and current loops, stacked boxes.
// It has no drawing or page code, so scripts/check.mjs can run the examples too.
//
// Each function takes the pad's scene (the fields as typed, so numbers are text) and returns plain numbers.
const FIG = (() => {
  const R = 8.314462618, MU0 = 4e-7 * Math.PI, G = 9.82;
  // A typed number: '' is NaN, a comma works as the decimal point.
  const num = s => { const t = String(s ?? '').trim().replace(',', '.').replace('−', '-'); return t === '' ? NaN : Number(t); };
  const has = Number.isFinite;
  const list = s => String(s ?? '').split(/[,;\s]+/).map(num).filter(has);
  const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol * Math.max(Math.abs(a), Math.abs(b), 1e-300);

  // ---------- pV and TS cycles ----------
  // scene {rel, pu, vu, tu, n, f, closed, st: [{n, p, V, T}], ed: [type]}: ed[i] goes from state i to the next one.
  // types: 'line' (straight in the pV diagram), 'p', 'V', 'T', 'S' (what stays constant).
  // rel: p, V and T are multiples of p₁, V₁ and p₁V₁/(nR), for figures with letters on the axes.
  // The logarithms of p, V and T obey linear equations (pV = nRT, and one or two per process), so the blank boxes
  // are found by elimination. A straight line gives no equation.
  const PU = { Pa: 1, kPa: 1e3, bar: 1e5, atm: 101325, MPa: 1e6 }, VU = { 'm³': 1, L: 1e-3, 'cm³': 1e-6 };
  function cycle(sc) {
    const N = sc.st.length, f = num(sc.f) || 3, gam = 1 + 2 / f, rel = !!sc.rel;
    const pu = rel ? 1 : PU[sc.pu], vu = rel ? 1 : VU[sc.vu], C = !rel && sc.tu === '°C' ? 273.15 : 0;
    const errors = [], notes = [], rows = [], nVar = 3 * N, W = 3 * N + 2; // last two columns: ln(nR) and the constant
    const row = (cs, k, why) => { const r = new Array(W).fill(0); for (const [i, c] of cs) r[i] += c; r[W - 1] = k; rows.push({ r, why }); };
    const n = num(sc.n);
    if (rel) row([[nVar, 1]], 0); else if (n > 0) row([[nVar, 1]], Math.log(n * R));
    sc.st.forEach((s, i) => {
      const p = num(s.p) * pu, V = num(s.V) * vu, T = num(s.T) + C;
      for (const [x, k, name] of [[p, 0, 'p'], [V, 1, 'V'], [T, 2, 'T']]) {
        if (!has(x)) continue;
        if (x <= 0) errors.push(`${name} at ${s.n} must be above ${name === 'T' ? 'absolute zero' : 'zero'}.`);
        else row([[3 * i + k, 1]], Math.log(x), `${name} at ${s.n}`);
      }
      row([[3 * i, 1], [3 * i + 1, 1], [3 * i + 2, -1], [nVar, -1]], 0, `pV = nRT at ${s.n}`);
    });
    const E = sc.closed ? N : N - 1;
    for (let i = 0; i < E; i++) {
      const j = (i + 1) % N, t = sc.ed[i] || 'line', why = `the process ${sc.st[i].n}→${sc.st[j].n}`;
      const eq = c => row([...c.map(([k, x]) => [3 * i + k, x]), ...c.map(([k, x]) => [3 * j + k, -x])], 0, why);
      if (t === 'p') eq([[0, 1]]); else if (t === 'V') eq([[1, 1]]); else if (t === 'T') eq([[2, 1]]);
      else if (t === 'S') eq([[0, 1], [1, gam]]);
    }
    if (errors.length) return { ok: false, errors, notes, st: [], ed: [] };
    // Gauss-Jordan
    const piv = [], clash = new Set();
    const M = [];
    for (const { r, why } of rows) {
      const v = r.slice();
      for (let k = 0; k < M.length; k++) { const c = v[piv[k]]; if (c) for (let q = 0; q < W; q++) v[q] -= c * M[k][q]; }
      let b = -1; for (let q = 0; q < W - 1; q++) if (Math.abs(v[q]) > 1e-9 && (b < 0 || Math.abs(v[q]) > Math.abs(v[b]))) b = q;
      if (b < 0) { if (Math.abs(v[W - 1]) > 0.03 && why) clash.add(why); continue; }
      const c = v[b]; for (let q = 0; q < W; q++) v[q] /= c;
      for (const m of M) { const d = m[b]; if (d) for (let q = 0; q < W; q++) m[q] -= d * v[q]; }
      M.push(v); piv.push(b);
    }
    const val = q => { const k = piv.indexOf(q); if (k < 0) return NaN; for (let c = 0; c < W - 1; c++) if (c !== q && Math.abs(M[k][c]) > 1e-9) return NaN; return M[k][W - 1]; };
    // A difference between two unknowns can be known even when they are not.
    const diff = (a, b) => {
      const v = new Array(W).fill(0); v[a] = 1; v[b] -= 1;
      M.forEach((m, k) => { const c = v[piv[k]]; if (c) for (let q = 0; q < W; q++) v[q] -= c * m[q]; });
      return v.slice(0, W - 1).every(x => Math.abs(x) < 1e-9) ? -v[W - 1] : NaN;
    };
    if (clash.size) errors.push(`The numbers don't fit together: check ${[...clash].join(', ')}.`);
    const nR = Math.exp(val(nVar));
    const st = sc.st.map((s, i) => ({ n: s.n, p: Math.exp(val(3 * i)), V: Math.exp(val(3 * i + 1)), T: Math.exp(val(3 * i + 2)) }));
    const ed = [];
    for (let i = 0; i < E; i++) {
      const j = (i + 1) % N, a = st[i], b = st[j];
      const lp = diff(3 * j, 3 * i), lV = diff(3 * j + 1, 3 * i + 1), lT = diff(3 * j + 2, 3 * i + 2);
      const zero = x => has(x) && Math.abs(x) < 0.004;
      let kind = sc.ed[i] || 'line';
      if (kind === 'line') kind = zero(lV) ? 'V' : zero(lp) ? 'p' : 'line';
      const e = { from: a.n, to: b.n, kind, lp, lV, lT, W: NaN, dU: NaN, Q: NaN, dS: NaN };
      const pVa = a.p * a.V, pVb = b.p * b.V;
      if (kind === 'V') e.W = 0;
      else if (kind === 'p') e.W = a.p * (b.V - a.V);
      else if (kind === 'T') e.W = pVa * lV;
      else if (kind === 'S') e.W = (pVa - pVb) * f / 2;
      else e.W = (a.p + b.p) / 2 * (b.V - a.V);
      e.dU = kind === 'T' ? 0 : f / 2 * (pVb - pVa);
      e.Q = kind === 'S' ? 0 : e.dU + e.W;
      e.dSr = kind === 'S' ? 0 : f / 2 * lT + lV; // ΔS/(nR)
      e.dS = e.dSr * nR;
      // Signs that are certain even without the numbers.
      const sg = x => has(x) ? (Math.abs(x) < 1e-9 ? 0 : Math.sign(x)) : NaN;
      e.sW = kind === 'V' ? 0 : sg(lV);
      e.sU = kind === 'T' ? 0 : sg(lT);
      e.sQ = kind === 'S' ? 0 : kind === 'T' ? sg(lV) : kind === 'V' || kind === 'p' ? sg(lT) : has(e.Q) ? sg(Math.abs(e.Q) < 1e-9 * Math.abs(pVa) ? 0 : e.Q) : e.sU === e.sW || e.sU === 0 ? e.sW : NaN;
      // Points along the way, for drawing. A straight line in pV can add heat on one part and remove it on another.
      e.path = []; e.mixed = false;
      if (has(a.p) && has(a.V) && has(b.p) && has(b.V)) {
        let q = 0, up = 0, down = 0, last = pVa;
        for (let k = 0; k <= 48; k++) {
          const u = k / 48; let p, V;
          if (kind === 'T' || kind === 'S') { V = a.V * (b.V / a.V) ** u; p = a.p * (a.V / V) ** (kind === 'T' ? 1 : gam); }
          else { V = a.V + (b.V - a.V) * u; p = a.p + (b.p - a.p) * u; }
          const ds = Math.log(p / a.p) * f / 2 + Math.log(V / a.V) * (f / 2 + 1);
          if (k) { const o = e.path[k - 1], d = f / 2 * (p * V - last) + (p + o.p) / 2 * (V - o.V); if (d > 0) up += d; else down -= d; }
          last = p * V; e.path.push({ p, V, T: p * V / nR, s: ds });
        }
        e.mixed = kind === 'line' && Math.min(up, down) > 0.01 * Math.max(up, down);
        e.up = kind === 'line' ? up : Math.max(e.Q, 0); e.down = kind === 'line' ? down : Math.max(-e.Q, 0);
      }
      ed.push(e);
    }
    // Entropy of each state, measured from the first one, in units of nR
    let s = 0; st.forEach((x, i) => { x.s = s; if (ed[i]) s += ed[i].dSr; });
    const out = { ok: !errors.length, errors, notes, st, ed, nR, n: nR / R, gam, f, rel, known: st.every(x => has(x.p) && has(x.V)) };
    if (sc.closed && ed.every(e => has(e.Q))) {
      out.Wnet = ed.reduce((t, e) => t + e.W, 0);
      out.Qin = ed.reduce((t, e) => t + e.up, 0); out.Qout = ed.reduce((t, e) => t + e.down, 0);
      const big = Math.max(...ed.map(e => Math.abs(e.W)), 1e-300);
      out.dir = Math.abs(out.Wnet) < 1e-6 * big ? 0 : Math.sign(out.Wnet);
      if (out.dir > 0) out.e = out.Wnet / out.Qin;
      if (out.dir < 0) { out.KR = out.Qin / -out.Wnet; out.KP = out.Qout / -out.Wnet; }
      const Ts = [...st.map(x => x.T), ...ed.flatMap(e => e.path.map(x => x.T))].filter(has);
      if (Ts.length) { out.Tmin = Math.min(...Ts); out.Tmax = Math.max(...Ts); out.carnot = 1 - out.Tmin / out.Tmax; }
    }
    return out;
  }

  // ---------- A curve with its slope and area ----------
  // scene {pts: [[x, y]], smooth, c}: c is the start value of the area curve.
  function curve(sc) {
    const P = sc.pts.filter(p => has(p[0]) && has(p[1])).slice().sort((a, b) => a[0] - b[0]).filter((p, i, l) => !i || p[0] > l[i - 1][0]);
    const n = P.length;
    if (n < 2) return { ok: false, errors: ['Click on the top graph to add at least two points.'] };
    // Natural cubic spline: second derivatives m
    const m = new Array(n).fill(0);
    if (sc.smooth && n > 2) {
      const h = i => P[i + 1][0] - P[i][0], u = [0], z = [0];
      for (let i = 1; i < n - 1; i++) {
        const k = 2 * (P[i + 1][0] - P[i - 1][0]) - h(i - 1) * u[i - 1]; u[i] = h(i) / k;
        z[i] = (6 * ((P[i + 1][1] - P[i][1]) / h(i) - (P[i][1] - P[i - 1][1]) / h(i - 1)) - h(i - 1) * z[i - 1]) / k;
      }
      for (let i = n - 2; i > 0; i--) m[i] = z[i] - u[i] * m[i + 1];
    }
    // Slope at each point. Next to a flat piece it is zero, so that a level start or end stays level.
    const sec = i => (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
    const flat = i => i >= 0 && i < n - 1 && P[i][1] === P[i + 1][1];
    const sl = P.map((p, i) => flat(i) || flat(i - 1) ? 0 : i < n - 1 ? sec(i) - (P[i + 1][0] - p[0]) * (2 * m[i] + m[i + 1]) / 6 : sec(i - 1) + (p[0] - P[i - 1][0]) * (m[i - 1] + 2 * m[i]) / 6);
    const out = [], K = Math.max(8, Math.ceil(400 / (n - 1)));
    let A = num(sc.c) || 0;
    for (let i = 0; i < n - 1; i++) {
      const [x0, y0] = P[i], [x1, y1] = P[i + 1], h = x1 - x0;
      for (let k = i && sc.smooth ? 1 : 0; k <= K; k++) {
        const b = k / K, x = x0 + b * h, s0 = sc.smooth ? sl[i] : sec(i), s1 = sc.smooth ? sl[i + 1] : sec(i);
        const y = y0 + (y1 - y0) * b * b * (3 - 2 * b) + h * b * (1 - b) * (s0 * (1 - b) - s1 * b);
        const d = 6 * b * (1 - b) * (y1 - y0) / h + s0 * (1 - b) * (1 - 3 * b) + s1 * b * (3 * b - 2);
        const l = out[out.length - 1];
        if (l) A += (y + l.y) / 2 * (x - l.x);
        out.push({ x, y, d, A });
      }
    }
    const top = Math.max(...out.map(o => Math.abs(o.y))) || 1, dtop = Math.max(...out.map(o => Math.abs(o.d))) || 1;
    const zeros = (key, tol) => {
      // Where the sign changes. A value of exactly zero in between is passed over.
      const z = []; let l = null;
      for (const o of out) {
        if (Math.abs(o[key]) < tol) continue;
        if (l && l[key] * o[key] < 0) z.push({ x: l.x + (o.x - l.x) * l[key] / (l[key] - o[key]), up: o[key] > 0 });
        l = o;
      }
      // Drop crossings that only come from small ripples of the smooth curve on a flat piece
      const big = Math.max(...out.map(o => Math.abs(o[key])));
      const ends = [out[0].x, ...z.map(q => q.x), out[out.length - 1].x];
      const peak = ends.slice(1).map((e, i) => Math.max(0, ...out.filter(o => o.x >= ends[i] && o.x <= e).map(o => Math.abs(o[key]))));
      return z.filter((q, i) => Math.min(peak[i], peak[i + 1]) > 0.06 * big);
    };
    const ext = key => ({ max: out.reduce((a, b) => b[key] > a[key] ? b : a), min: out.reduce((a, b) => b[key] < a[key] ? b : a) });
    return { ok: true, errors: [], P, pts: out, zy: zeros('y', 1e-6 * top), zd: zeros('d', 1e-6 * dtop), ey: ext('y'), ed: ext('d'), eA: ext('A'), end: out[out.length - 1], start: out[0] };
  }

  // ---------- Energy against distance ----------
  // scene {m, g, ang, mu, v0, k, l, zero}: a body moves the distance x down a slope with angle ang (90 = straight down).
  // After the distance l it starts to stretch or press a spring (k). zero: the x where Ug = 0.
  function energy(sc) {
    const m = num(sc.m), g = num(sc.g) || G, th = (has(num(sc.ang)) ? num(sc.ang) : 90) * Math.PI / 180, mu = num(sc.mu) || 0, v0 = num(sc.v0) || 0;
    const k = num(sc.k) || 0, l = num(sc.l) || 0, z = num(sc.zero) || 0;
    if (!(m > 0)) return { ok: false, errors: ['Type the mass.'] };
    const F = m * g * Math.sin(th), fr = mu * m * g * Math.cos(th), K0 = m * v0 * v0 / 2;
    const at = x => {
      const s = Math.max(0, x - l), Us = k * s * s / 2, Ug = F * (z - x), K = K0 + (F - fr) * x - Us;
      return { x, K, Ug, Us, E: K + Ug + Us, lost: fr * x, v: Math.sqrt(Math.max(0, 2 * K / m)) };
    };
    // Where it stops: the first x > 0 with K = 0
    let stop = NaN;
    const a = F - fr;
    if (a < 0) { const x = K0 / -a; if (!k || x <= l) stop = x; }
    if (!has(stop) && k && at(l).K >= 0) { const b = a / k, c = 2 * at(l).K / k; stop = l + b + Math.sqrt(b * b + c); }
    const xm = num(sc.xmax), X = has(stop) && stop > 0 ? (xm > 0 ? Math.min(stop, xm) : stop) : xm > 0 ? xm : 10;
    const vmax = k && a > 0 ? l + a / k : a > 0 ? X : 0;
    return { ok: true, errors: [], at, X, stop: has(stop) && stop <= X * 1.0001 ? stop : NaN, xv: Math.min(vmax, X), l: k ? l : NaN, fr };
  }

  // ---------- Throws ----------
  // scene {v, a: lists, h, g, by: 'land' | 'top' | 'point', mx, my}
  function throws(sc) {
    const g = num(sc.g) || G, h = num(sc.h) || 0, mx = num(sc.mx), my = num(sc.my), out = [];
    for (const v of list(sc.v)) for (const a of list(sc.a)) {
      const r = a * Math.PI / 180, vx = v * Math.cos(r), vy = v * Math.sin(r);
      const T = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g, top = h + Math.max(0, vy) ** 2 / (2 * g), xt = vx * Math.max(0, vy) / g;
      const y = x => h + x * Math.tan(r) - g * x * x / (2 * vx * vx);
      const o = { v, a, T, L: vx * T, top, xt, y, vx, vy };
      if (sc.by === 'top') o.off = Math.hypot(has(mx) ? xt - mx : 0, has(my) ? top - my : 0);
      else if (sc.by === 'point') {
        o.off = Infinity;
        for (let i = 0; i <= 600; i++) { const t = T * i / 600; o.off = Math.min(o.off, Math.hypot(vx * t - mx, h + vy * t - g * t * t / 2 - my)); }
      } else o.off = Math.abs(o.L - mx);
      out.push(o);
    }
    if (!out.length) return { ok: false, errors: ['Type at least one speed and one angle.'] };
    const set = sc.by === 'top' ? has(mx) || has(my) : sc.by === 'point' ? has(mx) && has(my) : has(mx);
    const rank = set ? out.slice().sort((a, b) => a.off - b.off) : out;
    const span = Math.max(...out.map(o => o.L));
    return { ok: true, errors: [], all: out, rank, set, best: set ? rank[0] : null, tie: set ? rank.filter(o => o.off - rank[0].off < 0.004 * span) : [], g, h };
  }

  // ---------- Heating curve ----------
  // scene {pts: [[t, T]], tu, start: 'solid' | 'liquid' | 'gas', m, P}: straight pieces between the points.
  const PH = ['solid', 'liquid', 'gas'];
  function heat(sc) {
    const P = sc.pts.filter(p => has(p[0]) && has(p[1])).slice().sort((a, b) => a[0] - b[0]);
    if (P.length < 2) return { ok: false, errors: ['Click on the graph to add at least two points.'] };
    const span = Math.max(...P.map(p => p[1])) - Math.min(...P.map(p => p[1])) || 1, k = { s: 1, min: 60, h: 3600 }[sc.tu] || 1;
    const m = num(sc.m), pw = Math.abs(num(sc.P)), errors = [], seg = [];
    const up = P[P.length - 1][1] >= P[0][1];
    let ph = Math.max(0, PH.indexOf(sc.start));
    for (let i = 1; i < P.length; i++) {
      const dt = (P[i][0] - P[i - 1][0]) * k, dT = P[i][1] - P[i - 1][1], flat = Math.abs(dT) < 0.01 * span;
      const s = { i, a: P[i - 1], b: P[i], dt, dT, flat };
      if (dt <= 0) { errors.push('Two points have the same time.'); break; }
      s.Q = pw * dt;
      if (flat) {
        const to = ph + (up ? 1 : -1);
        if (to < 0 || to > 2) { errors.push(`Flat piece number ${seg.filter(x => x.flat).length + 1}: there is no phase after ${PH[ph]}. Check the phase at the start.`); break; }
        s.from = PH[ph]; s.to = PH[to]; s.name = up ? (ph === 0 ? 'melting' : 'boiling') : (ph === 2 ? 'condensing' : 'freezing');
        s.L = s.Q / m; ph = to;
      } else { s.phase = PH[ph]; s.c = s.Q / (m * Math.abs(dT)); s.slope = dT / dt; }
      seg.push(s);
    }
    return { ok: !errors.length, errors, seg, up };
  }

  // ---------- Coils on one axis ----------
  // scene {coils: [{x, R, I, N, dir: 1 | -1}], x}: dir 1 = anticlockwise seen from the right end, so B points right.
  function coils(sc) {
    const cs = sc.coils.map((c, i) => ({ i, x: num(c.x), R: num(c.R), I: Math.abs(num(c.I)), N: num(c.N) || 1, dir: +c.dir })).filter(c => has(c.x) && c.R > 0 && has(c.I));
    if (!cs.length) return { ok: false, errors: ['Type a position, a radius and a current for at least one coil.'] };
    const one = (c, x) => c.dir * MU0 * c.N * c.I * c.R ** 2 / (2 * (c.R ** 2 + (x - c.x) ** 2) ** 1.5);
    const B = x => cs.reduce((t, c) => t + one(c, x), 0), x = num(sc.x);
    return { ok: true, errors: [], cs, one, B, x, each: cs.map(c => one(c, x)), at: B(x), same: cs.every(c => c.dir === cs[0].dir) };
  }

  // ---------- A rectangular loop in a field ----------
  // scene {kind: 'wire' | 'field', cur: 1 anticlockwise | -1, i, w, h, turns}
  //   wire:  {I, d, Idir: 1 right | -1 left}: a long horizontal wire a distance d below the loop
  //   field: {Bt, Bb, Bl, Br}: B at each side, positive out of the page; move: the way the loop moves; m: its mass
  function loop(sc) {
    const cur = +sc.cur || 1, i = num(sc.i), w = num(sc.w), h = num(sc.h), N = num(sc.turns) || 1;
    let Bt, Bb, Bl, Br; const S = {};
    if (sc.kind === 'wire') {
      const I = num(sc.I) * (+sc.Idir || 1), d = num(sc.d);
      if (!(d > 0)) return { ok: false, errors: ['Type the distance from the wire to the nearest side.'] };
      const c = MU0 / (2 * Math.PI); // current to the right: B points out of the page above the wire
      Bb = c * I / d; Bt = c * I / (d + h); Bl = Br = c * I / h * Math.log((d + h) / d);
    } else [Bt, Bb, Bl, Br] = ['Bt', 'Bb', 'Bl', 'Br'].map(k => num(sc[k]) || 0);
    if (![i, w, h].every(has)) return { ok: false, errors: ['Type the current and the two side lengths.'] };
    // F = I L × B, with B along z: L = (lx, ly) gives F = (ly·B, −lx·B)
    const side = (lx, ly, B) => ({ B, fx: N * i * ly * B, fy: -N * i * lx * B, lx, ly });
    S.top = side(-cur * w, 0, Bt); S.bottom = side(cur * w, 0, Bb); S.left = side(0, -cur * h, Bl); S.right = side(0, cur * h, Br);
    const fx = S.top.fx + S.bottom.fx + S.left.fx + S.right.fx, fy = S.top.fy + S.bottom.fy + S.left.fy + S.right.fy;
    const out = { ok: true, errors: [], S, fx, fy };
    const m = num(sc.m); if (m > 0) out.ay = fy / m - G;
    // Moving: the flux gains the strip at the front side and loses the one at the back
    const mv = { up: Bt - Bb, down: Bb - Bt, left: Bl - Br, right: Br - Bl }[sc.move];
    if (mv !== undefined) {
      out.dPhi = mv * (sc.move === 'up' || sc.move === 'down' ? w : h); // per metre moved, positive out of the page
      out.ind = Math.abs(out.dPhi) < 1e-15 ? 0 : -Math.sign(out.dPhi); // induced current: 1 anticlockwise
      out.grow = out.ind * cur;
    }
    return out;
  }

  // ---------- Stacked boxes ----------
  // scene {mode: 'count' | 'slip', box: [{n, m, F, rough, mus, muk}], still}: boxes from the top down. F: a horizontal pull
  // on that box (positive right). rough, mus and muk are for the surface under the box; the last one is the floor.
  // still: they stand still or move at a constant speed.
  function stack(sc) {
    const n = sc.box.length, errors = [], B = sc.box, F = B.map(b => num(b.F) || 0), g = G;
    const forces = B.map(() => []);
    const nm = i => i < n ? B[i].n : 'the floor';
    const vertical = (N) => {
      for (let i = 0; i < n; i++) {
        forces[i].push({ t: 'gravity', d: 'down', by: 'the Earth' });
        forces[i].push({ t: 'normal force', d: 'up', by: nm(i + 1), v: N?.[i] });
        if (i) forces[i].push({ t: 'normal force', d: 'down', by: nm(i - 1), v: N?.[i - 1] });
      }
    };
    if (sc.mode === 'count') {
      vertical();
      if (!F.some(Boolean)) errors.push('Choose which box is pulled.');
      else if (sc.still && !B[n - 1].rough) errors.push('On a smooth floor nothing balances the pull, so the boxes must speed up.');
      const dir = Math.sign(F.reduce((a, b) => a + b, 0)) || 1, name = d => d > 0 ? 'right' : 'left';
      for (let i = 0; i < n; i++) {
        if (F[i]) forces[i].push({ t: 'pull', d: name(F[i]), by: 'the rope or hand' });
        const pulledAbove = F.slice(0, i + 1).some(Boolean); // is the pull on this box or one above the surface?
        const floor = i === n - 1;
        if (!B[i].rough) {
          if (!floor && (pulledAbove || !sc.still)) errors.push(`The surface between ${nm(i)} and ${nm(i + 1)} is smooth, so nothing drags the ${pulledAbove ? 'lower' : 'upper'} box along: they can't move together.`);
          continue;
        }
        if (floor) forces[i].push({ t: 'friction', d: name(-dir), by: 'the floor' });
        else if (pulledAbove) { // the boxes under the pull are dragged along by friction from above
          if (sc.still && !B[n - 1].rough) continue;
          forces[i].push({ t: 'friction', d: name(-dir), by: nm(i + 1) }); forces[i + 1].push({ t: 'friction', d: name(dir), by: nm(i) });
        } else if (!sc.still) { forces[i].push({ t: 'friction', d: name(dir), by: nm(i + 1) }); forces[i + 1].push({ t: 'friction', d: name(-dir), by: nm(i) }); }
      }
      return { ok: !errors.length, errors, forces, count: forces.map(f => f.length) };
    }
    const m = B.map(b => num(b.m));
    if (!m.every(x => x > 0)) return { ok: false, errors: ['Type the mass of every box.'], forces };
    const N = []; m.reduce((t, x, i) => N[i] = t + x * g, 0);
    const us = B.map(b => b.rough ? num(b.mus) : 0), uk = B.map((b, i) => b.rough ? (has(num(b.muk)) ? num(b.muk) : us[i]) : 0);
    B.forEach((b, i) => { if (!has(us[i])) us[i] = uk[i]; });
    if (!us.every(has) || !uk.every(has)) return { ok: false, errors: ['Type μ for every rough surface, or choose "Count the forces".'], forces };
    // Each surface sticks (0) or slides (+1: the upper box moves right over the lower one, -1: left). Try them all, few
    // slides first, and keep the first one that fits: f[i] is the friction on the box above surface i.
    const tries = []; for (let c = 0; c < 3 ** n; c++) { let q = c; tries.push(B.map(() => { const s = [0, 1, -1][q % 3]; q = Math.floor(q / 3); return s; })); }
    tries.sort((a, b) => a.filter(Boolean).length - b.filter(Boolean).length);
    for (const s of tries) {
      const a = new Array(n + 1).fill(0), f = new Array(n).fill(0);
      for (let i = 0; i < n; i++) f[i] = s[i] ? -s[i] * uk[i] * N[i] : NaN;
      // groups of boxes that stick together share one acceleration
      let ok = true;
      for (let i = 0; i < n;) {
        let j = i; while (j < n - 1 && !s[j]) j++;
        const ground = j === n - 1 && !s[j];
        const M = m.slice(i, j + 1).reduce((x, y) => x + y, 0), pull = F.slice(i, j + 1).reduce((x, y) => x + y, 0);
        const acc = ground ? 0 : (pull + f[j] - (i ? f[i - 1] : 0)) / M;
        for (let k = i; k <= j; k++) a[k] = acc;
        for (let k = i; k <= j; k++) if (!s[k]) f[k] = m[k] * acc - F[k] + (k ? f[k - 1] : 0);
        i = j + 1;
      }
      for (let i = 0; i < n && ok; i++) ok = s[i] ? s[i] * (a[i] - a[i + 1]) > 1e-9 : Math.abs(f[i]) <= us[i] * N[i] + 1e-9;
      if (!ok) continue;
      vertical(N);
      const name = x => x > 0 ? 'right' : 'left';
      for (let i = 0; i < n; i++) {
        forces[i][0].v = m[i] * g;
        if (F[i]) forces[i].push({ t: 'pull', d: name(F[i]), by: 'the rope or hand', v: Math.abs(F[i]) });
        if (i && Math.abs(f[i - 1]) > 1e-9) forces[i].push({ t: 'friction', d: name(-f[i - 1]), by: nm(i - 1), v: Math.abs(f[i - 1]) });
        if (Math.abs(f[i]) > 1e-9) forces[i].push({ t: 'friction', d: name(f[i]), by: nm(i + 1), v: Math.abs(f[i]) });
      }
      const M = m.reduce((x, y) => x + y, 0);
      return { ok: true, errors, forces, count: forces.map(x => x.length), a: a.slice(0, n), slide: s, f, N, us, uk, acm: m.reduce((t, x, i) => t + x * a[i], 0) / M };
    }
    return { ok: false, errors: ['No motion fits these numbers. Is μk larger than μs somewhere?'], forces };
  }

  return { num, list, near, has, cycle, curve, energy, throws, heat, coils, loop, stack, PU, VU, G };
})();
