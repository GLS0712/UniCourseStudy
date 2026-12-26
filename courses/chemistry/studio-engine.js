// The chemistry behind the Diagram Studio (diagrams.js), without any page code: molecules as graphs (formulas, names,
// functional groups, hybridization, isomers, polymers), Lewis structures and VSEPR shapes, complexes, electron
// configurations, unit cells and rate plots. Everything is worked out here, so it needs no internet.
//
// A molecule is { atoms: [{ el, q, x, y }], bonds: [{ a, b, o }] }: element, charge and position, and which two atoms
// a bond joins and its order. Hydrogens on carbon and heteroatoms are not atoms; hCount works them out. The element
// "*" is the open end of a polymer's repeat unit.
// scripts/check.mjs runs the exam questions in studio-cases.js against these functions.
const CHEM = (() => {
  /* ---------- Elements ---------- */
  const SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  const MASS = [1.008, 4.0026, 6.94, 9.0122, 10.81, 12.011, 14.007, 15.999, 18.998, 20.180, 22.990, 24.305, 26.982, 28.085, 30.974, 32.06, 35.45, 39.95, 39.098, 40.078, 44.956, 47.867, 50.942, 51.996, 54.938, 55.845, 58.933, 58.693, 63.546, 65.38, 69.723, 72.630, 74.922, 78.971, 79.904, 83.798, 85.468, 87.62, 88.906, 91.224, 92.906, 95.95, 97, 101.07, 102.91, 106.42, 107.87, 112.41, 114.82, 118.71, 121.76, 127.60, 126.90, 131.29, 132.91, 137.33, 138.91, 140.12, 140.91, 144.24, 145, 150.36, 151.96, 157.25, 158.93, 162.50, 164.93, 167.26, 168.93, 173.05, 174.97, 178.49, 180.95, 183.84, 186.21, 190.23, 192.22, 195.08, 196.97, 200.59, 204.38, 207.2, 208.98, 209, 210, 222, 223, 226, 227, 232.04, 231.04, 238.03, 237, 244, 243, 247, 247, 251, 252, 257, 258, 259, 262, 267, 270, 269, 270, 270, 278, 281, 281, 285, 286, 289, 289, 293, 293, 294];
  // Electronegativities as in the textbook's table (one decimal).
  const EN = {};
  'H2.1 Li1.0 Be1.5 B2.0 C2.5 N3.0 O3.5 F4.0 Na0.9 Mg1.2 Al1.5 Si1.8 P2.1 S2.5 Cl3.0 K0.8 Ca1.0 Sc1.3 Ti1.5 V1.6 Cr1.6 Mn1.5 Fe1.8 Co1.9 Ni1.9 Cu1.9 Zn1.6 Ga1.6 Ge1.8 As2.0 Se2.4 Br2.8 Kr3.0 Rb0.8 Sr1.0 Y1.2 Zr1.4 Nb1.6 Mo1.8 Tc1.9 Ru2.2 Rh2.2 Pd2.2 Ag1.9 Cd1.7 In1.7 Sn1.8 Sb1.9 Te2.1 I2.5 Xe2.6 Cs0.7 Ba0.9 La1.1 Hf1.3 Ta1.5 W1.7 Re1.9 Os2.2 Ir2.2 Pt2.2 Au2.4 Hg1.9 Tl1.8 Pb1.9 Bi1.9 Po2.0 At2.2 Fr0.7 Ra0.9'
    .split(' ').forEach(s => { const m = s.match(/^([A-Z][a-z]?)(.+)$/); EN[m[1]] = +m[2]; });
  const Z = {}; SYM.forEach((s, i) => { Z[s] = i + 1; });
  const mass = el => el === '*' ? 0 : MASS[Z[el] - 1];
  const NOBLE = [2, 10, 18, 36, 54, 86, 118];
  const period = z => NOBLE.findIndex(n => z <= n) + 1;
  // Group 1-18 (0 for the f-block).
  function group(z) {
    if (z === 1) return 1; if (z === 2) return 18;
    const p = period(z), k = z - NOBLE[p - 2];
    if (p <= 3) return k <= 2 ? k : k + 10;
    if (p <= 5) return k;
    if (k <= 3) return k;
    if (k <= 17) return 0;
    return k - 14;
  }
  const valence = el => { const g = group(Z[el]); return g > 12 ? g - 10 : el === 'He' ? 2 : g; };
  const HAL = new Set(['F', 'Cl', 'Br', 'I']);
  const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const NA = 6.02214076e23, R = 8.314462618;

  /* ---------- Formulas ---------- */
  // Reads PO4^3-, PO4 3-, PO₄³⁻, NO3-, Fe3+, [Fe(CN)6]4-, CuSO4. mono: a digit before the sign of a one-element formula
  // is the charge (Fe3+), as for electron configurations; else it counts atoms (N3- is azide).
  function parseFormula(text, { mono = false } = {}) {
    let s = String(text).trim().replace(/[−–]/g, '-').replace(/[₀-₉]/g, c => SUB.indexOf(c));
    let q = 0, m;
    if ((m = s.match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/))) {
      q = (m[1] ? +[...m[1]].map(c => SUP.indexOf(c)).join('') : 1) * (m[2] === '⁺' ? 1 : -1); s = s.slice(0, m.index);
    } else if ((m = s.match(/\^\s*\(?(\d*)([+-])\)?$/)) || (m = s.match(/\^\s*\(?([+-])(\d+)\)?$/)) || (m = s.match(/(?<=[\])\w])\s+(\d*)([+-])$/)) || (m = s.match(/(?<=\])(\d*)([+-])$/))) {
      const sign = /[+-]/.test(m[1]) ? m[1] : m[2], n = /[+-]/.test(m[1]) ? m[2] : m[1];
      q = (n ? +n : 1) * (sign === '+' ? 1 : -1); s = s.slice(0, m.index);
    } else if ((m = s.match(/(\d*)([+-]+)$/))) {
      const sign = m[2][0] === '+' ? 1 : -1, d = m[1], one = /^[A-Z][a-z]?$/.test(s.slice(0, m.index));
      if (m[2].length > 1) { q = m[2].length * sign; s = s.slice(0, s.length - m[2].length); }
      else if (d.length > 1 || (d && one && (mono || ['+'].includes(m[2]) || !['N', 'O', 'I', 'Br', 'C', 'S'].includes(s.slice(0, m.index))))) { q = +d.slice(-1) * sign; s = s.slice(0, s.length - 2); }
      else { q = sign; s = s.slice(0, -1); }
    }
    s = s.replace(/[\s^]/g, '').replace(/·/g, '.');
    const counts = {}, order = [];
    const add = (el, n) => { if (!(el in counts)) { counts[el] = 0; order.push(el); } counts[el] += n; };
    function read(str, k) {
      let i = 0;
      while (i < str.length) {
        const c = str[i];
        if (c === '(' || c === '[') {
          let d = 1, j = i + 1;
          while (j < str.length && d) { if ('(['.includes(str[j])) d++; if (')]'.includes(str[j])) d--; j++; }
          if (d) throw new Error('A bracket is missing.');
          const n = str.slice(j).match(/^\d*/)[0]; read(str.slice(i + 1, j - 1), k * (n ? +n : 1)); i = j + n.length;
        } else {
          const t = str.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
          let el = t?.[1];
          if (el && !Z[el] && Z[el[0]]) el = el[0];
          if (!el || !Z[el]) throw new Error(`"${str.slice(i, i + 2)}" is not an element. Write symbols with a capital letter, as in PO4^3-.`);
          const n = str.slice(i + el.length).match(/^\d*/)[0];
          add(el, k * (n ? +n : 1)); i += el.length + n.length;
        }
      }
    }
    if (!s) throw new Error('Write a formula, for example PO4^3-.');
    for (const part of s.split('.')) { const h = part.match(/^\d+/)?.[0] || ''; read(part.slice(h.length), h ? +h : 1); }
    return { counts, order, q, text: s };
  }
  const chargeText = q => q ? (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−') : '';
  const formulaHtml = (counts, q = 0, order) => {
    const ks = order || hill(counts);
    return ks.filter(k => counts[k]).map(k => k + (counts[k] > 1 ? `<sub>${counts[k]}</sub>` : '')).join('') + (q ? `<sup>${chargeText(q)}</sup>` : '');
  };
  // Hill order: C, H, then alphabetical.
  const hill = counts => { const k = Object.keys(counts).filter(e => e !== '*').sort(); return counts.C ? ['C', ...(counts.H ? ['H'] : []), ...k.filter(e => e !== 'C' && e !== 'H')] : k; };
  const molarMass = counts => Object.entries(counts).reduce((s, [e, n]) => s + mass(e) * n, 0);

  /* ---------- Molecules as graphs ---------- */
  const VAL = { C: [4], N: [3, 5], O: [2], S: [2, 4, 6], P: [3, 5], F: [1], Cl: [1], Br: [1], I: [1], B: [3], Si: [4], H: [1], '*': [1] };
  const clone = m => ({ atoms: m.atoms.map(a => ({ ...a })), bonds: m.bonds.map(b => ({ ...b })) });
  const nbrs = m => { const n = m.atoms.map(() => []); m.bonds.forEach((b, i) => { n[b.a].push({ i: b.b, o: b.o, k: i }); n[b.b].push({ i: b.a, o: b.o, k: i }); }); return n; };
  function maxBonds(el, q, sum) {
    let v = VAL[el]; if (!v) return sum;
    if (q) {
      if (el === 'C' || el === 'Si') v = [3];
      else if (el === 'B') v = [q < 0 ? 4 : 2];
      else if (el === 'N' && q > 0) v = [4];
      else if (el === 'P' && q > 0) v = [4];
      else if (HAL.has(el)) v = [q < 0 ? 0 : 2];
      else v = v.map(x => Math.max(0, x + q));
    } else if (el === 'N') v = [3];
    return v.find(x => x >= sum) ?? v.at(-1);
  }
  const bondSum = (nb, i) => nb[i].reduce((s, x) => s + x.o, 0);
  const hCount = (m, i, nb = nbrs(m)) => { const a = m.atoms[i], s = bondSum(nb, i); return Math.max(0, maxBonds(a.el, a.q || 0, s) - s); };
  // Atoms with more bonds than they can have.
  const badAtoms = m => { const nb = nbrs(m); return m.atoms.map((a, i) => i).filter(i => bondSum(nb, i) > maxBonds(m.atoms[i].el, m.atoms[i].q || 0, bondSum(nb, i))); };
  // Lone pairs on an atom of a finished molecule.
  function lonePairs(m, i, nb = nbrs(m)) {
    const a = m.atoms[i]; if (a.el === '*' || a.el === 'H') return 0;
    return Math.max(0, Math.floor((valence(a.el) - (a.q || 0) - bondSum(nb, i) - hCount(m, i, nb)) / 2));
  }
  function counts(m) {
    const nb = nbrs(m), c = {}; let h = 0;
    m.atoms.forEach((a, i) => { if (a.el !== '*') c[a.el] = (c[a.el] || 0) + 1; h += hCount(m, i, nb); });
    if (h) c.H = (c.H || 0) + h;
    return c;
  }
  const charge = m => m.atoms.reduce((s, a) => s + (a.q || 0), 0);
  function components(m) {
    const nb = nbrs(m), seen = new Set(), out = [];
    m.atoms.forEach((_, s) => {
      if (seen.has(s)) return;
      const c = [s]; seen.add(s);
      for (const i of c) for (const x of nb[i]) if (!seen.has(x.i)) { seen.add(x.i); c.push(x.i); }
      out.push(c);
    });
    return out;
  }
  function sub(m, idx) {
    const at = new Map(idx.map((i, k) => [i, k]));
    return { atoms: idx.map(i => ({ ...m.atoms[i] })), bonds: m.bonds.filter(b => at.has(b.a) && at.has(b.b)).map(b => ({ ...b, a: at.get(b.a), b: at.get(b.b) })) };
  }

  // The smallest set of rings, each a list of atoms in order around the ring.
  function rings(m) {
    const need = m.bonds.length - m.atoms.length + components(m).length;
    if (need <= 0) return [];
    const nb = nbrs(m), n = m.atoms.length, cand = [], keys = new Set();
    for (let v = 0; v < n; v++) {
      const par = new Array(n).fill(-1), d = new Array(n).fill(-1), q = [v]; d[v] = 0;
      for (const i of q) for (const x of nb[i]) if (d[x.i] < 0) { d[x.i] = d[i] + 1; par[x.i] = i; q.push(x.i); }
      const path = i => { const p = []; while (i !== -1) { p.push(i); i = par[i]; } return p; };
      for (const b of m.bonds) {
        if (d[b.a] < 0 || par[b.a] === b.b || par[b.b] === b.a) continue;
        const p = path(b.a), r = path(b.b);
        if (p.filter(i => r.includes(i)).length !== 1) continue;
        const ring = [...p.slice().reverse(), ...r.slice(0, -1)], key = ring.slice().sort((x, y) => x - y).join();
        if (!keys.has(key)) { keys.add(key); cand.push(ring); }
      }
    }
    cand.sort((x, y) => x.length - y.length);
    const bit = r => r.reduce((s, a, i) => { const c = r[(i + 1) % r.length]; return s ^ (1n << BigInt(m.bonds.findIndex(b => (b.a === a && b.b === c) || (b.a === c && b.b === a)))); }, 0n);
    const basis = [], out = [];
    for (const r of cand) {
      let v = bit(r);
      for (const b of basis) if ((v ^ b) < v) v ^= b;
      if (v) { basis.push(v); basis.sort((x, y) => (x < y ? 1 : -1)); out.push(r); if (out.length === need) break; }
    }
    return out;
  }
  // Aromatic rings: five or six atoms that together have six pi electrons.
  function aromaticRings(m, rs = rings(m), nb = nbrs(m)) {
    const inRing = new Set(rs.flat());
    return rs.filter(r => (r.length === 5 || r.length === 6) && r.every(i => ['C', 'N', 'O', 'S'].includes(m.atoms[i].el)) &&
      r.reduce((s, i) => {
        const d = nb[i].filter(x => x.o === 2);
        if (nb[i].some(x => x.o === 3) || d.length > 1) return NaN;
        if (d.length) return s + (inRing.has(d[0].i) ? 1 : NaN);
        return s + (m.atoms[i].el === 'C' ? (m.atoms[i].q === -1 ? 2 : NaN) : 2);
      }, 0) === 6);
  }

  // A text that is the same for the same molecule, however it was drawn (not counting cis/trans or mirror images).
  function canon(m) {
    const nb = nbrs(m), n = m.atoms.length, rs = rings(m), aro = new Set();
    for (const r of aromaticRings(m, rs, nb)) r.forEach((a, i) => { const c = r[(i + 1) % r.length]; aro.add(Math.min(a, c) + ',' + Math.max(a, c)); });
    const ord = (i, x) => aro.has(Math.min(i, x.i) + ',' + Math.max(i, x.i)) ? 4 : x.o;
    const rank = keys => { const u = [...new Set(keys)].sort(); return keys.map(k => u.indexOf(k)); };
    const pad = v => String(v).padStart(3, '0');
    const refine = c => {
      let size = new Set(c).size;
      for (;;) {
        c = rank(c.map((v, i) => pad(v) + ':' + nb[i].map(x => ord(i, x) + pad(c[x.i])).sort().join()));
        const s = new Set(c).size; if (s === size) return c; size = s;
      }
    };
    const write = c => {
      const at = []; c.forEach((v, i) => { at[v] = i; });
      return at.map(i => m.atoms[i].el + (m.atoms[i].q || '') ).join('.') + '|' + at.map((i, k) => nb[i].filter(x => c[x.i] < k).map(x => c[x.i] + '-' + ord(i, x)).sort().join()).join(';');
    };
    let best = null, tries = 0;
    (function go(c) {
      c = refine(c);
      const cnt = {}; c.forEach(v => { cnt[v] = (cnt[v] || 0) + 1; });
      const tie = Object.keys(cnt).map(Number).filter(v => cnt[v] > 1).sort((a, b) => a - b)[0];
      if (tie === undefined) { const s = write(c); if (best === null || s < best) best = s; tries++; return; }
      const list = c.map((v, i) => i).filter(i => c[i] === tie);
      for (const i of list) { go(c.map((v, j) => v * 2 + (v === tie && j !== i ? 1 : 0))); if (tries > 800) return; }
    })(rank(m.atoms.map((a, i) => a.el + '/' + (a.q || 0) + '/' + nb[i].length + '/' + hCount(m, i, nb))));
    return best ?? '';
  }
  // Which atoms are equivalent: the same number for atoms that can't be told apart by what they are bonded to.
  function classes(m) {
    const nb = nbrs(m); let c = m.atoms.map((a, i) => a.el + (a.q || 0) + 'h' + hCount(m, i, nb)), size = 0;
    for (;;) {
      const u = [...new Set(c)].sort(), r = c.map(k => u.indexOf(k));
      if (u.length === size) return r; size = u.length;
      c = r.map((v, i) => v + ':' + nb[i].map(x => x.o + ',' + r[x.i]).sort().join(';'));
    }
  }

  /* ---------- Reading molecules: SMILES (used by the examples) and condensed formulas ---------- */
  function smiles(s) {
    const m = { atoms: [], bonds: [] }, stack = [], open = {}, low = [];
    let prev = -1, ord = 0, i = 0;
    const link = (a, b, o) => m.bonds.push({ a, b, o: o || (low[a] && low[b] ? 1.5 : 1) });
    const put = (el, q, ar) => { m.atoms.push({ el, q }); low.push(ar); const k = m.atoms.length - 1; if (prev >= 0) link(prev, k, ord); prev = k; ord = 0; };
    while (i < s.length) {
      const c = s[i], two = s.slice(i, i + 2);
      if (c === '[') {
        const j = s.indexOf(']', i), t = s.slice(i + 1, j).match(/^\d*([A-Za-z*][a-z]?)@*(?:H(\d*))?([+-]\d*)?$/);
        if (!t) throw new Error('Could not read ' + s.slice(i, j + 1));
        const q = t[3] ? (t[3].length > 1 ? +t[3] : t[3] === '+' ? 1 : -1) : 0;
        const el = t[1][0].toUpperCase() + t[1].slice(1); put(el, q, t[1][0] !== t[1][0].toUpperCase()); i = j + 1;
      } else if (two === 'Cl' || two === 'Br') { put(two, 0, false); i += 2; }
      else if (/[BCNOPSFI*]/.test(c)) { put(c, 0, false); i++; }
      else if (/[cnosp]/.test(c)) { put(c.toUpperCase(), 0, true); i++; }
      else if (c === '(') { stack.push(prev); i++; }
      else if (c === ')') { prev = stack.pop(); i++; }
      else if (c === '=') { ord = 2; i++; } else if (c === '#') { ord = 3; i++; } else if (c === '-') { ord = 1; i++; }
      else if (c === '/' || c === '\\') i++;
      else if (c === '.') { prev = -1; i++; }
      else if (/[\d%]/.test(c)) {
        const d = c === '%' ? s.slice(i + 1, i + 3) : c; i += c === '%' ? 3 : 1;
        if (d in open) { link(open[d][0], prev, ord || open[d][1]); delete open[d]; ord = 0; } else { open[d] = [prev, ord]; ord = 0; }
      } else throw new Error(`Could not read "${c}".`);
    }
    kekule(m);
    return m;
  }
  // Give the aromatic bonds of a SMILES alternating single and double bonds.
  function kekule(m) {
    const arom = m.bonds.filter(b => b.o === 1.5); if (!arom.length) return;
    arom.forEach(b => { b.o = 1; });
    const want = new Set(arom.flatMap(b => [b.a, b.b])), nb = nbrs(m);
    for (const i of [...want]) {
      const a = m.atoms[i];
      if (nb[i].some(x => x.o > 1) || a.el === 'O' || a.el === 'S' || (a.el === 'N' && !a.q && nb[i].length === 3)) want.delete(i);
    }
    const used = new Set();
    const go = () => {
      const i = [...want].find(v => !used.has(v)); if (i === undefined) return true;
      used.add(i);
      for (const b of arom) {
        const j = b.a === i ? b.b : b.b === i ? b.a : -1;
        if (j < 0 || used.has(j) || !want.has(j)) continue;
        used.add(j); b.o = 2; if (go()) return true; b.o = 1; used.delete(j);
      }
      used.delete(i);
      if (m.atoms[i].el === 'N') { want.delete(i); if (go()) return true; want.add(i); }
      return false;
    };
    go();
  }

  // CH3CH(OH)CH3, (CH3)2CHCOOH, CH2=CH2, C6H5CHO, CH3(CH2)4CH3, -CH2-CH(CH3)- (a repeat unit). null when it isn't one.
  function condensed(text) {
    let s = String(text).trim().replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/[≡]/g, '#').replace(/[–−]/g, '-').replace(/\s+/g, '');
    if (!s || !/^[-A-Za-z0-9()=#[\]*]+$/.test(s) || !/[A-Z]/.test(s)) return null;
    s = s.replace(/^\((-.*-)\)n$/, '$1').replace(/[[\]]/g, '').replace(/^-/, '*').replace(/-n?$/, '*');
    const m = { atoms: [], bonds: [] }, decl = [];
    const put = (el, h, prev, o = 1) => { m.atoms.push({ el, q: 0 }); decl.push(h); const k = m.atoms.length - 1; if (prev >= 0) m.bonds.push({ a: prev, b: k, o }); return k; };
    const GROUPS = [
      [/^(COOH|CO2H)/, (p, o) => { const c = put('C', 0, p, o); put('O', 0, c, 2); put('O', 1, c); return [c, p]; }],
      [/^(COO|CO2)(?![H\d])/, (p, o) => { const c = put('C', 0, p, o); put('O', 0, c, 2); return [put('O', 0, c)]; }],
      [/^CONH2/, (p, o) => { const c = put('C', 0, p, o); put('O', 0, c, 2); put('N', 2, c); return [c, p]; }],
      [/^CON/, (p, o) => { const c = put('C', 0, p, o); put('O', 0, c, 2); return [c]; }, 2],
      [/^CHO(?![A-Z(])/, (p, o) => { const c = put('C', 1, p, o); put('O', 0, c, 2); return [c, p]; }],
      [/^CO(?![a-z\d])/, (p, o) => { const c = put('C', 0, p, o); put('O', 0, c, 2); return [c]; }],
      [/^C6H5/, (p, o) => [ring6(p, o, 1), p]],
      [/^C6H4/, (p, o) => [ring6(p, o, 4)]],
      [/^NO2/, (p, o) => { const n = put('N', 0, p, o); m.atoms[n].q = 1; put('O', 0, n, 2); m.atoms[put('O', 0, n)].q = -1; return [n, p]; }],
      [/^CN(?![A-Z(H])/, (p, o) => { const c = put('C', 0, p, o); put('N', 0, c, 3); return [c, p]; }],
      [/^C4H9/, (p, o) => [chain(4, p, o), p]], [/^C3H7/, (p, o) => [chain(3, p, o), p]], [/^C2H5/, (p, o) => [chain(2, p, o), p]],
    ];
    const chain = (n, p, o) => { const f = put('C', n === 1 ? 3 : 2, p, o); let k = f; for (let i = 1; i < n; i++) k = put('C', i === n - 1 ? 3 : 2, k); return f; };
    // A benzene ring; returns the atom the text goes on from (the first, or the opposite one for C6H4).
    const ring6 = (p, o, out) => { const a = [put('C', null, p, o)]; for (let i = 1; i < 6; i++) a.push(put('C', null, a[i - 1], i % 2 ? 2 : 1)); m.bonds.push({ a: a[5], b: a[0], o: 2 }); m.bonds.at(-1).o = 1; m.bonds.find(b => b.a === a[4] && b.b === a[5]).o = 2; return a[out === 4 ? 3 : 0]; };
    function read(str, prev) {
      let i = 0, o = 1, wait = [], first = prev < 0;
      const attach = k => { for (const [t, n] of wait) for (let j = 0; j < n; j++) read(t, k); wait = []; };
      while (i < str.length) {
        const c = str[i];
        if (c === '-') { i++; continue; }
        if (c === '=') { o = 2; i++; continue; }
        if (c === '#') { o = 3; i++; continue; }
        if (c === '*') { const k = put('*', 0, prev, 1); prev = k; first = false; i++; continue; }
        if (c === '(') {
          let d = 1, j = i + 1; while (j < str.length && d) { if (str[j] === '(') d++; if (str[j] === ')') d--; j++; }
          if (d) throw new Error('A bracket is missing.');
          const inner = str.slice(i + 1, j - 1), num = str.slice(j).match(/^\d*/)[0], n = num ? +num : 1; i = j + num.length;
          if (prev < 0) wait.push([inner, n]);
          else if (n > 1 && /^(CH2|CF2|CH2CH2O|OCH2CH2)+$/.test(inner)) for (let k = 0; k < n; k++) prev = read(inner, prev);
          else for (let k = 0; k < n; k++) { if (inner === 'O' || inner === '=O') put('O', 0, prev, 2); else read(inner, prev); }
          continue;
        }
        const rest = str.slice(i);
        let hit = false;
        for (const [re, make, len] of GROUPS) {
          const t = rest.match(re); if (!t || (prev < 0 && /^\^?(COO|CO2|CON)/.test(t[0]) && !/H/.test(t[0]))) continue;
          const r = make(prev, o); attach(r[0]); o = 1; if (typeof first === 'string') decl[r[0]] += +first.slice(1);
          prev = r.length > 1 && r[1] >= 0 ? r[1] : r[0]; i += len || t[0].length; hit = true; break;
        }
        if (hit) { first = false; continue; }
        const h0 = rest.match(/^H\d*(?=[A-Z])/); if (first && h0) { i += h0[0].length; first = 'H' + (h0[0].slice(1) || 1); continue; }
        const t = rest.match(/^(Cl|Br|Si|[BCNOSPFI])(H(\d*))?/); if (!t) return bad();
        const el = t[1], h = t[2] ? (t[3] ? +t[3] : 1) : 0; i += t[0].length;
        if (HAL.has(el)) {
          const n = str.slice(i).match(/^\d*/)[0]; i += n.length; if (h) return bad();
          for (let k = 0; k < (n ? +n : 1); k++) { const x = put(el, 0, prev); if (prev < 0) prev = x; } first = false; continue;
        }
        if (/^\d/.test(str.slice(i))) return bad();
        const lead = typeof first === 'string' ? +first.slice(1) : 0;
        const k = put(el, h + lead, prev, o); attach(k); o = 1; first = false;
        const ends = prev >= 0 && ((el === 'C' && h === 3) || (el === 'O' && h) || (el === 'N' && h === 2) || (el === 'S' && h));
        if (!ends) prev = k;
      }
      return prev;
    }
    let ok = true; const bad = () => { ok = false; throw new Error('no'); };
    try { read(s, -1); } catch (e) { if (!ok) return null; throw e; }
    if (!m.atoms.length) return null;
    // Double and triple bonds that weren't written: two neighbours that both need more bonds.
    let nb = nbrs(m); const miss = i => decl[i] === null ? 0 : hCount(m, i, nbrs(m)) - decl[i];
    for (const b of m.bonds) { const d = Math.min(miss(b.a), miss(b.b), 3 - b.o); if (d > 0) b.o += d; }
    nb = nbrs(m);
    const wrong = m.atoms.findIndex((a, i) => decl[i] !== null && a.el !== '*' && hCount(m, i, nb) !== decl[i]);
    if (wrong >= 0) throw new Error(`The number of H on one ${m.atoms[wrong].el} doesn't fit: it has ${bondSum(nb, wrong)} other bonds, so it should have ${hCount(m, wrong, nb)} H, not ${decl[wrong]}.`);
    return m;
  }

  /* ---------- Functional groups ---------- */
  // id: name, Danish name, how it looks, does it donate (d) or accept (a) hydrogen bonds.
  const GROUP_INFO = {
    acid: ['Carboxylic acid', 'Carboxylsyre', '–COOH', 'da'], carboxylate: ['Carboxylate', 'Carboxylat', '–COO⁻', 'a'],
    anhydride: ['Acid anhydride', 'Syreanhydrid', '–CO–O–CO–', 'a'], ester: ['Ester', 'Ester', '–COO–C', 'a'],
    amide: ['Amide', 'Amid', '–CO–N', 'da'], peptide: ['Peptide bond (amide)', 'Peptidbinding (amid)', '–CO–NH– between amino acids', 'da'],
    acyl: ['Acid halide', 'Syrehalogenid', '–CO–X', 'a'], aldehyde: ['Aldehyde', 'Aldehyd', '–CHO', 'a'], ketone: ['Ketone', 'Keton', 'C–CO–C', 'a'],
    carbonate: ['Carbonate', 'Carbonat', '–O–CO–O–', 'a'], alcohol: ['Alcohol (hydroxyl)', 'Alkohol (hydroxyl)', 'C–OH', 'da'],
    phenol: ['Phenol (hydroxyl on a benzene ring)', 'Phenol (hydroxyl)', 'Ar–OH', 'da'], enol: ['Enol (hydroxyl on C=C)', 'Enol (hydroxyl)', 'C=C–OH', 'da'],
    ether: ['Ether', 'Ether', 'C–O–C', 'a'], peroxide: ['Peroxide', 'Peroxid', '–O–O–', 'a'],
    amine: ['Amine', 'Amin', 'C–N', 'da'], ammonium: ['Ammonium (amine with an extra H⁺)', 'Ammonium', '–NH₃⁺', 'd'], imine: ['Imine', 'Imin', 'C=N', 'a'],
    nitrile: ['Nitrile', 'Nitril', '–C≡N', 'a'], nitro: ['Nitro', 'Nitro', '–NO₂', 'a'],
    halide: ['Halide (halogen)', 'Halogenid (halogen)', 'C–X', ''], thiol: ['Thiol', 'Thiol', '–SH', ''], sulfide: ['Sulfide (thioether)', 'Sulfid', 'C–S–C', ''],
    alkene: ['Alkene (C=C)', 'Alken (dobbeltbinding)', 'C=C', ''], alkyne: ['Alkyne (C≡C)', 'Alkyn (tripelbinding)', 'C≡C', ''],
    aromatic: ['Aromatic ring', 'Aromatisk ring', 'benzene ring', ''],
  };
  // [{ id, atoms, note }], one entry per group in the molecule.
  function groups(m) {
    const nb = nbrs(m), out = [], el = i => m.atoms[i].el, q = i => m.atoms[i].q || 0, H = i => hCount(m, i, nb);
    const aro = aromaticRings(m, rings(m), nb), inAro = new Set(aro.flat()), used = new Set();
    const add = (id, atoms, note) => { out.push({ id, atoms, note }); };
    aro.forEach(r => add('aromatic', r));
    const dblO = i => el(i) === 'C' && nb[i].find(x => x.o === 2 && el(x.i) === 'O');
    const link = new Map();
    m.atoms.forEach((_, c) => {
      const d = dblO(c); if (!d || nb[c].filter(x => x.o === 2).length > 1) return;
      const rest = nb[c].filter(x => x.i !== d.i), os = rest.filter(x => el(x.i) === 'O'), ns = rest.filter(x => el(x.i) === 'N');
      const xs = rest.filter(x => HAL.has(el(x.i))); used.add(d.i);
      if (os.length === 2) { os.forEach(x => used.add(x.i)); add('carbonate', [c, d.i, ...os.map(x => x.i)]); }
      else if (ns.length) {
        const n = ns[0].i; ns.forEach(x => used.add(x.i)); os.forEach(x => used.add(x.i));
        const alphaN = rest.some(x => el(x.i) === 'C' && nb[x.i].some(y => el(y.i) === 'N'));
        const alphaC = nb[n].some(x => x.i !== c && el(x.i) === 'C' && nb[x.i].some(y => y.i !== n && dblO(y.i)));
        add(alphaN && alphaC ? 'peptide' : 'amide', [c, d.i, ...ns.map(x => x.i)], ['primary', 'secondary', 'tertiary'][nb[n].filter(x => el(x.i) === 'C').length - 1]);
      } else if (os.length) {
        const o = os[0].i; used.add(o);
        if (q(o) < 0) add('carboxylate', [c, d.i, o]);
        else if (H(o)) add('acid', [c, d.i, o]);
        else {
          const other = nb[o].find(x => x.i !== c);
          if (other && dblO(other.i)) { if (!link.has(o)) add('anhydride', [c, d.i, o, other.i, dblO(other.i).i]); link.set(o, 1); }
          else add('ester', [c, d.i, o]);
        }
      } else if (xs.length) { used.add(xs[0].i); add('acyl', [c, d.i, xs[0].i]); }
      else if (H(c)) add('aldehyde', [c, d.i]);
      else if (rest.length === 2) add('ketone', [c, d.i]);
    });
    m.atoms.forEach((_, i) => {
      const e = el(i), cs = nb[i].filter(x => el(x.i) === 'C'), c = cs[0]?.i;
      if (used.has(i)) return;
      if (e === 'O' && !q(i) && nb[i].every(x => x.o === 1)) {
        const oo = nb[i].find(x => el(x.i) === 'O');
        if (oo) { if (oo.i > i) add('peroxide', [i, oo.i]); }
        else if (H(i) === 1 && cs.length === 1) {
          if (inAro.has(c)) add('phenol', [i]);
          else if (nb[c].some(x => x.o === 2 && el(x.i) === 'C')) add('enol', [i]);
          else add('alcohol', [i], ['primary', 'primary', 'secondary', 'tertiary'][nb[c].filter(x => el(x.i) === 'C').length]);
        } else if (cs.length === 2 && !inAro.has(i)) add('ether', [i]);
      }
      if (e === 'N') {
        const os = nb[i].filter(x => el(x.i) === 'O'), mult = nb[i].find(x => x.o > 1);
        if (os.length === 2) add('nitro', [i, ...os.map(x => x.i)]);
        else if (mult?.o === 3 && el(mult.i) === 'C') add('nitrile', [mult.i, i]);
        else if (mult && inAro.has(i)) return;
        else if (mult && el(mult.i) === 'C') add('imine', [mult.i, i]);
        else if (cs.length && !mult) { if (q(i) > 0) add('ammonium', [i]); else if (!inAro.has(i)) add('amine', [i], ['', 'primary', 'secondary', 'tertiary'][cs.length]); }
      }
      if (e === 'S' && cs.length && nb[i].every(x => x.o === 1 && el(x.i) !== 'O')) add(H(i) ? 'thiol' : 'sulfide', [i]);
      if (HAL.has(e) && c !== undefined) add('halide', [i]);
    });
    for (const b of m.bonds) if (el(b.a) === 'C' && el(b.b) === 'C' && b.o > 1 && !aro.some(r => r.includes(b.a) && r.includes(b.b))) add(b.o === 2 ? 'alkene' : 'alkyne', [b.a, b.b]);
    return out;
  }

  /* ---------- Atoms and bonds: hybridization, shape, sigma and pi ---------- */
  const HYB = { 1: 's', 2: 'sp', 3: 'sp²', 4: 'sp³', 5: 'sp³d', 6: 'sp³d²' };
  // SHAPES[number of electron regions][lone pairs]
  const SHAPES = {
    1: { 0: ['Linear', 'Lineær', ''] },
    2: { 0: ['Linear', 'Lineær', '180°'], 1: ['Linear', 'Lineær', ''] },
    3: { 0: ['Trigonal planar', 'Trigonal plan', '120°'], 1: ['Bent', 'Bøjet (vinklet)', 'a little under 120°'], 2: ['Linear', 'Lineær', ''] },
    4: { 0: ['Tetrahedral', 'Tetraedrisk', '109.5°'], 1: ['Trigonal pyramidal', 'Trigonal pyramidal', 'a little under 109.5° (NH₃: 107°)'], 2: ['Bent', 'Bøjet (vinklet)', 'under 109.5° (H₂O: 104.5°)'], 3: ['Linear', 'Lineær', ''] },
    5: { 0: ['Trigonal bipyramidal', 'Trigonal bipyramidal', '90° and 120°'], 1: ['Seesaw (distorted tetrahedral)', 'Vippeformet (forvrænget tetraedrisk)', 'under 90° and under 120°'], 2: ['T-shaped', 'T-formet', 'a little under 90°'], 3: ['Linear', 'Lineær', '180°'] },
    6: { 0: ['Octahedral', 'Oktaedrisk', '90°'], 1: ['Square pyramidal', 'Kvadratisk pyramidal', 'a little under 90°'], 2: ['Square planar', 'Plankvadratisk', '90°'], 3: ['T-shaped', 'T-formet', '90°'], 4: ['Linear', 'Lineær', '180°'] },
  };
  const REGIONS = { 1: 'Linear', 2: 'Linear', 3: 'Trigonal planar', 4: 'Tetrahedral', 5: 'Trigonal bipyramidal', 6: 'Octahedral' };
  const S3 = Math.sqrt(3) / 2, T = 1 / Math.sqrt(3);
  const DIRS = {
    1: [[1, 0, 0]], 2: [[1, 0, 0], [-1, 0, 0]], 3: [[0, 1, 0], [S3, -.5, 0], [-S3, -.5, 0]],
    4: [[T, T, T], [-T, -T, T], [-T, T, -T], [T, -T, -T]],
    5: [[1, 0, 0], [-.5, 0, S3], [-.5, 0, -S3], [0, 1, 0], [0, -1, 0]],
    6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]],
  };
  // Where the atoms and lone pairs around a centre go: lone pairs take the roomiest places.
  function vsepr(bonded, lone) {
    const n = bonded + lone;
    if (n < 1 || n > 6 || bonded < 1) return null;
    const [name, da, angle] = SHAPES[n][lone] || SHAPES[n][Math.min(lone, 4)] || ['Linear', 'Lineær', ''];
    return { bonded, lone, n, name, da, angle: bonded < 2 ? '' : angle, regions: REGIONS[n], hyb: HYB[n], ax: 'AX' + (bonded > 1 ? SUB[bonded] : '') + (lone ? 'E' + (lone > 1 ? SUB[lone] : '') : ''), lp: DIRS[n].slice(0, lone), at: DIRS[n].slice(lone) };
  }
  function atomInfo(m, i, nb = nbrs(m), aro = new Set(aromaticRings(m, rings(m), nb).flat())) {
    const a = m.atoms[i], h = hCount(m, i, nb), lp = lonePairs(m, i, nb), bonded = nb[i].length + h;
    const v = bonded ? vsepr(bonded, lp) : null;
    const next = lp && nb[i].every(x => x.o === 1) && nb[i].some(x => nb[x.i].some(y => y.i !== i && y.o > 1));
    const inRing = aro.has(i) && lp;
    return { el: a.el, q: a.q || 0, h, lp, bonded, sigma: bonded, pi: nb[i].reduce((s, x) => s + x.o - 1, 0), v, hyb: inRing ? 'sp²' : v?.hyb ?? '', next: next || inRing };
  }
  function sigmaPi(m) {
    const nb = nbrs(m); let s = m.bonds.length, p = 0;
    m.bonds.forEach(b => { p += b.o - 1; if (m.atoms[b.a].el === '*' || m.atoms[b.b].el === '*') s -= .5; });
    m.atoms.forEach((_, i) => { s += hCount(m, i, nb); });
    return { sigma: s, pi: p };
  }
  // Carbon atoms with four different neighbours, and C=C bonds that give a cis and a trans form.
  function stereo(m) {
    const nb = nbrs(m), c = classes(m), rs = rings(m);
    const ringPath = (i, x) => rs.some(r => r.includes(i) && r.includes(x));
    const centres = m.atoms.map((a, i) => i).filter(i => m.atoms[i].el === 'C' && nb[i].length + hCount(m, i, nb) === 4 && hCount(m, i, nb) < 2 && nb[i].every(x => x.o === 1) &&
      new Set(nb[i].map(x => c[x.i])).size === nb[i].length);
    const two = i => x => { const o = nb[i].filter(y => y.i !== x); return o.length === 2 ? c[o[0].i] !== c[o[1].i] : o.length === 1 && hCount(m, i, nb) === 1; };
    const doubles = m.bonds.filter(b => b.o === 2 && m.atoms[b.a].el === 'C' && m.atoms[b.b].el === 'C' && !rs.some(r => r.length < 8 && r.includes(b.a) && r.includes(b.b)) && two(b.a)(b.b) && two(b.b)(b.a));
    return { centres, doubles, ringPath };
  }

  /* ---------- Names ---------- */
  const STEM = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct', 'non', 'dec', 'undec', 'dodec', 'tridec', 'tetradec', 'pentadec', 'hexadec', 'heptadec', 'octadec', 'nonadec', 'icos'];
  const MULT = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  const HALO = { F: 'fluoro', Cl: 'chloro', Br: 'bromo', I: 'iodo' };
  const cmpArr = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const x = a[i] ?? -1, y = b[i] ?? -1; if (x !== y) return x < y ? -1 : 1; } return 0; };
  const alpha = s => s.replace(/^\(|\)$/g, '').replace(/^(sec-|tert-|[\d,]+-|N,?N?-)+/, '').replace(/^\(/, '').toLowerCase();
  // { name, alt, common }: the systematic name (hept-2-ene style), the older style (2-heptene) and a common name.
  // name is null for molecules outside the rules used here (several rings, unusual groups).
  function iupac(m) {
    if (!m.atoms.length || components(m).length > 1 || m.atoms.some(a => a.q || !['C', 'H', 'O', 'N', 'F', 'Cl', 'Br', 'I'].includes(a.el))) return null;
    const nb = nbrs(m), el = i => m.atoms[i].el, H = i => hCount(m, i, nb), rs = rings(m), aro = aromaticRings(m, rs, nb), gs = groups(m);
    if (aro.some(r => r.some(i => el(i) !== 'C'))) return null;      // pyridine and the like: names outside the rules here
    const inRing = new Set(rs.flat());
    if (!m.atoms.some(a => a.el === 'C')) return null;
    if (rs.some((r, i) => rs.some((s, j) => j > i && r.some(a => s.includes(a))))) return null;   // fused rings
    if (gs.some(g => ['anhydride', 'acyl', 'carbonate', 'imine', 'peroxide', 'peptide'].includes(g.id))) return null;
    const has = id => gs.filter(g => g.id === id);
    const RANK = ['acid', 'ester', 'amide', 'nitrile', 'aldehyde', 'ketone', 'alcohol', 'amine'];
    const kind = g => g.id === 'phenol' || g.id === 'enol' ? 'alcohol' : g.id;
    const top = RANK.find(r => gs.some(g => kind(g) === r));
    if (top === 'ester' && has('ester').length > 1) return null;
    if (top !== 'ester' && has('ester').length) return null;
    if (top !== 'amide' && has('amide').length) return null;
    // Atoms that the ending names: atom of the chain -> the atoms it uses up.
    const principal = new Map(), taken = new Set(); let nSubs = [];
    const carbonyl = c => nb[c].find(x => x.o === 2 && el(x.i) === 'O').i;
    for (const g of gs) {
      if (kind(g) !== top) continue;
      const a = g.atoms;
      if (top === 'acid' || top === 'ester') { principal.set(a[0], 1); taken.add(a[1]).add(a[2]); }
      else if (top === 'amide') { principal.set(a[0], 1); taken.add(a[1]).add(a[2]); }
      else if (top === 'nitrile') { principal.set(a[0], 1); taken.add(a[1]); }
      else if (top === 'aldehyde' || top === 'ketone') { principal.set(a[0], 1); taken.add(a[1]); }
      else { const c = nb[a[0]].find(x => el(x.i) === 'C').i; if (top === 'alcohol' || (top === 'amine' && !principal.has(c))) { principal.set(c, (principal.get(c) || 0) + 1); taken.add(a[0]); } }
    }
    if (top === 'amine' && taken.size > 1 && [...taken].some(i => H(i) < 2)) return null;
    if (top === 'amide' && has('amide').length > 1) return null;

    // A side group's name, seen from the atom it hangs on.
    function side(i, from) {
      const o = nb[i].find(x => x.i === from).o, t = side1(i, from); if (!t || el(i) !== 'C' || o === 1) return t;
      return o === 2 && el(from) === 'C' && /yl\)?$/.test(t) && !['isopropyl', 'sec-butyl'].includes(t) ? t.replace(/yl(\)?)$/, 'ylidene$1') : o === 2 && t === 'isopropyl' ? '(1-methylethylidene)' : null;
    }
    function side1(i, from) {
      const e = el(i), down = nb[i].filter(x => x.i !== from);
      if (HALO[e]) return HALO[e];
      if (e === 'O') {
        if (nb[i].some(x => x.o === 2)) return 'oxo';
        if (!down.length) return 'hydroxy';
        const r = side(down[0].i, i); if (!r) return null;
        const short = { methyl: 'methoxy', ethyl: 'ethoxy', propyl: 'propoxy', butyl: 'butoxy', phenyl: 'phenoxy', isopropyl: 'isopropoxy', 'tert-butyl': 'tert-butoxy' }[r];
        return short || (/^\(/.test(r) || /[-\d]/.test(r) ? `(${strip(r)}oxy)` : r + 'oxy');
      }
      if (e === 'N') {
        if (down.length === 2 && down.every(x => el(x.i) === 'O')) return 'nitro';
        if (nb[i].some(x => x.o > 1)) return null;
        if (!down.length) return 'amino';
        const r = down.map(x => side(x.i, i)); if (r.some(x => !x)) return null;
        r.sort((a, b) => (alpha(a) < alpha(b) ? -1 : 1));
        return r.length === 2 && r[0] === r[1] ? `(di${r[0]}amino)` : `(${r.join('')}amino)`;
      }
      if (e !== 'C') return null;
      const ring = rs.find(r => r.includes(i));
      if (ring) {
        if (ring.some(a => el(a) !== 'C') || ring.includes(from)) return null;
        const isA = aro.includes(ring), best = number(ring, true, i, new Set([from]), new Map());
        if (!best) return null;
        const base = isA ? 'phenyl' : 'cyclo' + STEM[ring.length] + (best.un.length ? unsat(best.un, false).replace(/^an$/, '') : '') + 'yl';
        return best.pre ? `(${best.pre}${base})` : base;
      }
      const only = down.length === 1 && down[0].o === 3 && el(down[0].i) === 'N'; if (only) return 'cyano';
      // The longest chain that starts here.
      let best = null;
      for (const p of chainsFrom(i, from)) {
        const c = number(p, false, i, new Set([from]), new Map(), true); if (!c) return null;
        const key = [-c.un.length, -p.length, -c.subs.length, ...c.locs]; if (!best || cmpArr(key, best.key) < 0) best = { ...c, key, len: p.length };
      }
      if (!best) return null;
      const u = best.un.length ? unsat(best.un, best.len < 3) : '';
      const plain = STEM[best.len] + (u ? u : '') + 'yl';
      if (!best.pre) return u ? (best.len < 3 ? plain : `(${plain})`) : plain;
      if (!u && best.subs.every(s => s.name === 'methyl')) {
        const at = best.subs.map(s => s.at).join() + '/' + best.len;
        const nick = { '1/2': 'isopropyl', '1/3': 'sec-butyl', '2/3': 'isobutyl', '1,1/2': 'tert-butyl' }[at]; if (nick) return nick;
      }
      return `(${best.pre}${plain})`;
    }
    const strip = r => r.replace(/^\((.*)\)$/, '$1');
    function chainsFrom(i, from) {
      const out = [];
      (function go(p) {
        const next = nb[p.at(-1)].filter(x => el(x.i) === 'C' && !p.includes(x.i) && x.i !== from && !inRing.has(x.i));
        if (!next.length) out.push(p); next.forEach(x => go([...p, x.i]));
      })([i]);
      // Every shorter start too, so that the best choice is among them when a branch holds a double bond.
      return out;
    }
    // Numbers a chain or ring in the best direction and collects its side groups.
    function number(list, ring, start, skip, main, fixed) {
      const n = list.length, orders = [];
      if (ring) for (let s = 0; s < n; s++) for (const d of [1, -1]) { const p = Array.from({ length: n }, (_, k) => list[(s + d * k + n * 2) % n]); if (start === undefined || p[0] === start) orders.push(p); }
      else orders.push(list, ...(fixed ? [] : [list.slice().reverse()]));
      const set = new Set(list), arom = aro.some(r => r.length === n && r.every(a => set.has(a)));
      const names = new Map();
      for (const a of list) for (const x of nb[a]) if (!set.has(x.i) && !skip.has(x.i) && !(taken.has(x.i) && main.size)) {
        const s = side(x.i, a); if (!s) return null;
        names.set(a + ',' + x.i, s);
      }
      let best = null;
      for (const p of orders) {
        const pos = new Map(p.map((a, k) => [a, k + 1])), un = [], subs = [];
        if (!arom) for (let k = 0; k < (ring ? n : n - 1); k++) {
          const b = nb[p[k]].find(x => x.i === p[(k + 1) % n]); if (b.o > 1) un.push([k + 1, b.o]);
        }
        for (const [k, s] of names) subs.push({ at: pos.get(+k.split(',')[0]), name: s });
        subs.sort((a, b) => a.at - b.at);
        const suf = []; for (const [a, c] of main) if (pos.has(a)) for (let k = 0; k < c; k++) suf.push(pos.get(a)); suf.sort((a, b) => a - b);
        const het = ring ? p.map((a, k) => (el(a) !== 'C' ? k + 1 : 0)).filter(Boolean) : [];
        const byName = subs.slice().sort((a, b) => (alpha(a.name) < alpha(b.name) ? -1 : alpha(a.name) > alpha(b.name) ? 1 : a.at - b.at));
        const key = [...het, 0, ...suf, 0, ...un.map(u => u[0]), 0, ...un.filter(u => u[1] === 2).map(u => u[0]), 0, ...subs.map(s => s.at), 0, ...byName.map(s => s.at)];
        if (!best || cmpArr(key, best.key) < 0) best = { key, un, subs, suf, p, byName, arom, locs: subs.map(s => s.at) };
      }
      const noLoc = fixed || (ring && start !== undefined && !main.size) ? n === 1 : ring ? best.subs.length + best.suf.length + best.un.length <= 1 && !best.p.some(a => el(a) !== 'C') : n === 1 || (n === 2 && best.subs.length <= 1 && (!best.suf.length || best.subs.length === 0));
      best.pre = prefix(best.byName, noLoc); best.n = n; best.noLoc = noLoc;
      return best;
    }
    function prefix(subs, noLoc) {
      const by = [];
      for (const s of subs) { const g = by.find(x => x.name === s.name); if (g) g.at.push(s.at); else by.push({ name: s.name, at: [s.at] }); }
      return by.map(g => {
        const k = g.at.length, mul = k === 1 ? '' : /^\(/.test(g.name) ? ['', '', 'bis', 'tris', 'tetrakis'][k] : MULT[k];
        return (noLoc ? '' : g.at.sort((a, b) => a - b).join(',') + '-') + mul + g.name;
      }).join('-').replace(/^-|-$/g, '').replace(/([a-z)])-(?=[a-z(])/g, (x, a, at, str) => (/(sec|tert)$/.test(str.slice(0, at + 1)) ? x : a));
    }
    // The en/yn part: ('hept')-2-en, with or without its number.
    function unsat(un, noLoc) {
      const d = un.filter(u => u[1] === 2).map(u => u[0]), t = un.filter(u => u[1] === 3).map(u => u[0]);
      const part = (l, w) => l.length ? (noLoc ? '' : (l.length > 1 ? 'a-' : '-') + l.join(',') + '-') + MULT[l.length] + w : '';
      return part(d, 'en') + part(t, 'yn').replace(/^a/, d.length ? '' : 'a') || 'an';
    }

    // The parent: a ring, or the best chain.
    const cands = [];
    const cAtoms = m.atoms.map((_, i) => i).filter(i => el(i) === 'C' && !inRing.has(i));
    const onlyRing = rs.filter(r => r.every(i => el(i) === 'C') || r.filter(i => el(i) !== 'C').length === 1);
    if (rs.length && onlyRing.length !== rs.length) return null;
    const estO = top === 'ester' ? has('ester')[0].atoms[2] : -1;
    const amN = top === 'amide' ? has('amide')[0].atoms[2] : -1;
    const amineN = top === 'amine' ? [...taken][0] : -1;
    const skip = new Set([estO, amN, amineN].filter(i => i >= 0));
    for (const i of cAtoms) for (const p of chainsFrom(i, -1)) if (p[0] <= p.at(-1)) cands.push([p, false]);
    for (const r of rs) if (el(r[0]) === 'C' || r.some(i => el(i) !== 'C')) cands.push([r, true]);
    let best = null;
    for (const [p, ring] of cands) {
      const main = new Map([...principal].filter(([a]) => p.includes(a)));
      const nP = [...main.values()].reduce((s, x) => s + x, 0);
      if (principal.size && !nP) continue;
      if (ring && ['acid', 'ester', 'amide', 'nitrile', 'aldehyde'].includes(top)) continue;
      if (principal.size > 1 && nP < [...principal.values()].reduce((s, x) => s + x, 0)) { if (ring !== undefined && cands.some(([c]) => [...principal.keys()].every(a => c.includes(a)))) continue; }
      const c = number(p, ring, undefined, skip, main); if (!c) continue;
      const hetero = ring && p.some(i => el(i) !== 'C');
      const key = [-nP, hetero ? 0 : 1, ring ? 0 : 1, -c.un.length, -p.length, -c.subs.length, ...c.key];
      if (!best || cmpArr(key, best.cmp) < 0) best = { ...c, cmp: key, ring, list: p, hetero, nP };
    }
    // Benzoic acid and its family: the acid carbon alone on a benzene ring.
    const ac = [...principal.keys()][0];
    let base = null;
    if (['acid', 'ester', 'amide', 'nitrile', 'aldehyde'].includes(top) && principal.size === 1) {
      const r = rs.find(x => nb[ac].some(y => x.includes(y.i)));
      if (r) {
        const at = nb[ac].find(y => r.includes(y.i)).i, c = number(r, true, at, new Set([ac, ...skip]), new Map([[at, 1]])); if (!c) return null;
        if (aro.includes(r)) base = c.pre + { acid: 'benzoic acid', ester: 'benzoate', amide: 'benzamide', nitrile: 'benzonitrile', aldehyde: 'benzaldehyde' }[top];
        else if (r.every(i => el(i) === 'C')) base = c.pre + 'cyclo' + STEM[r.length] + unsat(c.un, false) + 'e' + (c.un.length || c.subs.length ? '-1-' : '') + { acid: 'carboxylic acid', ester: 'carboxylate', amide: 'carboxamide', nitrile: 'carbonitrile', aldehyde: 'carbaldehyde' }[top];
        else return null;
      }
    }
    if (top === 'acid' && principal.size === 2 && !base) {
      const cs = [...principal.keys()], r = rs.find(x => cs.every(c => nb[c].some(y => x.includes(y.i))));
      if (r && r.every(i => el(i) === 'C')) {
        const at = cs.map(c => nb[c].find(y => r.includes(y.i)).i), c = number(r, true, undefined, new Set(cs), new Map(at.map(a => [a, 1]))); if (!c) return null;
        base = c.pre + (aro.includes(r) ? 'benzene' : 'cyclo' + STEM[r.length] + unsat(c.un, false) + 'e') + `-${c.suf.join(',')}-dicarboxylic acid`;
      }
    }
    if (!base && !best) return null;
    if (!base && best.nP < [...principal.values()].reduce((s, x) => s + x, 0)) return null;
    let alt = null;
    if (!base) {
      const n = best.n, noU = best.un.length === 1 && (n < 4 ? !(n === 3 && best.suf.length && !['acid', 'aldehyde', 'nitrile', 'amide', 'ester'].includes(top)) : false) || (best.ring && best.un.length === 1);
      if (n >= STEM.length) return null;
      const u = unsat(best.un, noU), endC = ['acid', 'ester', 'amide', 'nitrile', 'aldehyde'].includes(top), k = best.suf.length;
      const SUF = { acid: ['oic acid', 'dioic acid'], ester: ['oate'], amide: ['amide'], nitrile: ['nitrile', 'dinitrile'], aldehyde: ['al', 'dial'] };
      const word = { ketone: 'one', alcohol: 'ol', amine: 'amine' }[top];
      let suf = '';
      if (endC) { if (k > 2) return null; suf = SUF[top][k - 1]; }
      else if (word) {
        const show = !(n <= 2 && k === 1 && !best.subs.length) && !(best.ring && !best.hetero && k === 1 && !best.subs.length && !best.un.length) && !(n === 1) && !(n === 3 && top === 'ketone' && !best.un.length);
        suf = (show && !(best.ring && k === 1 && !best.hetero && !best.un.length && best.suf[0] === 1) ? '-' + best.suf.join(',') + '-' : '') + MULT[k] + word;
      }
      const vowel = /^[-\d,]*[aeiou]/.test(suf), stem = (best.ring ? 'cyclo' : '') + STEM[n];
      const HET = { O: ['', '', '', 'oxirane', 'oxetane', 'oxolane', 'oxane'], N: ['', '', '', 'aziridine', 'azetidine', 'pyrrolidine', 'piperidine'] };
      if (best.hetero) {
        const h = el(best.p[0]); if (best.arom || best.un.length || !HET[h]?.[n] || top === 'amine') return null;
        base = best.pre + HET[h][n].replace(/e$/, vowel ? '' : 'e') + suf;
        if (h === 'O' && n === 5 && !best.subs.length && !suf) alt = 'tetrahydrofuran (THF)';
      } else if (best.arom) {
        base = !top || !k ? best.pre + 'benzene' : k > 1 ? best.pre + 'benzene' + suf : best.pre + { alcohol: 'phenol', amine: 'aniline', ketone: 'x' }[top];
        if (!top && best.subs.length === 1 && best.subs[0].name === 'methyl') alt = 'toluene';
      } else {
        base = best.pre + stem + u + (suf ? (vowel ? '' : 'e') + suf : 'e');
        const one = best.un.length === 1 && !noU, sl = !endC && suf.startsWith('-') && !best.un.length;
        const j = best.pre ? '-' : '';
        if (one && !suf) alt = `${best.pre}${j}${best.un[0][0]}-${stem}${best.un[0][1] === 2 ? 'ene' : 'yne'}`;
        else if (sl) alt = `${best.pre}${j}${best.suf.join(',')}-${stem}an${vowel ? '' : 'e'}${MULT[k]}${word}`;
        else if (one && endC) alt = `${best.pre}${j}${best.un[0][0]}-${stem}${best.un[0][1] === 2 ? 'en' : 'yn'}${vowel ? '' : 'e'}${suf}`;
      }
    }
    let name = base;
    if (estO >= 0) {
      const r = side(nb[estO].find(x => x.i !== ac).i, estO); if (!r) return null;
      name = strip(r) + ' ' + base; if (alt) alt = strip(r) + ' ' + alt;
    }
    const N = amN >= 0 ? amN : amineN;
    if (N >= 0) {
      const keep = amN >= 0 ? ac : [...principal.keys()].find(a => nb[a].some(x => x.i === N));
      nSubs = nb[N].filter(x => x.i !== keep).map(x => side(x.i, N)); if (nSubs.some(x => !x)) return null;
      if (nSubs.length) {
        nSubs.sort((a, b) => (alpha(a) < alpha(b) ? -1 : 1));
        const t = nSubs.length === 2 && nSubs[0] === nSubs[1] ? 'N,N-di' + nSubs[0] : nSubs.map(x => 'N-' + x).join('-');
        name = t + (/^[\d(]/.test(base) ? '-' : '') + base; alt = null;
      }
    }
    const ACID = { 'methanoic acid': 'formic acid', 'ethanoic acid': 'acetic acid', propanone: 'acetone', methanal: 'formaldehyde', ethanal: 'acetaldehyde', ethyne: 'acetylene', ethene: 'ethylene', propene: 'propylene', 'propenoic acid': 'acrylic acid', 'propanoic acid': 'propionic acid', 'ethane-1,2-diol': 'ethylene glycol', 'propan-2-ol': 'isopropanol', trichloromethane: 'chloroform', tetrachloromethane: 'carbon tetrachloride', methylpropane: 'isobutane' };
    if (/^2-methylpropan(e|al|oic acid|amide)$/.test(name)) name = name.slice(2);
    if (/^2-methylpropene$/.test(name)) name = 'methylpropene';
    if (/^2-methylbutane$/.test(name)) name = 'methylbutane';
    if (/^2,2-dimethylpropane$/.test(name)) name = 'dimethylpropane';
    const eth = has('ether');
    let common = ACID[name] || null;
    if (eth.length === 1 && !top && !rs.some(r => r.includes(eth[0].atoms[0]))) {
      const o = eth[0].atoms[0], r = nb[o].map(x => side(x.i, o));
      if (r.every(Boolean)) { r.sort((a, b) => (alpha(a) < alpha(b) ? -1 : 1)); common = r[0] === r[1] ? `di${strip(r[0])} ether` : `${strip(r[0])} ${strip(r[1])} ether`; }
    }
    return { name, alt: alt === name ? null : alt, common };
  }

  // Reads a systematic name: 3-bromo-1-chloro-6-methyl-2-heptene, propan-2-ol, ethyl ethanoate, diethyl ether.
  // Danish spellings (hepten, chlor, ethansyre) work too. Returns null when it can't be read.
  function fromName(text) {
    let s = String(text).toLowerCase().trim().replace(/[‐–−]/g, '-').replace(/\(e\)$/, 'e').replace(/syre/g, 'oicacid').replace(/oic acid/g, 'oicacid')
      .replace(/carboxylic acid/g, 'carboxylicacid').replace(/æ/g, 'e').replace(/chlor(?!o)/g, 'chloro').replace(/klor(o?)/g, 'chloro').replace(/brom(?!o)/g, 'bromo').replace(/fluor(?!o)/g, 'fluoro').replace(/jod(o?)/g, 'iodo').replace(/iod(?!o)/g, 'iodo').replace(/\b(cis|trans|e|z)-/g, '').replace(/^\((e|z)\)-/, '');
    const m = { atoms: [], bonds: [] };
    const put = (el, prev, o = 1) => { m.atoms.push({ el, q: 0 }); const k = m.atoms.length - 1; if (prev >= 0) m.bonds.push({ a: prev, b: k, o }); return k; };
    const stems = STEM.map((n, i) => [n, i]).filter(x => x[0]).sort((a, b) => b[0].length - a[0].length);
    const mults = [['tetrakis', 4], ['tris', 3], ['bis', 2], ['di', 2], ['tri', 3], ['tetra', 4], ['penta', 5], ['hexa', 6], ['hepta', 7], ['octa', 8]];
    const row = (n, prev = -1) => { const a = []; for (let i = 0; i < n; i++) a.push(put('C', i ? a[i - 1] : prev)); return a; };
    const loop = (n, prev = -1) => { const a = row(n, prev); m.bonds.push({ a: a[n - 1], b: a[0], o: 1 }); return a; };
    const benzene = (prev = -1) => { const a = loop(6, prev); for (const k of [0, 2, 4]) m.bonds.find(b => (b.a === a[k] && b.b === a[k + 1])).o = 2; return a; };
    const raise = (a, l, o) => { const b = m.bonds.find(x => (x.a === a[l - 1] && x.b === a[l % a.length]) || (x.b === a[l - 1] && x.a === a[l % a.length])); if (!b) throw new Error('loc'); b.o = o; };
    // A side group: text -> function(prev) that builds it on that atom.
    function sideOf(t) {
      const plain = { fluoro: 'F', chloro: 'Cl', bromo: 'Br', iodo: 'I', hydroxy: 'O', amino: 'N' }[t];
      if (plain) return p => put(plain, p);
      if (t === 'oxo') return p => put('O', p, 2);
      if (t === 'cyano') return p => { const c = put('C', p); put('N', c, 3); };
      if (t === 'nitro') return p => { const n = put('N', p); m.atoms[n].q = 1; put('O', n, 2); m.atoms[put('O', n)].q = -1; };
      if (t === 'phenyl') return p => benzene(p);
      if (t === 'benzyl') return p => benzene(put('C', p));
      if (t === 'vinyl' || t === 'ethenyl') return p => { const c = put('C', p); put('C', c, 2); };
      if (t === 'allyl') return p => { const c = put('C', put('C', p)); put('C', c, 2); };
      if (t === 'phenoxy') return p => benzene(put('O', p));
      const nick = { isopropyl: [2, [1]], 'sec-butyl': [3, [1]], isobutyl: [3, [2]], 'tert-butyl': [2, [1, 1]] }[t];
      if (nick) return p => { const a = row(nick[0], p); nick[1].forEach(k => put('C', a[k - 1])); };
      if (/oxy$/.test(t)) { const r = t.slice(0, -3), f = sideOf(r) || sideOf(r + 'yl') || sideOf(r.replace(/^\((.*)\)$/, '$1')); return f && (p => f(put('O', p))); }
      if (/amino$/.test(t)) {
        const r = t.slice(0, -5), di = r.match(/^di(.+)$/); if (di && sideOf(di[1])) return p => { const n = put('N', p); sideOf(di[1])(n); sideOf(di[1])(n); };
        if (sideOf(r)) return p => sideOf(r)(put('N', p));
        for (let i = 1; i < r.length; i++) if (sideOf(r.slice(0, i)) && sideOf(r.slice(i))) return p => { const n = put('N', p); sideOf(r.slice(0, i))(n); sideOf(r.slice(i))(n); };
        return null;
      }
      for (const [st, n] of stems) if (t === st + 'yl') return p => row(n, p); else if (n > 2 && t === 'cyclo' + st + 'yl') return p => loop(n, p);
      if (/ylidene$/.test(t)) { const f = sideOf(t.slice(0, -5)); return f && (p => { const k = m.bonds.length; f(p); m.bonds[k].o = 2; }); }
      if (/yl$/.test(t)) {   // a branched or unsaturated one: 1-methylbutyl, prop-2-enyl, 4-hydroxyphenyl
        const ch = parse(t, true); if (ch) return p => { const a = ch.build(p); return a; };
      }
      return null;
    }
    // prefixes + parent. sub: the parent is a side group (ends in yl) joined at its atom 1.
    function parse(t, sub) {
      const subs = [];
      function parent(r, loc) {
        let x = r, ring = false, n = 0, l0 = loc;
        const arom = { benzene: '', benzen: '', phenol: 'ol', aniline: 'amine', anilin: 'amine', benzoicacid: 'oicacid', benzoate: 'oate', benzoat: 'oate', benzamide: 'amide', benzamid: 'amide', benzaldehyde: 'al', benzaldehyd: 'al', benzonitrile: 'nitrile', toluene: 'me', phenyl: '' };
        if (!loc && x in arom && (x === 'phenyl') === !!sub) return { arom: arom[x] };
        const poly = !loc && !sub && x.match(/^benzene?-([\d,]+)-(?:di|tri)(ol|amine|carboxylicacid)$/); if (poly) return { arom: '', on: poly[1].split(',').map(Number), suf: poly[2] };
        const het = { oxirane: ['O', 3], oxetane: ['O', 4], oxolane: ['O', 5], tetrahydrofuran: ['O', 5], oxane: ['O', 6], aziridine: ['N', 3], azetidine: ['N', 4], pyrrolidine: ['N', 5], piperidine: ['N', 6] };
        if (!sub && !loc) for (const h in het) { const t = x.match(new RegExp('^' + h.slice(0, -1) + '(?:e|-([\\d,]+)-(di)?(ol|one|amine))$')) || (x === h && [h]); if (t) return { het: het[h], suf: t[3] || '', sl: t[1]?.split(',').map(Number) || [] }; }
        if (x.startsWith('cyclo')) { ring = true; x = x.slice(5); }
        const st = stems.find(([w]) => x.startsWith(w) && /^(an|en|yn|a?-|yl|adi|atri|atetra|aldeh)/.test(x.slice(w.length))); if (!st) return null;
        n = st[1]; x = x.slice(st[0].length);
        if (ring && n < 3) return null;
        const un = []; let g;
        const read = l => l.split(',').map(Number);
        if (x.startsWith('an')) x = x.slice(2);
        else while ((g = x.match(/^a?(?:-([\d,]+)-)?(di|tri|tetra)?(en|yn)(?=e?$|-|e?ol|on|o|al|am|yl|e-|edi|nit|carb|yn)/))) {
          const l = g[1] ? read(g[1]) : l0 && !un.length ? l0 : null; if (l && !g[1]) l0 = null;
          (l || [n === 3 && /^e?(al|oicacid|oate?|amide?|nitrile?)$/.test(x.slice(g[0].length)) ? 2 : 1]).forEach(k => un.push([k, g[3] === 'en' ? 2 : 3])); x = x.slice(g[0].length);
        }
        if (sub) return x === 'yl' && !l0 ? { n, ring, un, suf: '' } : null;
        g = x.match(/^e?(?:-([\d,]+)-)?(di|tri)?(ol|one?|amine?|al|oicacid|oate?|amide?|nitrile?|carboxylicacid)$/);
        if (g) {
          const suf = { on: 'one', amin: 'amine', oat: 'oate', amid: 'amide', nitril: 'nitrile' }[g[3]] || g[3], k = g[2] === 'di' ? 2 : g[2] === 'tri' ? 3 : 1;
          const end = !['ol', 'one', 'amine', 'carboxylicacid'].includes(suf);
          let sl = g[1] ? read(g[1]) : l0 || (n === 1 ? Array(k).fill(1) : end ? [1, n].slice(0, k) : [n === 3 && suf === 'one' ? 2 : 1]); l0 = g[1] ? l0 : null;
          if (l0 || sl.length !== k) return null;
          return { n, ring, un, suf, sl };
        }
        return (x === 'e' || x === '') && !l0 ? { n, ring, un, suf: '' } : null;
      }
      function go(r) {
        r = r.replace(/^-/, '');
        const g = r.match(/^((?:n|\d+)(?:,(?:n|\d+))*)-/), locs = g ? g[1].split(',') : null, x = g ? r.slice(g[0].length) : r;
        const p = parent(x, locs && locs.every(l => l !== 'n') ? locs.map(Number) : null) || (locs ? null : null);
        if (p) return p;
        for (const [w, k] of [['', locs ? locs.length : 1], ...mults]) {
          if (!x.startsWith(w) || (locs && locs.length !== k)) continue;
          const y = x.slice(w.length); let ends = [];
          if (y[0] === '(') { let d = 0, j = 0; do { if (y[j] === '(') d++; if (y[j] === ')') d--; j++; } while (j < y.length && d); ends = d ? [] : [j]; }
          else for (let j = Math.min(y.length - 1, 24); j > 1; j--) ends.push(j);
          for (const j of ends) {
            const t = y.slice(0, j).replace(/^\((.*)\)$/, '$1');
            if (y[0] !== '(' && /[-\d()]/.test(t.replace(/^(sec|tert)-/, ''))) continue;
            const f = sideOf(t); if (!f) continue;
            subs.push([locs || Array(k).fill(null), f]); const q = go(y.slice(j)); if (q) return q; subs.pop();
          }
        }
        return null;
      }
      const p = go(t); if (!p) return null;
      return {
        p, build(prev = -1) {
          let a, extra = -1;
          if ('arom' in p) {
            a = benzene(prev);
            if (p.on) p.on.forEach(k => (p.suf === 'carboxylicacid' ? tail('oicacid', put('C', a[k - 1])) : tail(p.suf, a[k - 1])));
            if (p.arom === 'ol') put('O', a[0]); if (p.arom === 'amine') extra = put('N', a[0]); if (p.arom === 'me') put('C', a[0]);
            if (['oicacid', 'oate', 'amide', 'al', 'nitrile'].includes(p.arom)) extra = tail(p.arom, put('C', a[0]));
          } else if (p.het) { a = loop(p.het[1], prev); m.atoms[a[0]].el = p.het[0]; p.sl.forEach(k => tail(p.suf, a[k - 1])); }
          else {
            a = p.ring ? loop(p.n, prev) : row(p.n, prev);
            p.un.forEach(([k, o]) => raise(a, k, o));
            if (p.suf === 'carboxylicacid') tail('oicacid', put('C', a[p.sl[0] - 1]));
            else (p.sl || []).forEach(k => { if (!(k >= 1 && k <= p.n)) throw new Error('loc'); if (p.suf) extra = tail(p.suf, a[k - 1]); });
          }
          for (const [locs, f] of subs) for (const l of locs) { const at = l === 'n' ? extra : a[(l === null ? (!p.ring && p.n > 2 ? 2 : 1) : +l) - 1]; if (at === undefined || at < 0) throw new Error('loc'); f(at); }
          return { a, extra };
        },
      };
    }
    // The ending on one carbon; returns the atom an ester's or amine's side group goes on.
    function tail(suf, c) {
      if (suf === 'ol') return put('O', c);
      if (suf === 'one' || suf === 'al') { put('O', c, 2); return -1; }
      if (suf === 'amine') return put('N', c);
      if (suf === 'nitrile') { put('N', c, 3); return -1; }
      put('O', c, 2); return put(suf === 'amide' ? 'N' : 'O', c);
    }
    try {
      const NICK = { 'formicacid': 'methanoicacid', 'acetate': 'ethanoate', 'acetat': 'ethanoate', 'formate': 'methanoate', 'format': 'methanoate' };
      let g = s.match(/^(.+) ether$|^(.+)ether$/);
      if (g) {
        const t = (g[1] || g[2]).trim(), parts = t.split(' '); let two = parts;
        if (parts.length === 1) { const d = t.match(/^di(.+)$/); two = d && sideOf(d[1]) ? [d[1], d[1]] : null; if (!two) for (let i = 3; i < t.length; i++) if (sideOf(t.slice(0, i)) && sideOf(t.slice(i))) { two = [t.slice(0, i), t.slice(i)]; break; } }
        const f = two?.map(x => sideOf(x)); if (!f || f.length !== 2 || f.some(x => !x)) return null;
        const o = put('O', -1); f[0](o); f[1](o); return m;
      }
      for (const k in NICK) s = s.replace(new RegExp(k + '$'), NICK[k]);
      g = s.match(/^(.+?)\s*\b(\S*oate?)$/) || s.match(/^(.*?yl)(\S*oate?)$/);
      if (/oate?$/.test(s)) {
        if (!g) return null;
        const f = sideOf(g[1].trim()), p = parse(g[2]); if (!f || !p) return null;
        f(p.build().extra); return done();
      }
      const p = parse(s.replace(/\s+/g, '')); if (!p) return null;
      p.build(); return done();
    } catch (e) { if (e.message === 'loc') return null; throw e; }
    function done() { return badAtoms(m).length ? null : m; }
  }

  /* ---------- Placing a molecule on paper ---------- */
  // Sets x and y (bond length 1, y up) for a molecule that has none: rings as regular polygons, chains in zigzag.
  // The shortest way from atom a to atom b.
  function pathOf(m, a, b) {
    const nb = nbrs(m), from = new Map([[a, -1]]), q = [a];
    for (const i of q) for (const x of nb[i]) if (!from.has(x.i)) { from.set(x.i, i); q.push(x.i); }
    if (!from.has(b)) return null; const p = []; for (let i = b; i !== -1; i = from.get(i)) p.unshift(i); return p;
  }
  // main: the two atoms whose chain should run from left to right (by itself the open ends of a repeat unit).
  function layout(m, main) {
    const open = m.atoms.map((_, i) => i).filter(i => m.atoms[i].el === '*'), path = main ? pathOf(m, ...main) : open.length === 2 ? pathOf(m, ...open) : null;
    const chain = (a, b) => { const i = path ? path.indexOf(a) : -1; return i >= 0 && path[i + 1] === b ? 1e6 : 0; };
    const nb = nbrs(m), n = m.atoms.length, rs = rings(m), P = new Array(n).fill(null);
    const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]], ang = v => Math.atan2(v[1], v[0]);
    const systems = [];
    for (const r of rs) {
      const hit = systems.filter(s => s.some(q => q.some(a => r.includes(a))));
      const merged = [r, ...hit.flat()]; hit.forEach(h => systems.splice(systems.indexOf(h), 1)); systems.push(merged);
    }
    // One ring system in its own coordinates: Map atom -> [x, y]
    function placeSystem(sys) {
      const at = new Map(), todo = sys.slice().sort((a, b) => (Math.abs(a.length - 6) - Math.abs(b.length - 6)));
      const poly = (k, c, r, a0, dir) => Array.from({ length: k }, (_, i) => [c[0] + r * Math.cos(a0 + dir * i * 2 * Math.PI / k), c[1] + r * Math.sin(a0 + dir * i * 2 * Math.PI / k)]);
      const first = todo.shift(), rad = k => .5 / Math.sin(Math.PI / k);
      poly(first.length, [0, 0], rad(first.length), Math.PI / 2, 1).forEach((p, i) => at.set(first[i], p));
      while (todo.length) {
        let k = todo.findIndex(r => r.filter(a => at.has(a)).length > 1); if (k < 0) k = todo.findIndex(r => r.some(a => at.has(a)));
        const r = todo.splice(k, 1)[0], L = r.length, known = r.filter(a => at.has(a));
        if (known.length === L) continue;
        const mid = [...at.values()].reduce((s, p) => [s[0] + p[0] / at.size, s[1] + p[1] / at.size], [0, 0]);
        if (known.length === 1) {
          const a = at.get(known[0]), out = ang(sub2(a, mid)), R0 = rad(L), c = [a[0] + R0 * Math.cos(out), a[1] + R0 * Math.sin(out)], s = r.indexOf(known[0]);
          poly(L, c, R0, out + Math.PI, 1).forEach((p, i) => at.set(r[(s + i) % L], p)); continue;
        }
        // The part of the ring that isn't placed: from A round to B.
        const s = r.findIndex((a, i) => at.has(a) && !at.has(r[(i + 1) % L])), run = [];
        for (let i = 1; !at.has(r[(s + i) % L]); i++) run.push(r[(s + i) % L]);
        const A = at.get(r[s]), B = at.get(r[(s + run.length + 1) % L]), AB = sub2(B, A), d = Math.hypot(...AB) || 1, k2 = run.length + 1;
        // A circular arc of k2 bonds of length 1 over the chord d, bulging away from what is already there.
        let lo = 1e-4, hi = 2 * Math.PI / k2 - 1e-4; const chord = t => Math.sin(k2 * t / 2) / Math.sin(t / 2);
        for (let i = 0; i < 60; i++) { const t = (lo + hi) / 2; if (chord(t) > d) lo = t; else hi = t; }
        const t = (lo + hi) / 2, RR = .5 / Math.sin(t / 2), h = RR * Math.cos(k2 * t / 2);
        const side = Math.sign(AB[0] * (mid[1] - A[1]) - AB[1] * (mid[0] - A[0])) || 1, nrm = [AB[1] / d * side, -AB[0] / d * side];
        const c = [(A[0] + B[0]) / 2 - nrm[0] * h, (A[1] + B[1]) / 2 - nrm[1] * h], a0 = ang(sub2(A, c));
        const dir = side > 0 ? 1 : -1;
        run.forEach((a, i) => at.set(a, [c[0] + RR * Math.cos(a0 + dir * (i + 1) * t), c[1] + RR * Math.sin(a0 + dir * (i + 1) * t)]));
      }
      return at;
    }
    const sysOf = new Map(); systems.forEach(s => { const o = { s, at: placeSystem(s) }; s.flat().forEach(a => sysOf.set(a, o)); });
    const size = new Map();   // atoms beyond bond a -> b
    const weight = (a, b) => {
      const key = a + ',' + b; if (size.has(key)) return size.get(key);
      const seen = new Set([a, b]), q = [b]; let depth = 0, lv = [b];
      while (lv.length) { depth++; const nx = []; for (const i of lv) for (const x of nb[i]) if (!seen.has(x.i)) { seen.add(x.i); q.push(x.i); nx.push(x.i); } lv = nx; }
      size.set(key, depth * 100 + q.length); return depth * 100 + q.length;
    };
    const queue = [];
    // Put atom i at p, seen from an atom in direction back; a ring atom brings its ring along.
    function drop(i, p, back, turn) {
      const s = sysOf.get(i);
      if (!s) { P[i] = p; queue.push([i, back, turn]); return; }
      const at = s.at, me = at.get(i), nr = nb[i].filter(x => at.has(x.i)).map(x => ang(sub2(at.get(x.i), me)));
      let inward = Math.atan2(nr.reduce((q, a) => q + Math.sin(a), 0), nr.reduce((q, a) => q + Math.cos(a), 0));
      if (nr.length > 2) inward = gap(nr).at + Math.PI;
      const rot = back === null ? 0 : back - inward, c = Math.cos(rot), sn = Math.sin(rot);
      for (const [a, v] of at) { const w = sub2(v, me); P[a] = [p[0] + w[0] * c - w[1] * sn, p[1] + w[0] * sn + w[1] * c]; queue.push([a, null, 1]); }
    }
    function gap(as) {
      const s = as.slice().sort((a, b) => a - b); let best = { size: -1, at: 0 };
      s.forEach((a, i) => { const g = (i + 1 < s.length ? s[i + 1] : s[0] + 2 * Math.PI) - a; if (g > best.size + 1e-9) best = { size: g, at: a + g / 2 }; });
      return best;
    }
    let shift = 0;
    for (const comp of components(m)) {
      const ringAt = comp.filter(i => sysOf.has(i));
      // Start at the largest ring system, else at the end of the longest chain.
      let s0 = ringAt.sort((a, b) => sysOf.get(b).at.size - sysOf.get(a).at.size)[0];
      if (s0 === undefined) s0 = comp.filter(i => nb[i].length < 2).sort((a, b) => weight(-1, b) - weight(-1, a) || (m.atoms[b].el === 'C') - (m.atoms[a].el === 'C'))[0] ?? comp[0];
      if (path && comp.includes(path[0])) s0 = path[0];
      drop(s0, [0, 0], null, 1);
      while (queue.length) {
        const [i, back, turn] = queue.shift(), p = P[i];
        const kids = nb[i].filter(x => !P[x.i]).sort((a, b) => weight(i, b.i) + chain(i, b.i) - weight(i, a.i) - chain(i, a.i)), k = kids.length; if (!k) continue;
        const known = nb[i].filter(x => P[x.i]).map(x => ang(sub2(P[x.i], p)));
        let dirs;
        if (!known.length) dirs = k === 1 ? [Math.PI / 6] : k === 2 ? [Math.PI / 6, 5 * Math.PI / 6] : k === 3 ? [Math.PI / 6, 5 * Math.PI / 6, -Math.PI / 2] : [0, Math.PI, Math.PI / 2, -Math.PI / 2];
        else if (known.length === 1) {
          const f = known[0] + Math.PI, lin = k === 1 && (kids[0].o === 3 || nb[i].some(x => x.o === 3) || nb[i].filter(x => x.o === 2).length === 2);
          dirs = lin ? [f] : k === 1 ? [f - turn * Math.PI / 3] : k === 2 ? [f - turn * Math.PI / 3, f + turn * Math.PI / 3] : k === 3 ? [f, f - turn * Math.PI / 2, f + turn * Math.PI / 2] : kids.map((_, j) => f + (j - (k - 1) / 2) * 2 * Math.PI / (k + 1));
        } else { const g = gap(known); dirs = kids.map((_, j) => g.at + (k === 1 ? 0 : (j - (k - 1) / 2) * Math.min(g.size / (k + 1), 1.2))); }
        kids.forEach((x, j) => { if (!P[x.i]) drop(x.i, [p[0] + Math.cos(dirs[j]), p[1] + Math.sin(dirs[j])], dirs[j], known.length === 1 && j === 0 ? -turn : known.length ? (j ? turn : -turn) : -1); });
      }
      // Untangle: flip a side of a bond over when that takes atoms apart.
      const cost = () => { let s = 0; for (let a = 0; a < comp.length; a++) for (let b = a + 1; b < comp.length; b++) { const u = P[comp[a]], v = P[comp[b]], d2 = (u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2; if (d2 < .8) s += (.9 - d2) ** 2 * (nb[comp[a]].some(x => x.i === comp[b]) ? 0 : 1); } return s; };
      let now = cost();
      if (now > 1e-3) for (let pass = 0; pass < 3 && now > 1e-3; pass++) for (const b of m.bonds) {
        if (!comp.includes(b.a) || rs.some(r => r.includes(b.a) && r.includes(b.b))) continue;
        const side = [b.b], seen = new Set([b.a, b.b]); for (const i of side) for (const x of nb[i]) if (!seen.has(x.i)) { seen.add(x.i); side.push(x.i); }
        if (side.length < 2) continue;
        const A = P[b.a], u = sub2(P[b.b], A), old = side.map(i => P[i]);
        side.forEach(i => { const w = sub2(P[i], A), t = w[0] * u[0] + w[1] * u[1]; P[i] = [A[0] + 2 * t * u[0] - w[0], A[1] + 2 * t * u[1] - w[1]]; });
        const c = cost(); if (c < now - 1e-6) now = c; else side.forEach((i, j) => { P[i] = old[j]; });
      }
      // Long molecules lie down; parts stand side by side.
      const turned = t => comp.map(i => [P[i][0] * Math.cos(t) - P[i][1] * Math.sin(t), P[i][0] * Math.sin(t) + P[i][1] * Math.cos(t)]), tall = q => Math.max(...q.map(v => v[1])) - Math.min(...q.map(v => v[1]));
      let turn = 0;
      if (path && comp.includes(path[0])) turn = -ang(sub2(P[path.at(-1)], P[path[0]]));
      else if (!ringAt.length && comp.length > 2) for (const k of [1, -1, 2, -2, 3]) if (tall(turned(k * Math.PI / 6)) < tall(turned(turn)) - .05) turn = k * Math.PI / 6;
      if (turn) turned(turn).forEach((v, j) => { P[comp[j]] = v; });
      const x0 = Math.min(...comp.map(i => P[i][0])); comp.forEach(i => { P[i] = [P[i][0] - x0 + shift, P[i][1]]; });
      shift = Math.max(...comp.map(i => P[i][0])) + 1.5;
    }
    m.atoms.forEach((a, i) => { a.x = P[i][0]; a.y = P[i][1]; });
    return m;
  }

  /* ---------- Isomers ---------- */
  // Every way to join the atoms of a formula (constitutional isomers). { list, stopped }
  function isomers(text, { limit = 2500, ms = 6000, now = () => Date.now() } = {}) {
    const f = parseFormula(text), c = { ...f.counts }, H = c.H || 0; delete c.H;
    if (f.q) throw new Error('Isomers are listed for neutral molecules.');
    const V = { C: 4, N: 3, O: 2, S: 2, P: 3, F: 1, Cl: 1, Br: 1, I: 1, Si: 4, B: 3 }, els = Object.keys(c);
    if (els.some(e => !V[e])) throw new Error('Isomers work for C, H, N, O, S, P, Si, B and halogens.');
    const heavy = els.reduce((s, e) => s + c[e], 0); if (!heavy) throw new Error('Write a formula with carbon in it, such as C6H14.');
    const free = els.reduce((s, e) => s + c[e] * V[e], 0) - 2 * (heavy - 1) - H;
    if (free < 0 || free % 2) throw new Error(`${f.text} can't be a stable molecule: ${free < 0 ? 'there are too many H' : 'the number of H is ' + (H % 2 ? 'odd' : 'even') + ', which leaves one bond over'}.`);
    const dou = free / 2;
    if (heavy > 11) throw new Error('That is more than 11 atoms besides H, which gives too many isomers to list.');
    const t0 = now(), late = () => now() - t0 > ms;
    let stopped = false, level = new Map();
    for (const e of els) level.set(e, { atoms: [{ el: e, q: 0 }], bonds: [] });
    for (let k = 1; k < heavy; k++) {
      const next = new Map();
      for (const m of level.values()) {
        const nb = nbrs(m), have = {}; m.atoms.forEach(a => { have[a.el] = (have[a.el] || 0) + 1; });
        const cl = classes(m), done = new Set();
        m.atoms.forEach((a, i) => {
          if (bondSum(nb, i) >= V[a.el] || done.has(cl[i])) return; done.add(cl[i]);
          for (const e of els) if ((have[e] || 0) < c[e]) { const w = clone(m); w.atoms.push({ el: e, q: 0 }); w.bonds.push({ a: i, b: k, o: 1 }); const key = canon(w); if (!next.has(key)) next.set(key, w); }
        });
        if (late()) { stopped = true; break; }
      }
      level = next;
    }
    for (let k = 0; k < dou; k++) {
      const next = new Map();
      for (const m of level.values()) {
        const nb = nbrs(m), room = m.atoms.map((a, i) => V[a.el] - bondSum(nb, i));
        for (let i = 0; i < heavy; i++) if (room[i]) for (let j = i + 1; j < heavy; j++) if (room[j]) {
          const w = clone(m), b = w.bonds.find(x => (x.a === i && x.b === j) || (x.a === j && x.b === i));
          if (b) { if (b.o > 2) continue; b.o++; } else w.bonds.push({ a: i, b: j, o: 1 });
          const key = canon(w); if (!next.has(key)) next.set(key, w);
        }
        if (late() || next.size > limit * 4) { stopped = true; break; }
      }
      level = next;
    }
    const list = [...level.values()].filter(m => (counts(m).H || 0) === H).slice(0, limit);
    // Straight chains first, then by branching.
    const score = m => { const nb = nbrs(m); return rings(m).length * 100 + nb.reduce((s, x) => s + (x.length > 2 ? (x.length - 2) ** 2 : 0), 0); };
    return { list: list.map(m => ({ m, s: score(m) })).sort((a, b) => a.s - b.s).map(x => x.m), stopped, dou, counts: f.counts };
  }

  /* ---------- Peptides and polymers ---------- */
  const AMINO = [
    ['Gly', 'G', 'Glycine', 'Glycin', ''], ['Ala', 'A', 'Alanine', 'Alanin', 'C'], ['Val', 'V', 'Valine', 'Valin', 'C(C)C'], ['Leu', 'L', 'Leucine', 'Leucin', 'CC(C)C'], ['Ile', 'I', 'Isoleucine', 'Isoleucin', 'C(C)CC'],
    ['Ser', 'S', 'Serine', 'Serin', 'CO'], ['Thr', 'T', 'Threonine', 'Threonin', 'C(O)C'], ['Cys', 'C', 'Cysteine', 'Cystein', 'CS'], ['Met', 'M', 'Methionine', 'Methionin', 'CCSC'], ['Phe', 'F', 'Phenylalanine', 'Phenylalanin', 'Cc1ccccc1'],
    ['Tyr', 'Y', 'Tyrosine', 'Tyrosin', 'Cc1ccc(O)cc1'], ['Trp', 'W', 'Tryptophan', 'Tryptofan', 'Cc1c[nH]c2ccccc12'], ['Asp', 'D', 'Aspartic acid', 'Asparaginsyre', 'CC(=O)O'], ['Glu', 'E', 'Glutamic acid', 'Glutaminsyre', 'CCC(=O)O'],
    ['Asn', 'N', 'Asparagine', 'Asparagin', 'CC(N)=O'], ['Gln', 'Q', 'Glutamine', 'Glutamin', 'CCC(N)=O'], ['Lys', 'K', 'Lysine', 'Lysin', 'CCCCN'], ['Arg', 'R', 'Arginine', 'Arginin', 'CCCNC(N)=N'], ['His', 'H', 'Histidine', 'Histidin', 'Cc1c[nH]cn1'], ['Pro', 'P', 'Proline', 'Prolin', null],
  ].map(([id, one, name, da, side]) => ({ id, one, name, da, side }));
  const aminoOf = t => { const s = t.trim().toLowerCase(); return AMINO.find(a => a.id.toLowerCase() === s || a.name.toLowerCase() === s || a.da.toLowerCase() === s || (s.length === 1 && a.one.toLowerCase() === s)); };
  // "Ser-Val" or "serine, valine" -> the peptide, N-terminus first. ends: charged (NH3+ and COO-) or neutral.
  function peptide(text, charged = true) {
    const list = String(text).split(/[-,;>\s]+/).filter(Boolean).map(t => { const a = aminoOf(t); if (!a) throw new Error(`"${t}" is not an amino acid I know. Use names or three letters: Ser-Val.`); return a; });
    if (!list.length) throw new Error('Write the amino acids in order, for example Ser-Val.');
    const m = { atoms: [], bonds: [] }; let c = -1; const cut = [];
    // The backbone is laid out in zigzag: N, C-alpha, C(=O), N, ...
    list.forEach((a, i) => {
      const s = smiles(a.side === null ? 'N1C(CCC1)C=O' : `NC(${a.side || 'F'})C=O`), at = m.atoms.length;
      if (a.side === '') { const f = s.atoms.findIndex(x => x.el === 'F'); s.bonds = s.bonds.filter(b => b.a !== f && b.b !== f).map(b => ({ a: b.a - (b.a > f), b: b.b - (b.b > f), o: b.o })); s.atoms.splice(f, 1); }
      m.atoms.push(...s.atoms.map(x => ({ ...x, res: i }))); m.bonds.push(...s.bonds.map(b => ({ a: b.a + at, b: b.b + at, o: b.o })));
      if (c >= 0) { m.bonds.push({ a: c, b: at, o: 1 }); cut.push([c, at]); }
      c = at + s.atoms.length - 2;
      if (!i && charged) m.atoms[at].q = 1;
    });
    m.atoms.push({ el: 'O', q: charged ? -1 : 0, res: list.length - 1 }); m.bonds.push({ a: c, b: m.atoms.length - 1, o: 1 });
    layout(m, [0, m.atoms.length - 1]);
    return { m, list, water: list.length - 1, bonds: cut };
  }

  const star = m => m.atoms.map((a, i) => i).filter(i => m.atoms[i].el === '*');
  const without = (m, gone) => sub(m, m.atoms.map((_, i) => i).filter(i => !gone.includes(i)));
  // The monomers behind a repeat unit (a molecule with two open ends *).
  function monomers(m0) {
    const ends = star(m0); if (ends.length !== 2) throw new Error('A repeat unit has two open ends (*).');
    const m = clone(m0), nb = nbrs(m), prev = new Map([[ends[0], -1]]), q = [ends[0]];
    for (const i of q) for (const x of nb[i]) if (!prev.has(x.i)) { prev.set(x.i, i); q.push(x.i); }
    if (!prev.has(ends[1])) throw new Error('The two open ends are not in the same molecule.');
    const back = []; for (let i = prev.get(ends[1]); i !== ends[0] && i !== -1; i = prev.get(i)) back.unshift(i);
    const bondOf = (a, b) => m.bonds.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)), el = i => m.atoms[i].el;
    const carb = i => el(i) === 'C' && nb[i].some(x => x.o === 2 && el(x.i) === 'O');
    if (back.length > 1) m.bonds.push({ a: back[0], b: back.at(-1), o: 1, join: true });
    const L = back.length, pairs = back.map((a, i) => [a, back[(i + 1) % L]]);
    const cuts = pairs.filter(([a, b]) => a !== b && ((carb(a) && 'ON'.includes(el(b))) || (carb(b) && 'ON'.includes(el(a)))));
    if (cuts.length) {
      const amide = cuts.some(([a, b]) => el(a) === 'N' || el(b) === 'N');
      for (const [a, b] of cuts) { m.bonds.splice(m.bonds.findIndex(x => (x.a === a && x.b === b) || (x.a === b && x.b === a)), 1); const c = carb(a) && 'ON'.includes(el(b)) ? a : b; m.atoms.push({ el: 'O', q: 0 }); m.bonds.push({ a: c, b: m.atoms.length - 1, o: 1 }); }
      m.bonds = m.bonds.filter(b => !b.join || !cuts.length || true);
      const r = without(m, ends);
      return { type: amide ? 'polyamide' : 'polyester', water: cuts.length, list: uniq(components(r).map(c => layout(sub(r, c)))) };
    }
    m.bonds = m.bonds.filter(b => !b.join);
    if (back.some(i => el(i) !== 'C')) throw new Error('This chain has other atoms than carbon in it, and no ester or amide bonds to cut.');
    const dbl = pairs.slice(0, -1).findIndex(([a, b]) => bondOf(a, b).o === 2);
    if (L === 4 && dbl === 1) { bondOf(back[0], back[1]).o = 2; bondOf(back[1], back[2]).o = 1; bondOf(back[2], back[3]).o = 2; }
    else {
      if (L % 2 || dbl >= 0) throw new Error('The chain between the open ends should have two carbon atoms for each monomer.');
      for (let i = 0; i < L; i += 2) { bondOf(back[i], back[i + 1]).o = 2; if (i + 2 < L) m.bonds.splice(m.bonds.indexOf(bondOf(back[i + 1], back[i + 2])), 1); }
    }
    const r = without(m, ends);
    return { type: 'addition', water: 0, list: uniq(components(r).map(c => layout(sub(r, c)))) };
  }
  const uniq = list => { const s = new Set(); return list.filter(m => { const k = canon(m); if (s.has(k)) return false; s.add(k); return true; }); };
  // The repeat unit from one or two monomers.
  function polymerise(list) {
    const ms = list.map(clone), all = { atoms: [], bonds: [] };
    if (ms.length === 1) {
      const m = ms[0], g = groups(m), al = g.filter(x => x.id === 'alkene'), nb = nbrs(m);
      const acid = g.find(x => x.id === 'acid'), other = g.find(x => ['alcohol', 'phenol', 'amine'].includes(x.id) && x.note !== 'tertiary');
      if (al.length && !(acid && other)) {
        let ends = al[0].atoms.slice();
        const conj = al.length === 2 && m.bonds.find(b => b.o === 1 && al[0].atoms.includes(b.a) !== al[0].atoms.includes(b.b) && al[1].atoms.includes(b.a) !== al[1].atoms.includes(b.b));
        const bond = (a, b) => m.bonds.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
        if (conj) { ends = [al[0].atoms.find(i => i !== conj.a && i !== conj.b), al[1].atoms.find(i => i !== conj.a && i !== conj.b)]; bond(...al[0].atoms).o = 1; bond(...al[1].atoms).o = 1; conj.o = 2; }
        else { bond(...ends).o = 1; if (nb[ends[0]].length > nb[ends[1]].length) ends.reverse(); }
        m.atoms.forEach(a => { delete a.x; });
        ends.forEach(i => { m.atoms.push({ el: '*', q: 0 }); m.bonds.push({ a: i, b: m.atoms.length - 1, o: 1 }); });
        return { type: 'addition', water: 0, m: layout(m) };
      }
      if (!acid || !other) throw new Error('One monomer alone needs a C=C bond, or both a COOH and an OH or NH₂ group.');
      m.atoms[acid.atoms[2]].el = '*'; m.atoms.push({ el: '*', q: 0 }); m.bonds.push({ a: other.atoms[0], b: m.atoms.length - 1, o: 1 });
      return { type: m.atoms[other.atoms[0]].el === 'N' ? 'polyamide' : 'polyester', water: 1, m: layout(m) };
    }
    const g = ms.map(groups), a = g.findIndex(x => x.filter(y => y.id === 'acid').length === 2), b = 1 - a;
    const nuc = a < 0 ? [] : g[b].filter(x => ['alcohol', 'phenol', 'amine'].includes(x.id) && x.note !== 'tertiary');
    if (a < 0 || nuc.length !== 2) throw new Error('Two monomers should be a diacid (two COOH) and a diol or diamine (two OH or two NH₂).');
    const [c1, c2] = g[a].filter(x => x.id === 'acid'), A = ms[a], B = ms[b];
    A.atoms[c1.atoms[2]].el = '*';
    all.atoms = [...A.atoms, ...B.atoms, { el: '*', q: 0 }]; const k = A.atoms.length;
    all.bonds = [...A.bonds, ...B.bonds.map(x => ({ a: x.a + k, b: x.b + k, o: x.o })), { a: nuc[1].atoms[0] + k, b: all.atoms.length - 1, o: 1 }];
    const oh = c2.atoms[2], bd = all.bonds.find(x => (x.a === oh || x.b === oh)); bd.a = c2.atoms[0]; bd.b = nuc[0].atoms[0] + k;
    all.atoms.forEach(x => { delete x.x; });
    return { type: B.atoms[nuc[0].atoms[0]].el === 'N' ? 'polyamide' : 'polyester', water: 2, m: layout(sub(all, all.atoms.map((_, i) => i).filter(i => i !== oh))) };
  }

  /* ---------- Lewis structures ---------- */
  // How the atoms of a small formula are joined: { atoms: [el], bonds: [[a, b]], centres: [index], q }
  function skeleton(text) {
    const f = parseFormula(text), c = f.counts, els = f.order, heavy = els.filter(e => e !== 'H'), total = els.reduce((s, e) => s + c[e], 0);
    const mk = (atoms, bonds, centres) => ({ atoms, bonds, centres, q: f.q, counts: c, order: els });
    if (els.some(e => !valence(e) || (group(Z[e]) > 2 && group(Z[e]) < 13))) throw new Error('Lewis structures work for main-group elements. For a metal complex use the sketchpad "Metal complexes".');
    if (heavy.some(e => group(Z[e]) < 3 && e !== 'Be' && e !== 'Mg') && heavy.length > 1 && !f.q) throw new Error('This is an ionic compound: write one of its ions instead, such as SO4^2-.');
    if (total > 14) throw new Error('That is a large molecule. Draw it in the sketchpad "Draw a molecule".');
    if (total === 1) return mk([els[0]], [], [0]);
    if (!heavy.length) return mk(Array(c.H).fill('H'), c.H === 2 ? [[0, 1]] : [], [0]);
    if (total === 2) return mk(els.flatMap(e => Array(c[e]).fill(e)), [[0, 1]], [0, 1]);
    const nHeavy = heavy.reduce((s, e) => s + c[e], 0);
    const en = e => EN[e] ?? 2;
    let centre = heavy.filter(e => c[e] === 1 && !(e === 'O' && c.N))
      .sort((a, b) => en(a) - en(b) || (b === 'C') - (a === 'C'))[0];
    if (c.O && centre && HAL.has(centre) && en(centre) > 3.5) centre = 'O';
    if (!centre) centre = heavy.slice().sort((a, b) => en(a) - en(b))[0];
    const others = heavy.flatMap(e => Array(c[e] - (e === centre ? 1 : 0)).fill(e));
    // Two equal centres joined to each other: H2O2, N2H4, N2O4, C2H4, C2O4^2-, S2O7 is not one of them.
    if (c[centre] === 2 && !(heavy.length === 1 && !c.H) && !(centre === 'N' && c.O === 1) && !(centre === 'S' && c.O === 3) && (total - 2) % 2 === 0 && !(c.O === 7)) {
      const rest = [...heavy.filter(e => e !== centre).flatMap(e => Array(c[e]).fill(e)), ...Array(c.H || 0).fill('H')];
      const by = {}; rest.forEach(e => { by[e] = (by[e] || 0) + 1; });
      if (Object.values(by).every(n => n % 2 === 0)) {
        const half = Object.keys(by).flatMap(e => Array(by[e] / 2).fill(e)), atoms = [centre, centre, ...half, ...half];
        return mk(atoms, [[0, 1], ...half.map((_, i) => [0, i + 2]), ...half.map((_, i) => [1, i + 2 + half.length])], [0, 1]);
      }
    }
    if (c[centre] > 1 && nHeavy > 1 && centre === 'C') throw new Error('With several carbon atoms, use the sketchpad "Draw a molecule": it accepts CH3COOH and the like.');
    const atoms = [centre, ...others], bonds = others.map((_, i) => [0, i + 1]);
    let h = c.H || 0; const os = atoms.map((e, i) => i).filter(i => i && atoms[i] === 'O');
    // H sits on O in acids (HNO3, H2SO4, HCO3-), else on the centre (CHO2-, CH2O, NH4+, HCN).
    const acid = os.length && (els[0] === 'H' || centre !== 'C') && !(centre === 'C' && os.length === 1);
    if (h && acid && h <= os.length) os.slice(0, h).forEach(i => { atoms.push('H'); bonds.push([i, atoms.length - 1]); });
    else for (; h; h--) { atoms.push('H'); bonds.push([0, atoms.length - 1]); }
    return mk(atoms, bonds, atoms.map((_, i) => i).filter(i => bonds.filter(b => b.includes(i)).length > 1));
  }
  const formal = (el, lone, bonds) => valence(el) - lone - bonds;
  const canExpand = el => period(Z[el]) > 2;
  const most = el => (el === 'H' ? 2 : !canExpand(el) ? 8 : group(Z[el]) > 16 ? 14 : 12);   // electrons around one atom
  const DEFICIENT = new Set(['B', 'Al', 'Be', 'Mg', 'Ga']);
  // All sensible Lewis structures of a skeleton, best first. Each: { orders, lone (electrons), fc, forms }
  function lewis(text) {
    const s = typeof text === 'string' ? skeleton(text) : text, n = s.atoms.length;
    const V = s.atoms.reduce((t, e) => t + valence(e), 0) - s.q;
    const single = b => b.some(i => s.atoms[i] === 'H') || b.some(i => HAL.has(s.atoms[i]) && s.bonds.filter(x => x.includes(i)).length === 1);
    const list = [];
    (function go(k, orders) {
      if (k < s.bonds.length) { for (let o = 1; o <= (single(s.bonds[k]) ? 1 : 3); o++) go(k + 1, [...orders, o]); return; }
      const sum = s.atoms.map((_, i) => s.bonds.reduce((t, b, j) => t + (b.includes(i) ? orders[j] : 0), 0));
      if (s.atoms.some((e, i) => (e === 'H' ? sum[i] > 1 : !canExpand(e) && sum[i] > 4) || sum[i] > most(e) / 2)) return;
      let left = V - 2 * orders.reduce((a, b) => a + b, 0); if (left < 0) return;
      const full = s.atoms.map((e, i) => e === 'H' || (n === 1 && e === 'He') ? Math.max(0, 2 - 2 * sum[i]) : Math.max(0, 8 - 2 * sum[i]));
      const need = full.reduce((a, b) => a + b, 0);
      const take = [];
      if (left >= need) {
        const extra = left - need;
        if (!extra) take.push(full);
        else for (const i of s.centres) if (canExpand(s.atoms[i]) && 2 * sum[i] + full[i] + extra <= most(s.atoms[i])) { const l = full.slice(); l[i] += extra; take.push(l); break; }
      } else {
        const miss = need - left;
        s.atoms.forEach((e, i) => {
          if (full[i] < miss) return;
          if (miss === 1 || DEFICIENT.has(e) || (n <= 2 && miss <= 4) || n === 1) { const l = full.slice(); l[i] -= miss; take.push(l); }
        });
      }
      for (const lone of take) {
        const fc = s.atoms.map((e, i) => formal(e, lone[i], sum[i]));
        const short = s.atoms.reduce((t, e, i) => t + (e !== 'H' && 2 * sum[i] + lone[i] < 8 ? (DEFICIENT.has(e) ? .5 : 8 - 2 * sum[i] - lone[i] === 1 ? 5 + (EN[e] > Math.min(...s.atoms.filter(y => y !== 'H').map(y => EN[y] ?? 2)) ? 3 : 0) : 20) : 0), 0);
        let score = short + fc.reduce((t, q, i) => t + Math.abs(q) + q * q * .05 + q * (EN[s.atoms[i]] ?? 2) * .1, 0);
        s.bonds.forEach(([a, b]) => { if (fc[a] * fc[b] > 0) score += 1; });
        list.push({ orders, lone, fc, sum, score, expanded: s.atoms.some((e, i) => e !== 'H' && 2 * sum[i] + lone[i] > 8) });
      }
    })(0, []);
    if (!list.length) throw new Error('No Lewis structure fits these electrons. Check the formula and the charge.');
    // Structures that are the same picture with the bonds moved round are resonance forms of one another.
    const sig = x => s.atoms.map((e, i) => e + x.fc[i] + '/' + x.lone[i] + '/' + s.bonds.map((b, j) => (b.includes(i) ? x.orders[j] + s.atoms[b[0] === i ? b[1] : b[0]] : '')).filter(Boolean).sort().join('')).sort().join('|');
    const by = new Map();
    list.sort((a, b) => a.score - b.score);
    for (const x of list) { const k = sig(x); if (by.has(k)) by.get(k).forms.push(x); else { x.forms = [x]; by.set(k, x); } }
    const best = [...by.values()];
    return { ...s, V, list: best.filter(x => x.score < best[0].score + 14).slice(0, 6), octetOnly: best.find(x => !x.expanded) };
  }
  // What is around atom i in a Lewis structure.
  function around(L, x, i) {
    const nb = L.bonds.map((b, j) => b.includes(i) ? { i: b[0] === i ? b[1] : b[0], o: x.orders[j] } : null).filter(Boolean);
    return { nb, v: vsepr(nb.length, Math.ceil(x.lone[i] / 2)), odd: x.lone[i] % 2 === 1 };
  }
  // Is a molecule or ion with one centre polar? Adds up the bonds as arrows in the real shape.
  function polarity(L, x) {
    const cs = L.centres.filter(i => L.atoms[i] !== 'H'), n = L.atoms.length;
    if (n === 1) return { polar: false, why: 'a single atom or ion has no bonds' };
    if (n === 2) { const d = Math.abs((EN[L.atoms[0]] ?? 0) - (EN[L.atoms[1]] ?? 0)); return d ? { polar: true, why: `the two ends are different (ΔEN = ${d.toFixed(1)})` } : { polar: false, why: 'the two ends are the same' }; }
    if (cs.length === 2 && L.atoms[cs[0]] === L.atoms[cs[1]]) {
      const a = around(L, x, cs[0]), flat = a.v.lone === 0;
      const same = new Set(a.nb.filter(y => y.i !== cs[1]).map(y => L.atoms[y.i])).size === 1;
      return same && flat ? { polar: false, why: 'the two halves are equal and point opposite ways' } : { polar: true, why: 'the lone pairs or different atoms bend it, so the bond arrows do not cancel' };
    }
    const a = around(L, x, cs[0]);
    // The heaviest pullers (and no double bonds) stand at the ends of a trigonal bipyramid.
    const nb = a.nb.slice().sort((p, q) => q.o - p.o || (EN[L.atoms[p.i]] - EN[L.atoms[q.i]]));
    const kinds = new Set(nb.map(y => L.atoms[y.i] + (L.bonds.some(b => b.includes(y.i) && !b.includes(cs[0])) ? 'H' : '')));
    const w = nb.map(y => 1 + (EN[L.atoms[y.i]] ?? 2) + (L.bonds.some(b => b.includes(y.i) && !b.includes(cs[0])) ? .37 : 0));
    const sum = a.v.at.reduce((s, d, k) => s.map((v, j) => v + d[j] * w[k]), [0, 0, 0]);
    const polar = Math.hypot(...sum) > 1e-6, iso = kinds.size > 1 && [5, 6].includes(a.v.n) && a.nb.length > 3;
    return { polar, iso, vec: sum, why: polar ? (kinds.size > 1 ? 'the atoms around the centre are different, so the bond arrows do not cancel' : `the ${a.v.lone > 1 ? 'lone pairs make' : 'lone pair makes'} the shape lopsided, so the bond arrows do not cancel`) : `the shape is symmetrical (${a.v.name.toLowerCase()}) with equal atoms, so the bond arrows cancel` };
  }
  // Checks a drawn structure: bond orders and lone pairs (pairs of dots) per atom.
  function checkLewis(L, orders, pairs) {
    const used = 2 * orders.reduce((a, b) => a + b, 0) + 2 * pairs.reduce((a, b) => a + b, 0), out = [];
    const sum = L.atoms.map((_, i) => L.bonds.reduce((t, b, j) => t + (b.includes(i) ? orders[j] : 0), 0));
    const e = L.atoms.map((_, i) => 2 * sum[i] + 2 * pairs[i]), fc = L.atoms.map((x, i) => formal(x, 2 * pairs[i], sum[i]));
    if (used !== L.V && !(L.V % 2 && used === L.V - 1)) out.push(`It shows ${used} electrons, but there are ${L.V} valence electrons${used > L.V ? ' (too many dots or bonds)' : ' (some are missing)'}.`);
    L.atoms.forEach((x, i) => {
      if (x === 'H') { if (e[i] !== 2) out.push('H must have exactly one bond and no dots.'); return; }
      if (e[i] > 8 && !canExpand(x)) out.push(`${x} has ${e[i]} electrons around it. Period 2 atoms can't have more than 8.`);
      else if (e[i] < 8 && !DEFICIENT.has(x)) out.push(`${x} has only ${e[i]} electrons around it, not 8.`);
    });
    const pull = a => a.reduce((s, q, i) => s + q * (EN[L.atoms[i]] ?? 2), 0), best = L.list[0], abs = a => a.reduce((s, q) => s + Math.abs(q), 0), notes = [];
    if (!out.length && abs(fc) > abs(best.fc)) notes.push(`It follows the octet rule, but smaller formal charges are possible (sum ${abs(fc)} here, ${abs(best.fc)} at best).`);
    else if (!out.length && pull(fc) > pull(best.fc) + 1e-9) notes.push('It follows the octet rule, but a negative charge should sit on the most electronegative atom.');
    return { ok: !out.length, best: !out.length && abs(fc) <= abs(best.fc) && pull(fc) <= pull(best.fc) + 1e-9 && Math.max(...fc.map(Math.abs)) <= Math.max(...best.fc.map(Math.abs)), errors: [...new Set(out)], notes, fc, e, used };
  }

  /* ---------- Electron configurations ---------- */
  const FILL = '1s 2s 2p 3s 3p 4s 3d 4p 5s 4d 5p 6s 4f 5d 6p 7s 5f 6d 7p'.split(' '), LNAME = 'spdf';
  const ODD = { 24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 }, 41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 }, 46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 }, 57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 }, 78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 }, 89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 } };
  const cap = o => 2 * (2 * LNAME.indexOf(o[1]) + 1);
  function neutralConfig(z) {
    const c = {}; let left = z;
    for (const o of FILL) { if (!left) break; c[o] = Math.min(cap(o), left); left -= c[o]; }
    if (ODD[z]) Object.assign(c, ODD[z]);
    for (const o in c) if (!c[o]) delete c[o];
    return c;
  }
  const byShell = c => Object.keys(c).sort((a, b) => a[0] - b[0] || LNAME.indexOf(a[1]) - LNAME.indexOf(b[1]));
  function electrons(text) {
    const f = parseFormula(text, { mono: true }), el = f.order[0];
    if (f.order.length > 1 || f.counts[el] > 1) throw new Error('Write one atom or ion, for example Cu2+ or Br-.');
    const z = Z[el], q = f.q; if (q >= z) throw new Error('That removes every electron.');
    const c = neutralConfig(z), steps = []; let k = q;
    for (; k > 0; k--) { const o = Object.keys(c).sort((a, b) => b[0] - a[0] || LNAME.indexOf(b[1]) - LNAME.indexOf(a[1]))[0]; steps.push(o); if (!--c[o]) delete c[o]; }
    for (; k < 0; k++) { const o = FILL.find(x => (c[x] || 0) < cap(x) && !(x[1] === 'd' && c[x] === undefined && false)); steps.push(o); c[o] = (c[o] || 0) + 1; }
    return { el, z, q, n: z - q, neutral: neutralConfig(z), steps, ...summary(c) };
  }
  const unpairedIn = (o, n) => { const k = cap(o) / 2; return n <= k ? n : 2 * k - n; };
  function summary(c) {
    const per = { s: 0, p: 0, d: 0, f: 0 }; let un = 0;
    for (const o in c) { per[o[1]] += c[o]; un += unpairedIn(o, c[o]); }
    const total = Object.values(c).reduce((a, b) => a + b, 0), core = NOBLE.filter(n => n < total && Object.entries(neutralConfig(n)).every(([o, k]) => c[o] === k)).at(-1) || 0;
    const inCore = core ? neutralConfig(core) : {};
    return { config: c, per, unpaired: un, total, core: core ? SYM[core - 1] : '', outer: byShell(c).filter(o => !(o in inCore)), order: byShell(c) };
  }
  // "[Ar]4s2 3d10 4p3" or "1s2 2s2 2p6" -> the neutral atom with that many electrons.
  function fromConfig(text) {
    let s = String(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP.indexOf(c)).replace(/\^/g, ''), c = {};
    const core = s.match(/\[\s*(He|Ne|Ar|Kr|Xe|Rn)\s*\]/); if (core) { c = neutralConfig(Z[core[1]]); s = s.replace(core[0], ' '); }
    // "1s22s22p6" has no spaces: each subshell is a digit, a letter, and the electrons up to the next subshell.
    const t = [...s.matchAll(/([1-7])([spdf])(1[0-4]|[1-9])(?=\s*(?:[1-7][spdf]|$)|\s)/g)];
    if (!t.length || t.map(x => x[0]).join('').length !== s.replace(/\s+/g, '').length) return null;
    for (const [, n, l, k] of t) { if (+k > cap('1' + l)) return null; c[n + l] = +k; }
    const total = Object.values(c).reduce((a, b) => a + b, 0), g = neutralConfig(total);
    const same = Object.keys({ ...g, ...c }).every(o => (g[o] || 0) === (c[o] || 0));
    return { z: total, el: SYM[total - 1], ground: same, ...summary(c) };
  }
  // Which orbital a set of quantum numbers belongs to, or why there is none.
  function quantum(n, l, ml, ms) {
    if (!(Number.isInteger(n) && n >= 1)) return { ok: false, why: 'n must be 1, 2, 3, …' };
    if (!(Number.isInteger(l) && l >= 0 && l < n)) return { ok: false, why: `l must be from 0 to n − 1 = ${n - 1}` };
    if (Number.isFinite(ml) && !(Number.isInteger(ml) && Math.abs(ml) <= l)) return { ok: false, why: `mₗ must be from −${l} to ${l}` };
    if (Number.isFinite(ms) && Math.abs(ms) !== .5) return { ok: false, why: 'mₛ must be +½ or −½' };
    const sub = n + (LNAME[l] || 'ghik'[l - 4] || '?'), names = [['s'], ['px', 'py', 'pz'], ['dxy', 'dxz', 'dyz', 'dx²−y²', 'dz²']][l];
    return { ok: true, sub, orbitals: 2 * l + 1, max: Number.isFinite(ml) ? (Number.isFinite(ms) ? 1 : 2) : (2 * l + 1) * (Number.isFinite(ms) ? 1 : 2), names: names?.map(x => n + x) || [] };
  }

  /* ---------- Metal complexes ---------- */
  // Ligands: charge, places it takes, place in the spectrochemical series (weak to strong) and its name.
  const LIG = {
    I: [-1, 1, 1, 'iodide'], Br: [-1, 1, 2, 'bromide'], S: [-2, 1, 3, 'sulfide'], SCN: [-1, 1, 3.5, 'thiocyanate'], Cl: [-1, 1, 4, 'chloride'], NO3: [-1, 1, 4.5, 'nitrate'], F: [-1, 1, 5, 'fluoride'], OH: [-1, 1, 6, 'hydroxide'],
    H2O: [0, 1, 7, 'water'], OH2: [0, 1, 7, 'water'], C2O4: [-2, 2, 7.5, 'oxalate'], ox: [-2, 2, 7.5, 'oxalate'], O: [-2, 1, 6.5, 'oxide'], NCS: [-1, 1, 8, 'isothiocyanate'], NH3: [0, 1, 9, 'ammonia'], py: [0, 1, 9, 'pyridine'], en: [0, 2, 10, 'ethylenediamine'], EDTA: [-4, 6, 9, 'EDTA'], edta: [-4, 6, 9, 'EDTA'],
    bipy: [0, 2, 11, 'bipyridine'], bpy: [0, 2, 11, 'bipyridine'], phen: [0, 2, 11.5, 'phenanthroline'], NO2: [-1, 1, 12, 'nitrite'], PPh3: [0, 1, 12, 'triphenylphosphine'], CN: [-1, 1, 13, 'cyanide'], CO: [0, 1, 14, 'carbon monoxide'], H: [-1, 1, 12, 'hydride'],
  };
  const SERIES = ['I', 'Br', 'S', 'Cl', 'F', 'OH', 'H2O', 'C2O4', 'NH3', 'en', 'NO2', 'CN', 'CO'];
  function complex(text, { geometry = 'auto', spin = 'auto' } = {}) {
    let s = String(text).trim().replace(/[₀-₉]/g, c => SUB.indexOf(c)).replace(/[−–]/g, '-'), q = 0, m;
    s = s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/, (_, d, g) => '^' + [...d].map(c => SUP.indexOf(c)).join('') + (g === '⁺' ? '+' : '-'));
    // Just an ion: Fe2+, Fe(II), Cr3+
    const ROM = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 };
    let metal, ox, lig = [], neutral = false;
    if ((m = s.match(/^([A-Z][a-z]?)\s*\(\s*(VII|VI|IV|V|III|II|I)\s*\)$/)) || (m = s.match(/^([A-Z][a-z]?)\s*\^?(\d)\+$/))) { metal = m[1]; ox = ROM[m[2]] ?? +m[2]; }
    else {
      const tail = s.match(/^(.*?)\s*\^?\s*(\d*)([+-])\s*$/);
      if (tail && (/\]$/.test(tail[1].trim()) || /\^|\s\d*[+-]\s*$/.test(s) || !tail[2])) { q = (tail[2] ? +tail[2] : 1) * (tail[3] === '+' ? 1 : -1); s = tail[1]; }
      s = s.replace(/\s|\^/g, ''); if (s[0] === '[' && s.at(-1) === ']') s = s.slice(1, -1);
      m = s.match(/^([A-Z][a-z]?)/); if (!m) throw new Error('Write the metal first, as in [Fe(CN)6]^3-.');
      metal = m[1]; if (!Z[metal] && Z[metal[0]]) metal = metal[0];
      let r = s.slice(metal.length); const names = Object.keys(LIG).sort((a, b) => b.length - a.length);
      while (r) {
        const b = r.match(/^[([]([^()[\]]+)[)\]](\d*)/); let name, n;
        if (b) { name = b[1]; n = b[2] ? +b[2] : 1; r = r.slice(b[0].length); }
        else { name = names.find(x => r.startsWith(x)); if (!name) throw new Error(`I don't know the ligand in "${r}". Put it in brackets, as in (NH3).`); r = r.slice(name.length); const d = r.match(/^\d*/)[0]; n = d ? +d : 1; r = r.slice(d.length); }
        if (!LIG[name]) throw new Error(`I don't know the ligand "${name}". Known ones: ${SERIES.join(', ')}.`);
        const same = lig.find(x => x.name === name); if (same) same.n += n; else lig.push({ name, n, q: LIG[name][0], dent: LIG[name][1], rank: LIG[name][2], full: LIG[name][3] });
      }
      if (!lig.length) throw new Error('Write the ligands too, as in [Fe(CN)6]^3-, or an ion such as Fe2+.');
      ox = q - lig.reduce((t, l) => t + l.n * l.q, 0); neutral = !q;
    }
    const z = Z[metal], g = group(z); if (!z || g < 3 || g > 12) throw new Error(`${metal} is not a transition metal.`);
    const d = g - ox; if (d < 0 || d > 10) throw new Error(`That would give ${metal} the oxidation state ${ox > 0 ? '+' : ''}${ox}, which can't be right. Check the charge.`);
    const cn = lig.reduce((t, l) => t + l.n * l.dent, 0), heavy = period(z) > 4;
    const strongest = Math.max(...lig.map(l => l.rank), -1), mean = lig.length ? lig.reduce((t, l) => t + l.rank * l.n * l.dent, 0) / cn : NaN;
    let geo = geometry, geoWhy = 'you chose it';
    if (geo === 'auto') {
      geo = cn === 6 || !cn ? 'octahedral' : cn === 2 ? 'linear' : cn === 5 ? 'trigonal bipyramidal' : cn === 4 ? 'tetrahedral' : 'octahedral';
      geoWhy = !cn ? 'assumed' : `coordination number ${cn}`;
      if (cn === 4 && d === 8 && (heavy || strongest >= 12)) { geo = 'square planar'; geoWhy = 'coordination number 4 and d⁸' + (heavy ? ' with a heavy metal' : ' with strong ligands'); }
      if (cn === 4 && d === 9 && mean >= 9) { geo = 'square planar'; geoWhy = 'coordination number 4 and d⁹ with N- or C-ligands'; }
    }
    const matter = geo === 'octahedral' ? d >= 4 && d <= 7 : geo === 'tetrahedral' ? d >= 3 && d <= 6 : geo === 'square planar';
    let low, why;
    if (spin !== 'auto') { low = spin === 'low'; why = 'you chose it'; }
    else if (geo === 'tetrahedral') { low = false; why = 'the splitting in a tetrahedron is small (4/9 of the octahedral one), so tetrahedral complexes are high-spin'; }
    else if (geo === 'square planar') { low = true; why = 'the top orbital of a square planar complex is far above the others'; }
    else if (!lig.length) { low = false; why = 'no ligands given, so high spin is assumed: choose the spin yourself if the question says low spin'; }
    else if (heavy) { low = true; why = `${metal} is in period ${period(z)}, where the splitting is large`; }
    else if (mean >= 9.5) { low = true; why = `${lig.map(l => l.name).join(' and ')} ${lig.length > 1 ? 'are' : 'is a'} strong-field ligand${lig.length > 1 ? 's' : ''}, so the splitting is large`; }
    else if (mean >= 6 && metal === 'Co' && ox === 3) { low = true; why = 'Co³⁺ (d⁶) is low-spin with all but the weakest ligands'; }
    else if (mean >= 8 && ox >= 3) { low = true; why = 'NH₃-type ligands on a 3+ ion give a fairly large splitting'; }
    else { low = false; why = `${lig.map(l => l.name).join(' and ')} ${lig.length > 1 ? 'are weak- or medium-field ligands' : 'is a weak- or medium-field ligand'}, so the splitting is small`; }
    const LV = {
      octahedral: [['t₂g', 0, ['dxy', 'dxz', 'dyz']], ['eg', 1, ['dz²', 'dx²−y²']]],
      tetrahedral: [['e', 0, ['dz²', 'dx²−y²']], ['t₂', .45, ['dxy', 'dxz', 'dyz']]],
      'square planar': [['dxz, dyz', 0, ['dxz', 'dyz']], ['dz²', .18, ['dz²']], ['dxy', .42, ['dxy']], ['dx²−y²', 1.1, ['dx²−y²']]],
      'trigonal bipyramidal': [['dxz, dyz', 0, ['dxz', 'dyz']], ['dxy, dx²−y²', .4, ['dxy', 'dx²−y²']], ['dz²', 1, ['dz²']]],
      linear: [['dxy, dx²−y²', 0, ['dxy', 'dx²−y²']], ['dxz, dyz', .4, ['dxz', 'dyz']], ['dz²', 1, ['dz²']]],
    }[geo];
    if (!LV) throw new Error('Choose octahedral, tetrahedral or square planar.');
    const levels = LV.map(([name, e, orb]) => ({ name, e, orb, el: orb.map(() => 0) }));
    let left = d; const put = (ls, k) => { for (const o of ls) for (let i = 0; i < o.el.length && left; i++) if (o.el[i] === k) { o.el[i]++; left--; } };
    if (low) for (const l of levels) { put([l], 0); put([l], 1); } else { put(levels, 0); put(levels, 1); }
    const unpaired = levels.reduce((t, l) => t + l.el.filter(x => x === 1).length, 0);
    return { metal, z, q, ox, d, lig, cn, geo, geoWhy, low, matter, why, levels, unpaired, magnetic: unpaired ? 'paramagnetic' : 'diamagnetic', mu: Math.sqrt(unpaired * (unpaired + 2)) };
  }
  const CORNERS = {
    octahedral: DIRS[6], tetrahedral: DIRS[4], 'square planar': [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], linear: DIRS[2], 'trigonal bipyramidal': DIRS[5],
  };
  // The isomers of a complex: every different way to put its ligands on the corners.
  function complexIsomers(c) {
    const V = CORNERS[c.geo], n = V.length; if (!c.lig.length || c.cn !== n || c.lig.some(l => l.dent > 2)) return null;
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cis = (i, j) => dot(V[i], V[j]) > -.6;
    const D = V.map(a => V.map(b => +dot(a, b).toFixed(3))), all = [];
    (function go(p) {
      if (p.length === n) { all.push(p); return; }
      for (let i = 0; i < n; i++) if (!p.includes(i) && p.every((x, k) => D[x][i] === D[k][p.length])) go([...p, i]);
    })([]);
    const det = (a, b, d) => a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0]);
    let tri = null; for (let i = 0; i < n && !tri; i++) for (let j = i + 1; j < n && !tri; j++) for (let k = j + 1; k < n && !tri; k++) if (Math.abs(det(V[i], V[j], V[k])) > .1) tri = [i, j, k];
    const proper = tri ? all.filter(p => det(...tri.map(i => V[p[i]])) * det(...tri.map(i => V[i])) > 0) : all;
    const mono = c.lig.filter(l => l.dent === 1).flatMap(l => Array(l.n).fill(l.name)), bi = c.lig.filter(l => l.dent === 2).flatMap(l => Array(l.n).fill(l.name));
    const key = (a, p) => { const o = Array(n); p.forEach((t, i) => { o[t] = a[i].l + (a[i].p === undefined ? '' : '~' + p[a[i].p]); }); return o.join('|'); };
    const min = (a, ps) => ps.reduce((b, p) => { const k = key(a, p); return b === null || k < b ? k : b; }, null);
    const found = new Map();
    const place = (a, bs, ms) => {
      if (bs.length) {
        const i = a.findIndex(x => !x), tryAt = i2 => { for (let j = i2 + 1; j < n; j++) if (!a[j] && cis(i2, j)) { const b = a.slice(); b[i2] = { l: bs[0], p: j }; b[j] = { l: bs[0], p: i2 }; place(b, bs.slice(1), ms); } };
        for (let k = i; k < n; k++) if (!a[k]) tryAt(k); return;
      }
      const i = a.findIndex(x => !x);
      if (i < 0) { const g = min(a, all), r = min(a, proper); if (!found.has(g)) found.set(g, { a, r: new Set() }); found.get(g).r.add(r); return; }
      for (const l of new Set(ms)) { const b = a.slice(); b[i] = { l }; const r = ms.slice(); r.splice(r.indexOf(l), 1); place(b, bs, r); }
    };
    place(Array(n).fill(null), bi, mono);
    const opp = (i, j) => dot(V[i], V[j]) < -.9, list = [...found.values()].map(f => {
      const at = l => f.a.map((x, i) => i).filter(i => f.a[i].l === l), one = c.lig.filter(l => l.dent === 1); let name = '';
      if (c.geo === 'octahedral' || c.geo === 'square planar') {
        const two = one.find(l => l.n === 2), three = one.filter(l => l.n === 3);
        if (three.length === 2 && one.length === 2) { const t = at(three[0].name); name = t.some((x, k) => t.some((y, h) => h > k && opp(x, y))) ? 'mer' : 'fac'; }
        else if (two && c.lig.length === 2) { const t = at(two.name); name = opp(t[0], t[1]) ? 'trans' : 'cis'; }
      }
      return { a: f.a, name, chiral: f.r.size > 1 };
    }).sort((x, y) => x.name < y.name ? -1 : 1);
    return { V, list, geometric: list.length, total: list.reduce((t, x) => t + (x.chiral ? 2 : 1), 0) };
  }

  /* ---------- Unit cells ---------- */
  const CELLS = { sc: { name: 'Simple cubic', da: 'Simpel kubisk', n: 1, cn: 6, k: 2, fill: Math.PI / 6 }, bcc: { name: 'Body-centered cubic (bcc)', da: 'Rumcentreret kubisk', n: 2, cn: 8, k: 4 / Math.sqrt(3), fill: Math.PI * Math.sqrt(3) / 8 }, fcc: { name: 'Face-centered cubic (fcc, ccp)', da: 'Fladecentreret kubisk', n: 4, cn: 12, k: 2 * Math.SQRT2, fill: Math.PI * Math.SQRT2 / 6 } };
  // M in g/mol, rho in g/cm3, a and r in pm, m in g, ball: diameter in cm. type: sc, bcc, fcc or auto.
  function unitCell({ type = 'auto', M, rho, a, r, m, ball, V }) {
    const ok = x => Number.isFinite(x) && x > 0, steps = [];
    let t = type, n = null;
    if (t === 'auto') {
      if (ok(M) && ok(rho) && ok(a)) {
        n = rho * (a * 1e-10) ** 3 * NA / M; steps.push(['Atoms per unit cell', `n = ρ·a³·N<sub>A</sub>/M = ${rho}·(${a}·10⁻¹⁰ cm)³·6.022·10²³/${M} = ${n.toFixed(2)}`]);
        t = Object.keys(CELLS).sort((x, y) => Math.abs(Math.log(CELLS[x].n / n)) - Math.abs(Math.log(CELLS[y].n / n)))[0];
      } else if (ok(a) && ok(r)) { const k = a / r; steps.push(['Edge over radius', `a/r = ${k.toFixed(3)} (2 for simple cubic, 2.309 for bcc, 2.828 for fcc)`]); t = Object.keys(CELLS).sort((x, y) => Math.abs(CELLS[x].k - k) - Math.abs(CELLS[y].k - k))[0]; }
      else return { need: 'Choose the structure, or give M, density and edge length to find it.' };
    }
    const c = CELLS[t], REL = { sc: ['a = 2r', 'r = a/2'], bcc: ['a = 4r/√3', 'r = √3·a/4'], fcc: ['a = 4r/√2 = 2√2·r', 'r = √2·a/4'] }[t];
    if (!ok(a) && ok(r)) { a = c.k * r; steps.push(['Edge length', `${REL[0]} = ${a.toFixed(1)} pm`]); }
    if (!ok(a) && ok(M) && ok(rho)) { a = Math.cbrt(c.n * M / (rho * NA)) * 1e10; steps.push(['Edge length', `a = (n·M/(ρ·N<sub>A</sub>))<sup>1/3</sup> = ${a.toFixed(1)} pm`]); }
    if (ok(a) && !ok(r)) { r = a / c.k; steps.push(['Atomic radius', `${REL[1]} = ${r.toFixed(1)} pm`]); }
    if (ok(a) && ok(M) && !ok(rho)) { rho = c.n * M / (NA * (a * 1e-10) ** 3); steps.push(['Density', `ρ = n·M/(N<sub>A</sub>·a³) = ${c.n}·${M}/(6.022·10²³·(${a.toFixed(1)}·10⁻¹⁰)³) = ${rho.toPrecision(3)} g/cm³`]); }
    else if (ok(a) && ok(rho) && !ok(M)) { M = rho * NA * (a * 1e-10) ** 3 / c.n; steps.push(['Molar mass', `M = ρ·N<sub>A</sub>·a³/n = ${M.toPrecision(4)} g/mol`]); }
    if (!ok(m)) {
      if (ok(ball)) { V = Math.PI / 6 * ball ** 3; steps.push(['Volume of the ball', `V = π·d³/6 = ${V.toPrecision(4)} cm³`]); }
      if (ok(V) && ok(rho)) { m = rho * V; steps.push(['Mass', `m = ρ·V = ${m.toPrecision(4)} g`]); }
    }
    let atoms, cells;
    if (ok(m) && ok(M)) { atoms = m / M * NA; cells = atoms / c.n; steps.push(['Atoms in the sample', `N = m/M·N<sub>A</sub> = ${sci(atoms)}`], ['Unit cells in the sample', `N/${c.n} = ${sci(cells)}`]); }
    return { type: t, ...c, count: n, a, r, rho, M, m, atoms, cells, steps };
  }
  const sci = (x, d = 3) => { if (!Number.isFinite(x)) return '—'; const a = Math.abs(x); if (a && (a >= 1e5 || a < 1e-3)) { const [m, e] = x.toExponential(d - 1).split('e'); return `${m}·10${[...String(+e)].map(c => c === '-' ? '⁻' : SUP[+c]).join('')}`; } return String(+x.toPrecision(d + 1)); };

  /* ---------- Rate plots ---------- */
  function fitLine(x, y) {
    const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0, syy = 0; x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; });
    const a = sxy / sxx, b = my - a * mx; return { a, b, r2: syy ? sxy * sxy / (sxx * syy) : 1, n };
  }
  // rows: [[t, c], ...]. The order whose plot is straightest, with k, the half-life and the start concentration.
  function rateOrder(rows) {
    const t = rows.map(r => r[0]), c = rows.map(r => r[1]); if (rows.length < 3) throw new Error('Give at least three measurements.');
    if (c.some(v => !(v > 0))) throw new Error('Concentrations must be above 0.');
    const fits = [fitLine(t, c), fitLine(t, c.map(Math.log)), fitLine(t, c.map(v => 1 / v))];
    const order = fits.map((f, i) => i).sort((a, b) => fits[b].r2 - fits[a].r2)[0], f = fits[order];
    const k = order === 2 ? f.a : -f.a, c0 = order === 0 ? f.b : order === 1 ? Math.exp(f.b) : 1 / f.b;
    const start = t.includes(0) ? c[t.indexOf(0)] : c0;
    return { fits, order, k, c0, start, half: order === 0 ? start / (2 * k) : order === 1 ? Math.LN2 / k : 1 / (k * start) };
  }
  // rows: [[T, k], ...] with T in K (or °C when celsius).
  function arrhenius(rows, celsius) {
    if (rows.length < 2) throw new Error('Give at least two temperatures.');
    const T = rows.map(r => r[0] + (celsius ? 273.15 : 0)), k = rows.map(r => r[1]);
    if (T.some(v => !(v > 0)) || k.some(v => !(v > 0))) throw new Error('Temperatures (in K) and rate constants must be above 0.');
    const f = fitLine(T.map(v => 1 / v), k.map(Math.log));
    return { f, Ea: -f.a * R, A: Math.exp(f.b), x: T.map(v => 1 / v), y: k.map(Math.log) };
  }

  /* ---------- Bond polarity ---------- */
  const NONMETAL = new Set('H B C N O F Si P S Cl Ge As Se Br Te I Xe'.split(' '));   // two of these share electrons, so HF (1.9) is polar covalent
  function bondType(text) {
    const f = parseFormula(text), els = f.order; if (els.length > 2) throw new Error(`${f.text}: give compounds of two elements.`);
    const [a, b] = els.length === 2 ? els : [els[0], els[0]]; if (EN[a] === undefined || EN[b] === undefined) throw new Error(`No electronegativity for ${EN[a] === undefined ? a : b}.`);
    const d = Math.round(Math.abs(EN[a] - EN[b]) * 10) / 10;
    return { text: f.text, html: formulaHtml(f.counts, 0, els), a, b, ea: EN[a], eb: EN[b], d, type: d > 1.8 && !(NONMETAL.has(a) && NONMETAL.has(b)) ? 'ionic' : d >= .4 ? 'polar covalent' : 'nonpolar covalent', minus: EN[a] > EN[b] ? a : b };
  }

  /* ---------- Molecules by name ---------- */
  // Names that the naming rules can't make or that everybody uses: 'name; other name': SMILES
  const LIBRARY = Object.entries({
    'Aspirin; acetylsalicylic acid': 'CC(=O)Oc1ccccc1C(=O)O', 'Vanillin': 'O=Cc1ccc(O)c(OC)c1', 'Acrylic acid; akrylsyre': 'C=CC(=O)O',
    'Tetracycline': 'CC1(O)c2cccc(O)c2C(=O)C2=C(O)C3(O)C(=O)C(C(N)=O)=C(O)C(N(C)C)C3CC12',
    'Picrocrocin': 'OCC1OC(OC2CC(C)=C(C=O)C(C)(C)C2)C(O)C(O)C1O', 'Safranal': 'CC1=C(C=O)C(C)(C)CC=C1',
    'Lignin (exam 2017 fragment)': 'CCCc1ccc(O)c(COC(c2cccc(OCC(C(=O)O)c3cc(C)ccc3O)c2)C(O)C(C)C(=O)c2cc(Oc3cccc(CC(C)=O)c3O)c(CC(=O)O)cc2CCOC)c1',
    'Cyclosporin': 'CCC1NC(=O)C(C(O)C(C)CC=CC)N(C)C(=O)C(C(C)C)N(C)C(=O)C(CC(C)C)N(C)C(=O)C(CC(C)C)N(C)C(=O)C(C)NC(=O)C(C)NC(=O)C(CC(C)C)N(C)C(=O)C(C(C)C)NC(=O)C(CC(C)C)N(C)C(=O)CN(C)C1=O',
    'Sucrose; sukrose': 'OCC1OC(OC2(CO)OC(CO)C(O)C2O)C(O)C(O)C1O', 'Sucralose': 'OCC1OC(OC2(CCl)OC(CCl)C(O)C2O)C(O)C(O)C1Cl', '18-crown-6': 'C1COCCOCCOCCOCCOCCO1',
    'Glucose; glukose': 'OCC1OC(O)C(O)C(O)C1O', 'Fructose; fruktose': 'OCC1(O)OCC(O)C(O)C1O', 'Glycerol; glycerin': 'OCC(O)CO', 'Lactic acid; mælkesyre': 'CC(O)C(=O)O', 'Citric acid; citronsyre': 'OC(=O)CC(O)(C(=O)O)CC(=O)O', 'Ascorbic acid; vitamin C; ascorbinsyre': 'OCC(O)C1OC(=O)C(O)=C1O',
    'Caffeine; koffein': 'Cn1cnc2c1c(=O)n(C)c(=O)n2C', 'Paracetamol; acetaminophen': 'CC(=O)Nc1ccc(O)cc1', 'Ibuprofen': 'CC(C)Cc1ccc(cc1)C(C)C(=O)O', 'Salicylic acid; salicylsyre': 'O=C(O)c1ccccc1O', 'Penicillin G': 'CC1(C)SC2C(NC(=O)Cc3ccccc3)C(=O)N2C1C(=O)O', 'Nicotine; nikotin': 'CN1CCCC1c1cccnc1', 'Morphine; morfin': 'CN1CCC23C4C1Cc5c2c(c(O)cc5)OC3C(O)C=C4', 'Cholesterol; kolesterol': 'CC(C)CCCC(C)C1CCC2C1(C)CCC1C2CC=C2CC(O)CCC12C', 'Dopamine; dopamin': 'NCCc1ccc(O)c(O)c1', 'Adrenaline; adrenalin': 'CNCC(O)c1ccc(O)c(O)c1',
    'Urea; urinstof': 'NC(N)=O', 'Benzene; benzen': 'c1ccccc1', 'Toluene; toluen': 'Cc1ccccc1', 'Phenol': 'Oc1ccccc1', 'Aniline; anilin': 'Nc1ccccc1', 'Styrene; styren': 'C=Cc1ccccc1', 'Naphthalene; naftalen': 'c1ccc2ccccc2c1', 'Anthracene; antracen': 'c1ccc2cc3ccccc3cc2c1', 'Pyridine; pyridin': 'c1ccncc1', 'Pyrrole; pyrrol': 'c1cc[nH]c1', 'Furan': 'c1ccoc1', 'Thiophene; thiophen': 'c1ccsc1', 'TNT; 2,4,6-trinitrotoluene': 'Cc1c(cc(cc1[N+](=O)[O-])[N+](=O)[O-])[N+](=O)[O-]',
    'Benzoic acid; benzoesyre': 'O=C(O)c1ccccc1', 'Benzaldehyde; benzaldehyd': 'O=Cc1ccccc1', 'Terephthalic acid; terephthalsyre': 'OC(=O)c1ccc(cc1)C(=O)O', 'p-Phenylenediamine; benzene-1,4-diamine': 'Nc1ccc(N)cc1', 'Hexamethylenediamine; hexane-1,6-diamine': 'NCCCCCCN', 'Adipic acid; adipinsyre': 'OC(=O)CCCCC(=O)O', 'Ethylene glycol; ethylenglycol': 'OCCO',
    'Acetone; acetone': 'CC(C)=O', 'Acetic acid; eddikesyre': 'CC(=O)O', 'Formic acid; myresyre': 'O=CO', 'Formaldehyde; formaldehyd': 'C=O', 'Acetaldehyde; acetaldehyd': 'CC=O', 'Oxalic acid; oxalsyre': 'OC(=O)C(=O)O', 'Acetylene; acetylen': 'C#C', 'Ethylene; ethylen': 'C=C', 'Propylene; propylen': 'CC=C', 'Isopropanol; isopropyl alcohol': 'CC(C)O', 'Vinyl chloride; vinylchlorid': 'C=CCl', 'Acrylonitrile; akrylonitril': 'C=CC#N', 'Methyl methacrylate; methylmethacrylat': 'C=C(C)C(=O)OC', 'Tetrafluoroethylene; tetrafluorethylen': 'FC(F)=C(F)F', 'Isoprene; isopren': 'C=C(C)C=C', 'Butadiene; 1,3-butadien': 'C=CC=C', 'Isobutane; isobutan': 'CC(C)C', 'Isobutene; isobuten': 'CC(C)=C', 'Neopentane; neopentan': 'CC(C)(C)C', 'Isopentane; isopentan': 'CCC(C)C',
    'Chloroform; kloroform': 'ClC(Cl)Cl', 'Phosgene; fosgen': 'ClC(Cl)=O', 'THF; tetrahydrofuran': 'C1CCOC1', 'Dioxane; dioxan': 'C1COCCO1', 'MTBE': 'COC(C)(C)C', 'DMSO; dimethyl sulfoxide': 'CS(C)=O', 'Limonene; limonen': 'CC1=CCC(CC1)C(C)=C',
    'Water; vand': 'O', 'Ammonia; ammoniak': 'N', 'Methane; metan': 'C', 'Carbon dioxide; kuldioxid': 'O=C=O', 'Hydrogen cyanide; hydrogencyanid': 'C#N',
  }).map(([n, s]) => ({ names: n.split('; '), smiles: s }));
  AMINO.forEach(a => { LIBRARY.push({ names: [a.name, a.da], smiles: a.side === null ? 'N1C(CCC1)C(=O)O' : a.side ? `NC(${a.side})C(=O)O` : 'NCC(=O)O' }); });
  let KEYS = null;
  const libraryName = m => { if (m.atoms.length < 3 || m.atoms.length > 95) return null; const c = canon(m); KEYS ||= new Map(LIBRARY.filter(x => x.smiles.length > 2).map(x => [canon(smiles(x.smiles)), x.names[0]])); return KEYS.get(c) || null; };
  // A name, a condensed formula or a SMILES string -> a molecule with coordinates.
  function readMolecule(text) {
    const t = String(text).trim(); if (!t) throw new Error('Write a name or a formula.');
    const low = t.toLowerCase(), hit = LIBRARY.find(x => x.names.some(n => n.toLowerCase() === low));
    if (hit) return layout(smiles(hit.smiles));
    // SMILES has no H in it (CC(=O)O); a chain formula does (CH3COOH).
    const asSmiles = () => { try { const m = smiles(t); return m.atoms.length && !badAtoms(m).length ? layout(m) : null; } catch { return null; } };
    if (!/H/.test(t.replace(/\[[^\]]*\]/g, '')) && (t.match(/C(?!l)|c/g) || []).length > 1 && /^[A-Za-z0-9@+\-[\]()=#/\\.%*]+$/.test(t) && !/[a-z]{3}/.test(t.replace(/Cl|Br/g, ''))) { const m = asSmiles(); if (m) return m; }
    const plain = /^([A-Z][a-z]?\d*)+$/.test(t);
    if (/^[^a-z]*[A-Z]/.test(t) || /^[*([-]/.test(t)) {
      const c = condensed(t); if (c && !(plain && c.atoms.length === 1 && c.atoms[0].el === 'C' && /[02-9]\d*H/.test(t))) return layout(c);
    }
    let n = null; try { n = /[a-z]{3}/.test(low) ? fromName(t) : null; } catch { n = null; }
    if (n) return layout(n);
    if (/^[A-Za-z0-9@+\-[\]()=#/\\.%*]+$/.test(t) && !/H\d/.test(t.replace(/\[[^\]]*\]/g, ''))) { const m = asSmiles(); if (m) return m; }
    if (plain && /C\d*H\d*/.test(t)) { let one = null; try { one = isomers(t, { ms: 400 }).list; } catch { /* the message below fits */ } if (one?.length === 1) return layout(one[0]); }
    if (plain && /C\d*H\d*/.test(t)) throw new Error(`${t} only says how many atoms there are. Write it as a chain (CH3CH2OH), use its name, or list its isomers in the sketchpad "Isomers".`);
    throw new Error(`I couldn't read "${t}". Try a name (2-methylpentane, aspirin), a chain (CH3CH(OH)CH3), or draw it.`);
  }
  // Everything the Molecule sketchpad shows about a drawing.
  function analyse(m) {
    const nb = nbrs(m), c = counts(m), g = groups(m), sp = sigmaPi(m), st = stereo(m), aro = new Set(aromaticRings(m, rings(m), nb).flat());
    const parts = components(m).length, heavy = m.atoms.length;
    const val = Object.entries(c).reduce((s, [e, n]) => s + n * ({ C: 2, Si: 2, N: 1, P: 1, B: 1, H: -1, F: -1, Cl: -1, Br: -1, I: -1 }[e] || 0), 2);
    const info = m.atoms.map((_, i) => m.atoms[i].el === '*' ? null : atomInfo(m, i, nb, aro));
    const donors = m.atoms.reduce((s, a, i) => s + (['N', 'O', 'F'].includes(a.el) ? info[i].h : 0), 0);
    const acceptors = m.atoms.reduce((s, a, i) => s + (['N', 'O', 'F'].includes(a.el) && info[i].lp && !(a.el === 'N' && info[i].next) ? 1 : 0), 0);
    const cc = {}; for (const b of m.bonds) if (m.atoms[b.a].el === 'C' && m.atoms[b.b].el === 'C') { const k = aro.has(b.a) && aro.has(b.b) && rings(m).some(r => r.includes(b.a) && r.includes(b.b)) ? 1.5 : b.o; cc[k] = (cc[k] || 0) + 1; }
    const polarBond = m.bonds.some(b => Math.abs((EN[m.atoms[b.a].el] ?? 2.5) - (EN[m.atoms[b.b].el] ?? 2.5)) > .45) || m.atoms.some((a, i) => ['N', 'O'].includes(a.el) && info[i].h);
    return { counts: c, M: molarMass(c), q: charge(m), dou: charge(m) || star(m).length ? null : val / 2 + (parts - 1), rings: rings(m).length, groups: g, sigma: sp.sigma, pi: sp.pi, info, stereo: st, donors, acceptors, cc, polarBond, parts, heavy, bad: badAtoms(m), name: parts === 1 && !star(m).length ? iupac(m) : null, library: parts === 1 ? libraryName(m) : null };
  }

  return { SYM, Z, EN, mass, group, period, valence, parseFormula, formulaHtml, chargeText, molarMass, clone, nbrs, hCount, badAtoms, lonePairs, counts, charge, components, sub, rings, aromaticRings, canon, classes, smiles, condensed, GROUP_INFO, groups, SHAPES, vsepr, atomInfo, sigmaPi, stereo, iupac, fromName, layout, isomers, AMINO, peptide, star, monomers, polymerise, skeleton, lewis, around, polarity, checkLewis, electrons, fromConfig, quantum, unpairedIn, neutralConfig, byShell, LIG, SERIES, complex, complexIsomers, CELLS, unitCell, sci, fitLine, rateOrder, arrhenius, bondType, LIBRARY, libraryName, readMolecule, analyse, DIRS };
})();
