// Checks the course list and every course's data for mistakes: npm run check, or npm run check -- <course id> for one course.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { readCourses, findCourse } from './courses.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// document: a stand-in, for data files that read a setting from the page when a value is asked for.
const ctx = vm.createContext({ DECKS: {}, FEATURES: {}, COMPENDIA: {}, CODELIBS: {}, SOLVERS: {}, SHEETS: {}, DIAGRAMS: {}, document: { getElementById: () => null } });
const run = file => vm.runInContext(readFileSync(join(root, file), 'utf8'), ctx, { filename: file });
run('features/solver/formulas.js');   // FORMULAS and FormulaCards, for checking formula cards
run('features/solver/arrays-engine.js'); // DataArrays, for the Data arrays calculator's examples
run('features/solver/lookup.js');     // FormulaLookup, for checking the formula lookup's data
run('features/sheet/sheet.js');       // the spreadsheet formula engine, for checking workbooks
run('features/diagrams/mechanics-engine.js'); // MECH, for solving the Mechanics builder's examples
run('features/diagrams/graph-engine.js'); // GRAPH, for the Graph builder's examples
run('features/diagrams/figures-engine.js'); // FIG, for the figure sketchpads' examples
run('features/guide/guide.js');       // QuestionGuide, for the question guide's examples
run('features/pyguide/pyguide.js');   // PyGuideSearch, for checking the Python guide's search
run('features/compendium/search.js'); // CMP_SEARCH, for checking the compendium search

const errors = [];
const known = ['flashcards', 'compendium', 'code', 'solver', 'sheet', 'diagrams', 'guide', 'pyguide'];
const every = readCourses(ctx);
const COURSES = process.argv[2] ? [findCourse(process.argv[2], every)] : every;
const waiting = COURSES.filter(c => !c.ready).map(c => c.id);
const loaded = new Set();   // a script is loaded once, as in the page
const seen = new Set();
let cards = 0, decks = 0;

for (const c of COURSES) {
  const at = `course ${c.id ?? '?'}`;
  if (!c.id || !c.name) errors.push(`${at}: needs id and name`);
  if (seen.has(c.id)) errors.push(`${at}: id is used twice`);
  seen.add(c.id);
  if (!c.ready) continue;   // no course.js yet; listed at the end
  if (!Array.isArray(c.features)) { errors.push(`${at}: needs a features list`); continue; }
  for (const f of c.features) {
    if (!known.includes(f.type)) errors.push(`${at}: unknown study tool "${f.type}"`);
    for (const s of f.scripts || []) {
      if (!existsSync(join(root, s))) errors.push(`${at}: file ${s} not found`);
      else if (!loaded.has(s)) try { loaded.add(s); run(s); } catch (e) { errors.push(`${s}: ${e.message}`); }
    }
    if (f.type === 'flashcards') checkDeck(at, f);
    if (f.compendium) checkCompendium(at, f);
    if (f.type === 'code' || (f.type === 'solver' && f.library)) checkCode(at, f);
    if (f.type === 'solver') checkSolver(at, f);
    if (f.type === 'sheet') checkSheet(at, f);
    if (f.type === 'diagrams') checkDiagrams(at, f);
    if (f.type === 'guide') checkGuide(at, f, c);
    if (f.type === 'pyguide') checkPyGuide(at, f, c);
  }
}

function checkDeck(at, f) {
  const DECK = ctx.DECKS[f.deck];
  if (!DECK) { errors.push(`${at}: deck "${f.deck}" is not set by any of its scripts`); return; }
  decks++;
  const one = String.raw`(B|L\d+|E\d\d((0[1-9]|1[0-2])T?)? Q\d+)`;
  const source = new RegExp(`^${one}(, ${one})*$`);
  for (const [topic, entry] of Object.entries(DECK)) {
    if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !Array.isArray(entry[1])) {
      errors.push(`${f.deck}/${topic}: must be ["Topic name", [cards...]]`);
      continue;
    }
    if (entry[2] !== undefined && !['spring', 'fall'].includes(entry[2])) errors.push(`${f.deck}/${topic}: semester must be "spring" or "fall", not "${entry[2]}"`);
    entry[1].forEach((card, i) => {
      const id = `${f.deck}/${topic}${i + 1}`;
      cards++;
      const [src, q, opts, why, extra = {}] = card;
      if (typeof src !== 'string' || !source.test(src)) errors.push(`${id}: source "${src}" should look like "B", "L4", "E24 Q3" or "E2412 Q3"`);
      if (typeof q !== 'string' || !q.trim()) errors.push(`${id}: missing question`);
      if (!Array.isArray(opts) || opts.length !== 4) errors.push(`${id}: needs exactly 4 options (the correct one first)`);
      else if (new Set(opts).size !== 4) errors.push(`${id}: has duplicate options`);
      if (typeof why !== 'string' || !why.trim()) errors.push(`${id}: missing explanation`);
      for (const k of Object.keys(extra)) if (!['c', 'i', 'n', 'tol', 'k'].includes(k)) errors.push(`${id}: unknown field "${k}" (use c for code, i for image, n for a calculation result, k: 1 for a symbolic calculation)`);
      if (extra.n !== undefined && !(Array.isArray(extra.n) && extra.n.length === 2 && Number.isFinite(extra.n[0]) && typeof extra.n[1] === 'string')) errors.push(`${id}: n must be [number, "unit"]`);
      if (extra.tol !== undefined && !(extra.n && extra.tol > 0 && extra.tol < 1)) errors.push(`${id}: tol must be between 0 and 1, and only goes with n`);
      if (extra.i && !existsSync(join(root, (f.images || '') + extra.i + '.png'))) errors.push(`${id}: image ${(f.images || '')}${extra.i}.png not found`);
    });
  }
}

