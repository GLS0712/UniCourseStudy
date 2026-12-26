// Compendium search: ranks a compendium's sections for whatever the student types, in the browser, offline.
// CMP_SEARCH.create(data) builds the index from data.sections (titles) and data.search (from scripts/compendium/search-index.mjs:
// each section's text and extra keywords, and synonym groups). index.find(query, n) returns the n best sections:
// [{ id, score, terms }], where terms are the words that matched (for highlighting).
//
// How a query is matched, for each word of it:
//   - the same word, or another form of it (a light English and Danish stemmer: "forces", "kræfterne" -> "kraft"/"force"),
//   - words that start with it (typing "acc" finds "acceleration"), and long words inside Danish compounds ("hastighed" in
//     "vinkelhastighed"),
//   - words one or two letters off (typos: "accelaration", "frcition"),
//   - its synonyms, in English and Danish (synonyms.json: "kraft" -> "force", "cop" -> "coefficient of performance"),
//   - formulas typed without spaces ("F=ma", "pV=nRT") against the formulas in the keywords.
// A section's title counts most, then its keywords, the titles of the chapter and section it's in, and then its text.
// Sections that match more of the query's words win: a section with every word beats one with only the rarest word.
const CMP_SEARCH = (() => {
  const FOLD = { æ: 'ae', ø: 'oe', å: 'aa', ß: 'ss' };
  const GREEK = { α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', Δ: 'delta', ε: 'epsilon', η: 'eta', θ: 'theta', λ: 'lambda', μ: 'mu', π: 'pi',
    ρ: 'rho', σ: 'sigma', τ: 'tau', φ: 'phi', Φ: 'phi', χ: 'chi', ω: 'omega', Ω: 'omega', ℓ: 'l' };
  const STOP = new Set(('a an the of to in on at for and or but is are was were be been it its this that these those with by from as into ' +
    'how what which who when where why do does did can could should would will i you we my your me us there here than then so if not no ' +
    'get got find calculate compute work out use using want need some any about between per vs versus ' +
    'en et den det de der og at i på af til med for som er var har have hvad hvordan hvor hvilken hvilke hvorfor jeg du vi man skal kan ' +
    'ikke om fra ved eller når så også min mit mine sin sit sine hvis bliver blive mig dig ' +
    'finder finde beregn beregne beregner udregne udregner regne regner bestem bestemme forklar forklare betyder ' +
    'calculate calculating determine solve explain show mean means does').split(' ').map(w => w.replace(/[æøå]/g, c => ({ æ: 'ae', ø: 'oe', å: 'aa' })[c])));
  // Kept even though short: symbols and abbreviations students search for.
  const SHORT = new Set(['g', 'f', 'v', 'a', 'p', 'q', 'e', 'b', 'i', 'r', 'u', 'n', 'k', 'w', 'x', 't', 'm', 'c', 'l']);

  const norm = s => String(s).replace(/[αβγδΔεηθλμπρστφΦχωΩℓ]/g, c => ' ' + GREEK[c] + ' ').toLowerCase()
    .replace(/[æøåß]/g, c => FOLD[c]).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const words = s => norm(s).match(/[a-z0-9]+/g) || [];
  // A light stemmer for English and Danish endings. Only has to give the same stem for the forms of a word.
  const ENDS = ['erne', 'ernes', 'enes', 'ende', 'ions', 'ing', 'ies', 'ene', 'ers', 'es', 'er', 'en', 'et', 'ed', 'ly', 's', 'e'];
  function stem(w) {
    if (w.length <= 3 || /\d/.test(w)) return w;
    for (const e of ENDS) if (w.endsWith(e) && w.length - e.length >= 3) { w = w.slice(0, -e.length); break; }
    return w.replace(/(.)\1$/, '$1');
  }
  const compact = s => norm(s).replace(/[^a-z0-9]/g, '');

  // Damerau-Levenshtein distance, stopping early once it passes max.
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const c = [i]; let lo = i;
      for (let j = 1; j <= b.length; j++) {
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v); if (v < lo) lo = v;
      }
      if (lo > max) return max + 1;
      p2 = p; p = c;
    }
    return p[b.length];
  }

  // Field weights: how much a word counts in each part of a section.
  const W = { title: 5, keys: 3, parent: 1.2, body: 1 };

  function create(data) {
    const ids = Object.keys(data.sections), S = data.search || { docs: {}, synonyms: [] };
    // The chapter and section each heading is in, from the order of the contents and the numbers.
    const parents = {}; let ch = null, sec = null;
    for (const id of ids) {
      const [n] = data.sections[id];
      if (n && !n.includes('.')) { ch = id; sec = null; parents[id] = []; }
      else if (n) { sec = id; parents[id] = ch ? [ch] : []; }
      else parents[id] = [ch, sec].filter(Boolean);
    }
    // Titles with their math as plain text (the contents' titles have the PDF's math markup in them).
    const title = id => (S.docs[id] || [])[2] || data.sections[id][1];
    const docs = [];
    // Per section: term -> weighted count; body length for length normalisation; formulas (compacted keywords) for exact matches.
    for (const id of ids) {
      const [body = '', keys = ''] = S.docs[id] || [];
      const t = new Map(), add = (text, w) => { for (const x of words(text)) { if (STOP.has(x)) continue; const s = stem(x); t.set(s, (t.get(s) || 0) + w); } };
      add(title(id), W.title);
      add(keys, W.keys);
      for (const p of parents[id]) add(title(p), W.parent);
      const bw = words(body).filter(x => !STOP.has(x));
      add(bw.join(' '), W.body);
      const formulas = keys.split('|').map(k => k.trim()).filter(k => /[=^/*]/.test(k) || /\d/.test(k)).map(compact).filter(k => k.length >= 3);
      docs.push({ id, t, len: bw.length, formulas, titleWords: [...new Set(words(title(id)).filter(x => !STOP.has(x)).map(stem))] });
    }
    // Document frequency of each term, for idf.
    const df = new Map();
    for (const d of docs) for (const k of d.t.keys()) df.set(k, (df.get(k) || 0) + 1);
    const N = docs.length, avgLen = docs.reduce((a, d) => a + d.len, 0) / N || 1;
    const idf = k => Math.log(1 + (N - (df.get(k) || 0) + 0.5) / ((df.get(k) || 0) + 0.5));
    const terms = [...df.keys()];

    // Synonym groups: each group as lists of stemmed words, and its formula forms compacted.
    // Lone letters are left out ("newton" = "N" would match every N in the text). Formulas ("f=ma", "kg m/s²") are only
    // matched whole, against a formula in the query, not word by word.
    const FORMULA = /[=^/*²³√∝·×+]/;
    const groups = (S.synonyms || []).map(g => g.map(p => ({ w: FORMULA.test(p) ? [] : words(p).filter(x => x.length > 1 && !STOP.has(x)).map(stem), c: FORMULA.test(p) ? compact(p) : '' }))
      .filter(p => p.w.length || p.c.length >= 3));

    // The terms in the index that a query word could mean, with how sure we are (1 = the same word).
    const cache = new Map();
    function expand(q, last) {
      const key = q + (last ? '!' : ''); if (cache.has(key)) return cache.get(key);
      const out = new Map(), put = (k, w) => { if ((out.get(k) || 0) < w) out.set(k, w); };
      const s = stem(q);
      if (df.has(s)) put(s, 1);
      if (df.has(q)) put(q, 1);
      if (q.length >= 2 && !/^\d+$/.test(q)) for (const k of terms) {
        if (k === s) continue;
        // Words that start with it: likelier while it's still being typed, and unlikely when it's a whole word itself ("car", "carnot").
        if (q.length >= 3 && k.startsWith(q)) put(k, (last ? 0.85 : 0.7) * (df.has(s) || df.has(q) ? 0.5 : 1));
        else if (s.length >= 4 && k.startsWith(s)) put(k, 0.75);
        else if (s.length >= 5 && k.length > s.length + 2 && k.includes(s)) put(k, 0.5);
        else if (q.length >= 5) {
          const max = q.length >= 8 ? 2 : 1, d = Math.min(dist(s, k, max), dist(q, k, max));
          if (d <= max) put(k, d === 1 ? 0.65 : 0.45);
          // A typo in a word that's still being typed: compare with the start of longer words.
          else if (last && k.length > q.length && dist(q, k.slice(0, q.length), 1) <= 1) put(k, 0.45);
        }
      }
      // Keep the strongest few, so a short prefix doesn't pull in half the dictionary.
      const r = [...out].sort((a, b) => b[1] - a[1] || idf(b[0]) - idf(a[0])).slice(0, 12);
      cache.set(key, r);
      return r;
    }

    function find(query, n = 6) {
      const raw = words(query);
      if (!raw.length) return [];
      const endsTyping = !/\s$/.test(query);
      // The concepts of the query: each meaningful word, plus synonyms of the words and phrases in it.
      // ("a" and "i" are words, unless the whole query is symbols like "v a t").
      // A lone letter that isn't a symbol is left over from "newton's" or similar.
      let qw = raw.filter(x => (x.length > 1 || SHORT.has(x) || /\d/.test(x)) && (!STOP.has(x) || SHORT.has(x) && raw.every(y => y.length <= 2)));
      if (!qw.length) qw = raw;
      const qs = qw.map(stem);
      const concepts = qw.map((w, i) => ({ word: w, phrases: [], exp: new Map(w.length < 2 && !SHORT.has(w) ? [] : expand(w, endsTyping && i === qw.length - 1 && w === raw.at(-1))) }));
      const qc = compact(query);
      for (const g of groups) {
        // Which concepts this group's phrase covers: the phrase's words, in order, among the query's (or its formula, compacted).
        let hit = null;
        for (const p of g) {
          if (p.c && FORMULA.test(query) && qc.includes(p.c) && p.c.length >= qc.length / 2) { hit = [...concepts.keys()]; break; }
          if (!p.w.length) continue;
          for (let i = 0; i + p.w.length <= qs.length && !hit; i++)
            if (p.w.every((x, j) => x === qs[i + j] || x.length >= 5 && dist(x, qs[i + j], 1) <= 1)) hit = p.w.map((_, j) => i + j);
          if (hit) break;
        }
        if (!hit) continue;
        // Each query word the phrase covers can now also be matched by any phrase of the group: one-word ones as words,
        // longer ones only where the section has all their words ("angular momentum" = "impulsmoment" = "L = Iω").
        for (const i of hit) {
          const c = concepts[i];
          for (const p of g) {
            if (p.w.length === 1) { if (df.has(p.w[0]) && (c.exp.get(p.w[0]) || 0) < 0.8) c.exp.set(p.w[0], 0.8); }
            else if (p.w.length > 1 && p.w.every(x => df.has(x))) c.phrases.push(p.w);
          }
        }
      }
      const total = concepts.length;

      const scored = [];
      for (const d of docs) {
        let score = 0, covered = 0;
        const matched = new Set();
        for (const c of concepts) {
          // The best way this concept matches this section, plus a little for the other ways (synonyms that are also there).
          let best = 0, extra = 0;
          const one = (k, w) => {
            const f = d.t.get(k); if (!f) return 0;
            return w * idf(k) * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * d.len / avgLen));
          };
          const take = v => { if (v > best) { extra += best * 0.15; best = v; } else extra += v * 0.15; };
          for (const [k, w] of c.exp) { const v = one(k, w); if (v) { take(v); matched.add(k); } }
          for (const p of c.phrases) {
            if (!p.every(k => d.t.has(k))) continue;
            take(0.8 * p.reduce((a, k) => a + one(k, 1), 0) / p.length * 1.3);
            p.forEach(k => matched.add(k));
          }
          if (best) { score += best + Math.min(extra, best * 0.5); covered += 1; }
        }
        if (!covered) continue;
        // Coverage: every word of the query should be explained; missing words cost a lot.
        score *= Math.pow(covered / total, 2);
        // Bonus when the words are in the title itself, more when the whole title is asked for.
        // (a query word counts when it, a close form of it or a synonym is in the title).
        const tw = new Set(d.titleWords);
        const inTitle = concepts.filter(c => [...c.exp].some(([k, w]) => w >= 0.75 && tw.has(k)) || c.phrases.some(p => p.every(k => tw.has(k)))).length;
        if (inTitle) score *= 1 + 0.6 * inTitle / Math.max(tw.size, concepts.length) + (inTitle === concepts.length && concepts.length >= tw.size ? 0.5 : 0);
        // A formula typed out, the same as one in the keywords.
        if (qc.length >= 3 && /[=^/*]/.test(query) && d.formulas.some(f => f === qc || f.length >= 4 && (f.includes(qc) || qc.includes(f)))) score = score * 1.5 + 4;
        scored.push({ id: d.id, score, terms: [...matched] });
      }
      // A formula that matched no words at all (e.g. "E=mc^2") still finds the sections that list it.
      if (!scored.length && qc.length >= 3) for (const d of docs) if (d.formulas.some(f => f === qc || f.includes(qc))) scored.push({ id: d.id, score: 1, terms: [] });
      scored.sort((a, b) => b.score - a.score);
      return scored.slice(0, n);
    }

    // The sentence of a section's text that best shows why it matched, cut to about len characters, as [text, words to mark].
    function snippet(id, terms, len = 150) {
      const body = (S.docs[id] || [''])[0];
      if (!body) return '';
      const want = new Set(terms), sents = body.split(/(?<=[.;:])\s+/);
      // With no matching words, the first sentence that says something (not "Asked:").
      let best = sents.find(s => s.length >= 30) || sents[0], top = 0;
      for (const s of sents) {
        const hits = new Set(words(s).map(stem).filter(x => want.has(x))).size;
        if (hits > top) { top = hits; best = s; }
      }
      return best.length > len ? best.slice(0, len).replace(/\s+\S*$/, '') + ' …' : best;
    }
    // Whether a word of the shown text is one that matched, for highlighting.
    const marks = (word, terms) => { const s = stem(norm(word)); return terms.includes(s); };

    return { find, snippet, marks, parents, title };
  }
  return { create, words, stem, norm };
})();
if (typeof module !== 'undefined') module.exports = CMP_SEARCH;