// A compendium: its PDF exists, and every card link points at a known section with a page.
function checkCompendium(at, f) {
  const C = ctx.COMPENDIA[f.compendium];
  if (!C) { errors.push(`${at}: compendium "${f.compendium}" is not set by any of its scripts`); return; }
  if (C.file === null) return;   // not built yet
  if (!existsSync(join(root, C.file))) errors.push(`${at}: ${C.file} not found`);
  // The copy of the PDF the app's own viewer reads (compendium-pdf.js next to it) is the same PDF.
  else {
    const copy = join(root, C.file.replace(/\.pdf$/i, '-pdf.js'));
    const sha = existsSync(copy) && (readFileSync(copy, 'utf8').match(/sha256 of the PDF: (\w+)/) || [])[1];
    if (sha !== createHash('sha256').update(readFileSync(join(root, C.file))).digest('hex')) errors.push(`${at}: ${C.file.replace(/\.pdf$/i, '-pdf.js')} is missing or not the current PDF; run "npm run compendium -- ${f.compendium} pdf-data"`);
  }
  const DECK = f.deck && ctx.DECKS[f.deck];
  for (const [id, s] of Object.entries(C.cards)) {
    if (!C.sections[s] || !(C.sections[s][2] > 0)) errors.push(`${f.compendium}: card ${id} links to unknown section "${s}"`);
    if (DECK) { const [, t, n] = id.match(/^(.*?)(\d+)$/) || []; if (!DECK[t] || !DECK[t][1][n - 1]) errors.push(`${f.compendium}: card ${id} is not in deck ${f.deck}`); }
  }
  if (DECK) for (const t in DECK) DECK[t][1].forEach((_, i) => { if (!C.cards[t + (i + 1)]) errors.push(`${f.compendium}: card ${t}${i + 1} has no compendium section`); });
  // The search data (compendium-search.js): every section has its text, and searching a section's title finds it.
  if (f.type === 'compendium' && C.search) {
    for (const id in C.sections) if (!C.search.docs[id]) errors.push(`${f.compendium}: section "${id}" has no search data; run "npm run compendium -- ${f.compendium} search"`);
    const ix = vm.runInContext('CMP_SEARCH', ctx).create(C), ids = Object.keys(C.sections);
    const lost = ids.filter(id => !ix.find(ix.title(id), 5).some(h => h.id === id));
    // A few titles are shared ("Summary"), so allow some; many lost means the search broke.
    if (lost.length > ids.length * 0.05) errors.push(`${f.compendium}: searching for their title doesn't find ${lost.length} sections, e.g. ${lost.slice(0, 5).join(', ')}`);
  }
}

// A spreadsheet: its .xlsx is there and unchanged since npm run build-sheet, and the page works out every
// formula to the same value Excel saved in the file.
function checkSheet(at, f) {
  const B = ctx.SHEETS[f.sheet];
  if (!B) { errors.push(`${at}: spreadsheet "${f.sheet}" is not set by any of its scripts`); return; }
  const file = join(root, B.file);
  if (!existsSync(file)) { errors.push(`${at}: ${B.file} not found`); return; }
  if (createHash('sha256').update(readFileSync(file)).digest('hex') !== B.sha256) errors.push(`${at}: ${B.file} changed since the last build. Run npm run build-sheet.`);
  const S = ctx.FEATURES.sheet;
  for (const sh of B.sheets) {
    const vals = {};
    for (const [ref, c] of Object.entries(sh.cells)) if (!c.f && c.v !== undefined) vals[ref] = c.v;
    let res;
    try { res = S.calc(sh, vals); } catch (e) { errors.push(`${at}: ${sh.name}: ${e.message}`); continue; }
    for (const [ref, c] of Object.entries(sh.cells)) {
      if (!c.f || c.v === undefined) continue;
      const a = res[ref], b = c.v;
      const same = typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)) : a === b;
      if (!same) errors.push(`${at}: ${sh.name}!${ref} =${c.f} gives ${a} in the page but ${b} in Excel`);
    }
  }
}

// A diagram studio: every sketchpad is in the page, and every function its buttons and menus name exists.
function checkDiagrams(at, f) {
  const D = ctx.DIAGRAMS[f.diagrams];
  if (!D) { errors.push(`${at}: diagram studio "${f.diagrams}" is not set by any of its scripts`); return; }
  for (const [id] of D.panes) if (!D.html.includes(`id="${id}"`)) errors.push(`${f.diagrams}: sketchpad ${id} is not in its html`);
  // The studio's own list of questions with known answers.
  if (f.checks) {
    if (!existsSync(join(root, f.checks))) errors.push(`${at}: ${f.checks} not found`);
    else for (const [name, got, want] of vm.runInContext(readFileSync(join(root, f.checks), 'utf8'), ctx, { filename: f.checks })) if (got !== want) errors.push(`${f.diagrams}: ${name} gives ${got}, not ${want}`);
  }
  // The Mechanics builder's examples still give their answers.
  const MECH = D.mechanics && vm.runInContext('MECH', ctx);
  for (const p of D.mechanics || []) {
    const r = MECH.solve(p.scene), A = r.answer;
    const text = String(A?.html).replace(/<\/span><span>/g, '/').replace(/<[^>]+>/g, '');
    if (r.errors.length || r.warns.length || !A) errors.push(`${f.diagrams}: mechanics example "${p.name}": ${[...r.errors, ...r.warns].join(' ') || 'no answer'}`);
    else if (typeof p.expect === 'number' ? !(Math.abs(A.x - p.expect) < 1e-3 * Math.abs(p.expect)) : text !== p.expect) errors.push(`${f.diagrams}: mechanics example "${p.name}" gives ${typeof p.expect === 'number' ? A.x : text}, not ${p.expect}`);
  }
  // The Graph builder's examples too.
  const GRAPH = D.graphs && vm.runInContext('GRAPH', ctx);
  for (const p of D.graphs || []) {
    const r = GRAPH.solve(p.scene), [id, a, b, c] = p.expect, want = c ?? b;
    const got = r.ok ? (c === undefined ? r.at(id, a) : r.change(id, a, b))?.x : undefined;
    if (r.errors.length || r.warns.length) errors.push(`${f.diagrams}: graph example "${p.name}": ${[...r.errors, ...r.warns].join(' ')}`);
    else if (!(Math.abs(got - want) <= 1e-3 * Math.abs(want))) errors.push(`${f.diagrams}: graph example "${p.name}" gives ${got}, not ${want}`);
  }
  checkFigures(f.diagrams, D);
  const src = D.setup.toString();
  for (const [, names] of D.html.matchAll(/data-(?:act|change)="([^"]*)"/g))
    for (const n of names.split(/\s+/)) if (!src.includes(`function ${n}(`) || !new RegExp(`actions: \\{[^}]*\\b${n}\\b`).test(src)) errors.push(`${f.diagrams}: a button runs ${n}, which is not one of its actions`);
}

// The figure sketchpads: every example still gives its answers, and the buttons in the list open something that exists.
function checkFigures(name, D) {
  if (!D.figures) return;
  const FIG = vm.runInContext('FIG', ctx), { examples, guide } = D.figures;
  for (const [pad, list] of Object.entries(examples)) for (const e of list) {
    if (!e.expect) continue;
    let sc = JSON.parse(JSON.stringify(e.scene)), fn = e.fn || pad;
    if (fn === 'energy') sc = sc.en;
    if (fn === 'coils') sc = { x: sc.x / 100, coils: sc.coils.map(c => ({ ...c, x: c.x / 100, R: c.R / 100 })) };
    if (fn === 'loop') { const q = sc[sc.mode]; sc = { ...q, kind: sc.mode, w: q.w / 100, h: q.h / 100, d: q.d / 100 }; }
    const r = FIG[fn](sc);
    if (!r.ok) { errors.push(`${name}: figure example "${e.name}": ${r.errors.join(' ')}`); continue; }
    for (const [path, want] of Object.entries(e.expect)) {
      const got = path.split('.').reduce((o, k) => o?.[k], r);
      if (typeof want === 'number' ? !(Math.abs(got - want) <= (e.tol ?? 0.005) * Math.abs(want) + 1e-12) : got !== want) errors.push(`${name}: figure example "${e.name}": ${path} is ${got}, not ${want}`);
    }
  }
  const panes = D.panes.map(p => p[0]);
  for (const g of guide.figures) for (const [pane, , ex] of g.open || []) {
    const [pad, i] = (ex || '').split(':');
    if (!panes.includes(pane) || (ex && !examples[pad]?.[i])) errors.push(`${name}: "${g.title}" opens ${pane} ${ex || ''}, which isn't there`);
  }
}

// A code library: loaded, and the same as the .py files in its folder (else run `npm run build-code`).
function checkCode(at, f) {
  const L = ctx.CODELIBS[f.library];
  if (!L) { errors.push(`${at}: code library "${f.library}" is not set by any of its scripts`); return; }
  const dir = join(root, ((f.scripts || []).find(s => s.endsWith('code.js')) || '').replace(/\.js$/, ''));
  if (!existsSync(dir)) return;
  const onDisk = readdirSync(dir).filter(n => n.endsWith('.py'));
  const inData = L.files.map(x => x.name);
  for (const n of onDisk) {
    const x = L.files.find(y => y.name === n);
    if (!x) errors.push(`${at}: code/${n} is not in the app yet. Run npm run build-code.`);
    else if (x.source !== readFileSync(join(dir, n), 'utf8').replace(/\r\n/g, '\n')) errors.push(`${at}: code/${n} changed since the last build. Run npm run build-code.`);
  }
  for (const n of inData) if (!onDisk.includes(n)) errors.push(`${at}: ${n} is in the app but not in the code folder. Run npm run build-code.`);
  // Every `[compendium: ...]` tag and worked exam question must name a section the compendium has.
  const C = f.compendium && ctx.COMPENDIA[f.compendium];
  if (C) for (const [id, ls] of Object.entries(L.links || {})) if (!C.sections[id]) errors.push(`${at}: ${ls[0].file} line ${ls[0].line} links to unknown compendium section "${id}"`);
}

// A solver: loaded, and every Python file its topics link to is in the code library.
function checkSolver(at, f) {
  const S = ctx.SOLVERS[f.solver];
  if (!S) { errors.push(`${at}: solver "${f.solver}" is not set by any of its scripts`); return; }
  if (typeof S.html !== 'string' || typeof S.init !== 'function') errors.push(`${at}: solver "${f.solver}" needs html and init`);
  const L = f.library && ctx.CODELIBS[f.library];
  if (L) for (const [mod, files] of Object.entries(S.code || {})) {
    if (!S.html.includes(`id="${mod}"`)) errors.push(`${at}: solver topic ${mod} (in its code list) is not in the page`);
    for (const n of files) if (!L.files.some(x => x.name === n)) errors.push(`${at}: solver topic ${mod} links to ${n}, which is not in the code library`);
  }
  // Compendium links: known sections, topics that exist, calculator titles that exist.
  const C = f.compendium && ctx.COMPENDIA[f.compendium];
  const sec = (where, id) => { if (C && !C.sections[id]) errors.push(`${where}: unknown compendium section "${id}"`); };
  for (const [mod, ids] of Object.entries(S.cmp?.modules || {})) {
    if (!S.html.includes(`id="${mod}"`)) errors.push(`${at}: solver topic ${mod} (in cmp.modules) is not in the page`);
    ids.forEach(id => sec(`${at}: ${mod}`, id));
  }
  const titles = [...S.html.matchAll(/class="card-title"[^>]*>([\s\S]*?)<\/h2>/g)].map(m => m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim());
  for (const [start, ids] of S.cmp?.cards || []) {
    if (!titles.some(t => t.startsWith(start))) errors.push(`${at}: no solver calculator's title starts with "${start}" (cmp.cards)`);
    ids.forEach(id => sec(`${at}: "${start}"`, id));
  }
  if (f.formulas) checkFormulas(at, f, S, L, sec);
  checkLayouts(at, f, S);
  if (f.lookup) checkLookup(at, f, S);
  checkGroups(at, f, S);
  if (S.arrays) checkArrays(at, S);
  checkSolverLinks(at, f, S);
  // The course's own tests of its calculators, if it has any: a list of what went wrong.
  if (S.tests) try { errors.push(...S.tests().map(e => `${at}: ${e}`)); } catch (e) { errors.push(`${at}: solver tests: ${e.stack}`); }
}

// The Data arrays calculator: its card is there, its formulas can be read, and its examples give what they expect.
function checkArrays(at, S) {
  const A = vm.runInContext('DataArrays', ctx), { card, relations, examples } = S.arrays, w = `${at}: data arrays`;
  if (!S.html.includes(`data-card="${card}"`) || !S.html.includes('data-arrays')) errors.push(`${w}: no card "${card}" with an element with data-arrays in the solver`);
  for (const [title, eq, y, x, set = {}] of relations) {
    try {
      const [l, r] = A.equation(eq), names = A.names(r);
      if (l?.n !== y || !names.has(x)) errors.push(`${w}: "${title}": ${eq} should have ${y} alone on the left and ${x} on the right`);
      for (const n of Object.keys(set)) if (!names.has(n)) errors.push(`${w}: "${title}" sets ${n}, which is not in ${eq}`);
    } catch (e) { errors.push(`${w}: "${title}": ${e.message}`); }
  }
  for (const e of examples) {
    try {
      const D = Object.fromEntries(A.read(e.text).cols.map(c => [c.name, c.vals])), got = {};
      if (e.mode === 'fit' && e.rel !== 'own') A.fit(e.rel, D[e.x], D[e.y]).ps.forEach(p => { got[p.name] = p.val; });
      else if (e.mode === 'fit') { const [l, r] = A.equation(e.eq); A.fitFormula(r, [...A.names(r)].filter(n => !D[n]), D, {}, D[l.n]).ps.forEach(p => { got[p.name] = p.val; }); }
      else if (e.mode === 'rows') got.mean = A.stats(A.rows(A.equation(e.req), D, {}).vals).mean;
      else got.area = A.area(D[e.x], D[e.y]).area;
      for (const [k, v] of Object.entries(e.expect)) if (!(Math.abs(got[k] - v) <= 1e-3 * Math.abs(v))) errors.push(`${w}: "${e.title}" gives ${k} = ${got[k]}, expected ${v}`);
    } catch (x) { errors.push(`${w}: "${e.title}": ${x.message}`); }
  }
  // What can be pasted: the same two arrays in every form, and a text that must be named, not left out
  const same = ['k = np.array([1.2, 1.5])\nT = np.array([2.56, 2.29])', 'k=[1.2,1.5] T=[2.56,2.29]', 'k\tT\n1,2\t2,56\n1,5\t2,29', 'k;T\n1,2;2,56\n1,5;2,29', 'k,T\n1.2,2.56\n1.5,2.29', 'k T\n1.2 2.56\n1.5 2.29', 'k\t1.2\t1.5\nT\t2.56\t2.29', 'k = 1.2, 1.5\nT = 2.56, 2.29'];
  for (const t of same) if (A.read(t).cols.map(c => `${c.name}:${c.vals}`).join(' ') !== 'k:1.2,1.5 T:2.56,2.29') errors.push(`${w}: does not read ${JSON.stringify(t)}`);
  if (A.read('1,2\n1,5\n2').cols[0]?.vals.join() !== '1.2,1.5,2') errors.push(`${w}: does not read a column with decimal commas`);
  if (A.read('1.2, abc, 3').cols[0]?.bad.join() !== 'abc') errors.push(`${w}: does not report a value that is no number`);
}

// The compendium's "Solver:" links (compendium-src/chapters next to the solver's data): every formula box in a theory
// chapter (files 10-39) has data-solver, naming formula cards, hand-written calculators (data-card) or topics, or "none".
function checkSolverLinks(at, f, S) {
  const src = (f.scripts || []).find(s => s.endsWith('/solver.js'));
  const dir = src && join(root, dirname(src), 'compendium-src', 'chapters');
  if (!dir || !existsSync(dir)) return;
  const FD = f.formulas && vm.runInContext('typeof FORMULAS != "undefined" ? FORMULAS : {}', ctx)[f.formulas];
  const ok = new Set([...(FD?.cards || []).map(c => c.id), ...[...S.html.matchAll(/data-card="([^"]+)"/g)].map(m => m[1]),
    ...[...S.html.matchAll(/<section class="module[^"]*" id="([\w-]+)"/g)].map(m => m[1])]);
  for (const file of readdirSync(dir).filter(x => /^[123]\d.*\.html$/.test(x))) {
    for (const m of readFileSync(join(dir, file), 'utf8').matchAll(/<div class="formula"(?: data-solver="([^"]*)")?>/g)) {
      if (m[1] === undefined) { errors.push(`${at}: ${file}: a formula box has no data-solver (the Solver calculator for it, or "none")`); continue; }
      if (m[1] === 'none') continue;
      for (const id of m[1].split(/\s+/).filter(Boolean)) if (!ok.has(id)) errors.push(`${at}: ${file}: data-solver names "${id}", which is no calculator or topic in the solver`);
    }
  }
}

// Subcategories (S.groups, from solver-groups.js): known topics and cards, and every card of a topic in a group.
function checkGroups(at, f, S) {
  if (!S.groups) return;
  const FD = f.formulas && vm.runInContext('typeof FORMULAS != "undefined" ? FORMULAS : {}', ctx)[f.formulas];
  const fcards = FD?.cards || [];
  const mods = [...S.html.matchAll(/<section class="module[^"]*" id="([\w-]+)"/g)];
  const keysOf = {};
  mods.forEach((m, i) => {
    const part = S.html.slice(m.index, i + 1 < mods.length ? mods[i + 1].index : S.html.length);
    keysOf[m[1]] = [...part.matchAll(/data-card="([^"]+)"/g)].map(x => x[1]);
  });
  const all = Object.values(keysOf).flat();
  for (const k of new Set(all)) {
    if (all.indexOf(k) !== all.lastIndexOf(k)) errors.push(`${at}: data-card="${k}" is used by more than one solver card`);
    if (fcards.some(c => c.id === k)) errors.push(`${at}: data-card="${k}" is also the id of a formula card; give one of them another name`);
  }
  const where = 'solver-groups.js';
  for (const [mod, groups] of Object.entries(S.groups)) {
    if (!keysOf[mod]) { errors.push(`${where}: topic ${mod} is not in the solver`); continue; }
    if (!Array.isArray(groups)) { errors.push(`${where}: ${mod} must be a list of groups`); continue; }
    const known = new Set([...keysOf[mod], ...fcards.filter(c => c.mod === mod).map(c => c.id)]);
    const ids = new Set(), placed = new Set();
    for (const g of groups) {
      const w = `${where}: ${mod} › ${g.id || '?'}`;
      if (!g.id || !/^[\w-]+$/.test(g.id) || ids.has(g.id) || ['all', 'more', 'sheet'].includes(g.id)) errors.push(`${w}: needs an id of its own (letters, digits, - and _; not all, more or sheet)`);
      ids.add(g.id);
      if (!g.title) errors.push(`${w}: needs a title`);
      if (!Array.isArray(g.items) || !g.items.length) { errors.push(`${w}: needs a list of items`); continue; }
      for (const k of g.items) {
        if (placed.has(k)) errors.push(`${w}: "${k}" is in more than one group`);
        placed.add(k);
        if (!known.has(k)) {
          const fc = fcards.find(c => c.id === k), other = Object.keys(keysOf).find(m => keysOf[m].includes(k));
          errors.push(`${w}: unknown item "${k}"${fc ? ` (formula card ${k} is in topic ${fc.mod})` : other ? ` (that card is in topic ${other})` : ' (not a data-card key in this topic or a formula card id)'}`);
        }
      }
    }
    for (const k of known) if (!placed.has(k)) errors.push(`${where}: ${mod}: "${k}" is in no group (it is shown under "More calculators"); add it to a group's items`);
  }
}

// The formula lookup's data: known quantities and variables, every hand-written calculator in it or skipped, and every
// calculator comes up when you pick exactly what one of its formulas uses.
function checkLookup(at, f, S) {
  const LK = vm.runInContext('typeof LOOKUPS != "undefined" ? LOOKUPS : {}', ctx)[f.lookup];
  if (!LK) { errors.push(`${at}: lookup "${f.lookup}" is not set by any of its scripts`); return; }
  const FD = f.formulas && vm.runInContext('FORMULAS', ctx)[f.formulas], FL = vm.runInContext('FormulaLookup', ctx);
  const w = `lookup ${f.lookup}`;
  const hand = new Set([...S.html.matchAll(/data-card="([^"]+)"/g)].map(m => m[1]));
  for (const k of hand) if (!LK.cards[k] === !LK.skip.includes(k)) errors.push(`${w}: calculator "${k}" should be in either cards or skip`);
  for (const k of [...Object.keys(LK.cards), ...LK.skip]) if (!hand.has(k)) errors.push(`${w}: "${k}" is no data-card key in the solver`);
  let ix;
  try { ix = FL.build({ LK, cards: FD?.cards || [], scope: FD?.scope || (() => ({})), groups: S.groups, titleOf: k => k }); } catch (e) { errors.push(`${w}: ${e.message}`); return; }
  const ids = LK.groups.flatMap(g => g.items.map(i => i[0])), ok = k => k === null || k in ix.kinds || k in LK.pairs;
  if (new Set(ids).size !== ids.length) errors.push(`${w}: a quantity id is used twice`);
  const named = [...LK.rules.map(r => r[2]), ...Object.values(LK.kinds), ...Object.keys(LK.near).flatMap(p => p.split(' ')), ...Object.values(LK.pairs).flat(), ...LK.bridge];
  for (const k of new Set(named)) if (!ok(k)) errors.push(`${w}: unknown quantity "${k}"`);
  const vars = new Set(ix.items.flatMap(it => it.C.vars.map(v => `${it.id}.${v.name}`)));
  for (const k of [...Object.keys(LK.kinds), ...LK.zero.flatMap(z => z[1])]) if (!vars.has(k)) errors.push(`${w}: "${k}" is no variable of a calculator`);
  for (const k of Object.keys(LK.rank)) if (!ix.items.some(it => it.id === k)) errors.push(`${w}: rank names "${k}", which is no calculator`);
  for (const it of ix.items) {
    for (const n of [...(it.card.in || []), ...Object.keys(it.card.def || {})]) if (!it.C.vars.some(v => v.name === n)) errors.push(`${w}: ${it.id} has no variable "${n}"`);
    // What a route needs that has no starting value; it can be picked when each of those is a known quantity.
    const need = r => r.need.filter(n => !(n in (it.card.def || {}))), can = r => need(r).every(n => ix.kinds[it.kind[n]]);
    const v = it.C.vars.find(x => ix.kinds[it.kind[x.name]] && FL.routes(it, x.name).some(can));
    if (!v) { if (it.hand) errors.push(`${w}: ${it.id} can never be found`); continue; }
    const r = FL.routes(it, v.name).find(can);
    const res = FL.search(ix, need(r).map(n => it.kind[n]), [it.kind[v.name]], it.mod);
    if (!res.some(x => x.it === it || x.same.some(s => s.it === it))) errors.push(`${w}: ${it.id} is not found from ${need(r).join(', ')} to ${v.name}`);
  }
}

// A menu of choices for a number (a formula card's pick, or SOLVERS[...].picks): each item a number of its own and a text.
function checkPick(w, list) {
  if (!Array.isArray(list?.items) || !list.items.length) { errors.push(`${w}: no such list, or it has no items`); return; }
  for (const [x, text] of list.items) if (!Number.isFinite(x) || !text) errors.push(`${w}: every item needs a number and a text`);
  if (new Set(list.items.map(([x]) => x)).size !== list.items.length) errors.push(`${w}: two items have the same number`);
}

// Python guide: built from the current .py files, ids of their own, links that lead somewhere, and a search that finds
// each entry by its title.
function checkPyGuide(at, f, course) {
  const G = vm.runInContext('PYGUIDES', ctx)[f.guide];
  if (!G) { errors.push(`${at}: code guide "${f.guide}" is not set by any of its scripts`); return; }
  const fsharp = G.language === 'fsharp', folder = fsharp ? 'fsharp' : 'pyguide';
  const dir = join(root, f.scripts.find(s => s.endsWith(`/${folder}.js`)).replace(/\.js$/, ''));
  const onDisk = readdirSync(dir).filter(n => n.endsWith(fsharp ? '.fsx' : '.py'));
  for (const n of new Set([...onDisk, ...Object.keys(G.files)])) {
    const sha = onDisk.includes(n) && createHash('sha256').update(readFileSync(join(dir, n), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
    if (sha !== G.files[n]) errors.push(`${at}: ${folder}/${n} changed since the last build. Run npm run ${fsharp ? `build-fsguide -- ${course.id}` : 'build-pyguide'}.`);
  }
  const all = G.groups.flatMap(g => g.items), ids = all.map(e => e.id);
  const C = ctx.COMPENDIA[f.compendium], L = ctx.CODELIBS[f.library];
  const find = vm.runInContext('PyGuideSearch', ctx).index(all);
  for (const e of all) {
    const w = `code guide entry ${e.id || e.title}`;
    if (!/^[\w-]+$/.test(e.id || '') || ids.indexOf(e.id) !== ids.lastIndexOf(e.id)) errors.push(`${w}: needs an id of its own`);
    if (!e.for) errors.push(`${w}: needs "for"`);
    for (const s of (e.see || '').split(' ').filter(Boolean)) {
      const [kind, a, b] = s.split(':');
      const ok = kind === 'cmp' ? C?.sections[a] : kind === 'code' ? L?.files.some(x => x.name === a && (!b || x.source.includes(`\ndef ${b}(`))) : ids.includes(s);
      if (!ok) errors.push(`${w}: links to "${s}", which isn't there`);
    }
    for (const s of e.link) {
      const [tab, id] = s.split(' ')[0].split('/'), to = course.features.find(x => (x.id || x.type) === tab);
      if (!to || (to.type === 'solver' && id && !ctx.SOLVERS[to.solver]?.html.includes(`data-card="${id}"`))) errors.push(`${w}: links to "${s}", which isn't there`);
    }
    if (!find(e.title).slice(0, 3).includes(e)) errors.push(`${w}: searching for its title doesn't find it`);
  }
}

// Question guide: every type has a group and theory, its links and patterns work, and the example questions find their type.
function checkGuide(at, f, c) {
  const G = vm.runInContext('typeof GUIDES != "undefined" ? GUIDES : {}', ctx)[f.guide];
  if (!G) { errors.push(`${at}: question guide "${f.guide}" is not set by any of its scripts`); return; }
  const S = ctx.SOLVERS[f.solver], cards = vm.runInContext('FORMULAS', ctx)[f.formulas]?.cards || [];
  const C = ctx.COMPENDIA[f.compendium], panes = ctx.DIAGRAMS[f.diagrams]?.panes || [];
  const calc = id => cards.some(c => c.id === id) || S?.html.includes(`data-card="${id}"`);
  const pattern = (w, s) => { try { new RegExp(s, 'iu'); } catch (e) { errors.push(`${w}: ${e.message}`); } };
  for (const k of ['phrases', 'units', 'asks']) for (const [s] of G[k]) pattern(`question guide ${k}`, s);
  const ids = new Set();
  for (const t of G.types) {
    const w = `question type ${t.id}`;
    if (!t.id || ids.has(t.id)) errors.push(`${w}: needs an id of its own`);
    ids.add(t.id);
    if (!G.groups.some(g => g.id === t.g)) errors.push(`${w}: there is no group "${t.g}"`);
    for (const k of ['t', 'see', 'idea']) if (!t[k]) errors.push(`${w}: needs "${k}"`);
    if (!t.steps?.length) errors.push(`${w}: needs steps`);
    for (const s of t.steps || []) {
      if (!s.get || !s.how) errors.push(`${w}: every step needs "get" and "how"`);
      for (const id of s.s?.split(' ') || []) if (!calc(id)) errors.push(`${w}: there is no calculator "${id}" in the solver`);
    }
    for (const c of t.cue) if (!/^-?[\d.]+:/.test(c)) errors.push(`${w}: a cue must be 'weight:pattern', not "${c}"`); else pattern(w, c.slice(c.indexOf(':') + 1));
    for (const id of [...(t.cmp || []), ...(t.ex || []).map(x => 'ex-' + x)]) if (!C?.sections[id]) errors.push(`${w}: unknown compendium section "${id}"`);
    for (const id of t.dia || []) if (!panes.some(p => p[0] === id)) errors.push(`${w}: there is no sketchpad "${id}"`);
  }
  const Q = vm.runInContext('QuestionGuide', ctx);
  for (const [text, id] of JSON.parse(readFileSync(join(root, c.path, 'guide-cases.json'), 'utf8')).cases) {
    const first = Q.rank(G, text).slice(0, 3).map(x => x.type.id);
    if (!first.includes(id)) errors.push(`question guide: "${text}" should find ${id}, but finds ${first.join(', ') || 'nothing'}`);
  }
}

// Groups of boxes (S.layout, or a formula card's own layout): known cards, every value exactly once, rows as long as
// the columns, and check columns that work out for the card's example.
function checkLayouts(at, f, S) {
  const FD = f.formulas && vm.runInContext('typeof FORMULAS != "undefined" ? FORMULAS : {}', ctx)[f.formulas];
  const FC = vm.runInContext('FormulaCards', ctx), cards = FD?.cards || [];
  const all = [...Object.entries(S.layout || {}), ...cards.filter(c => c.layout).map(c => [c.id, c.layout])];
  for (const [id, l] of all) {
    const w = `solver layout ${id}`, card = cards.find(c => c.id === id);
    const at0 = S.html.indexOf(`data-card="${id}"`), next = S.html.indexOf('data-card="', at0 + 12);
    if (!card && at0 < 0) { errors.push(`${w}: there is no such card`); continue; }
    const part = card ? '' : S.html.slice(at0, next < 0 ? undefined : next);
    if (!Array.isArray(l.groups)) { errors.push(`${w}: needs a list of groups`); continue; }
    const seen = new Set();
    for (const g of l.groups) {
      if (!g.title || !g.rows === !g.items) errors.push(`${w}: a group needs a title, and either items or cols and rows`);
      for (const r of g.rows || []) if (r.length !== (g.cols?.length || 0) + 1) errors.push(`${w}: row "${r[0]}" needs ${g.cols?.length} values (use '-' for an empty cell)`);
      for (const n of g.rows ? g.rows.flatMap(r => r.slice(1)) : g.items || []) {
        if (n === '-' || n.startsWith('=')) continue;
        if (seen.has(n)) errors.push(`${w}: "${n}" is in it twice`);
        seen.add(n);
        if (card ? !(n in card.v) : !part.includes(`id="${n}"`)) errors.push(`${w}: there is no value "${n}" in the card`);
      }
    }
    if (!card) continue;
    for (const n of Object.keys(card.v)) if (!seen.has(n)) errors.push(`${w}: "${n}" is in no group`);
    for (const i of Object.keys(l.short || {})) if (!card.eq[i]) errors.push(`${w}: short names equation ${i}, but there are ${card.eq.length} (from 0)`);
    const checks = l.groups.filter(g => g.check);
    if (!checks.length || !card.ex) continue;
    const { vals } = FC.solve(FC.compile(card, FD.scope), { ...(card.def || {}), ...card.ex });
    for (const g of checks) if (!g.rows.some(r => {
      const own = r.slice(1).map(n => vals[n]);
      const x = r.slice(1).every((n, i) => n === '-' || n.startsWith('=') || own[i] !== undefined) && g.check.f(own, vals, FD.scope().g);
      return typeof x === 'string' ? x : Number.isFinite(x);
    })) errors.push(`${w}: the check column "${g.check.title}" shows nothing for the example`);
  }
}

// Formula cards: names that aren't constants, every variable in an equation, the equations compile, the links
// point at real sections and functions, and the example gives no contradiction.
function checkFormulas(at, f, S, L, sec) {
  const FD = vm.runInContext('FORMULAS', ctx)[f.formulas];
  if (!FD || !Array.isArray(FD.cards) || typeof FD.scope !== 'function') { errors.push(`${at}: formulas "${f.formulas}" is not set by any of its scripts (needs {cards, scope})`); return; }
  const FC = vm.runInContext('FormulaCards', ctx);
  const constants = new Set(Object.keys(FD.scope()));
  for (const [id, p] of Object.entries(S.picks || {})) {
    for (const x of [id, p.when?.[0]]) if (x && !S.html.includes(`id="${x}"`)) errors.push(`${at}: solver picks: there is no input "${x}" in the page`);
    checkPick(`${at}: solver picks: ${id}`, typeof p.list === 'string' ? FD.picks?.[p.list] : p.list);
  }
  const ids = new Set();
  for (const card of FD.cards) {
    const w = `formula card ${card.id}`;
    if (!card.id || ids.has(card.id)) errors.push(`${w}: needs an id of its own`);
    ids.add(card.id);
    if (!S.html.includes(`id="${card.mod}"`)) errors.push(`${w}: topic ${card.mod} is not in the solver`);
    for (const [n, spec] of Object.entries(card.v || {})) {
      if (constants.has(n)) errors.push(`${w}: variable "${n}" is also a constant; give it another name`);
      if (String(spec).split('|').length !== 3) errors.push(`${w}: variable "${n}" should be 'symbol|label|unit'`);
    }
    for (const k of ['def', 'ex', 'lim']) for (const n of Object.keys(card[k] || {})) if (!(n in card.v)) errors.push(`${w}: ${k} names "${n}", which is not a variable`);
    for (const [n, list] of Object.entries(card.pick || {})) {
      if (!(n in card.v)) errors.push(`${w}: pick names "${n}", which is not a variable`);
      checkPick(`${w}: the menu of ${n}`, list);
      if (list && !list.other) for (const k of ['def', 'ex']) if (n in (card[k] || {}) && !FC.pickName(list, card[k][n])) errors.push(`${w}: ${k} sets ${n} to ${card[k][n]}, which is not in its menu`);
    }
    let C;
    try { C = FC.compile(card, FD.scope); } catch (e) { errors.push(`${w}: ${e.message}`); continue; }
    const used = new Set(C.eqs.flatMap(e => e.used));
    for (const v of C.vars) if (!used.has(v.name)) errors.push(`${w}: variable "${v.name}" is in no equation`);
    for (const e of C.eqs) if (!e.used.length) errors.push(`${w}: "${e.text}" has no variable`);
    (card.cmp || []).forEach(id => sec(w, id));
    for (const ref of card.py || []) {
      const [file, fn] = ref.split(':');
      if (L && !L.files.some(x => x.name === file && x.source.includes(`def ${fn}(`))) errors.push(`${w}: no function ${fn} in ${file}`);
    }
    if (card.ex) {
      const r = FC.solve(C, { ...(card.def || {}), ...card.ex });
      if (r.bad.length) errors.push(`${w}: the example contradicts ${r.bad.map(e => e.text).join('; ')}`);
      if (!Object.keys(r.vals).some(n => !(n in card.ex) && !(n in (card.def || {})))) errors.push(`${w}: the example calculates nothing`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
if (waiting.length) console.log(`Not set up yet: ${waiting.join(', ')} (npm run new-course -- <id>)`);
console.log(`OK: ${COURSES.length - waiting.length} course(s), ${decks} flashcard deck(s), ${cards} cards.`);
