// Checks courses/courses.js and every flashcard deck for mistakes: run `npm run check`.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// document: a stand-in, for data files that read a setting from the page when a value is asked for.
const ctx = vm.createContext({ DECKS: {}, FEATURES: {}, COMPENDIA: {}, CODELIBS: {}, SOLVERS: {}, SHEETS: {}, DIAGRAMS: {}, document: { getElementById: () => null } });
const run = file => vm.runInContext(readFileSync(join(root, file), 'utf8'), ctx, { filename: file });
run('features/solver/formulas.js');   // FORMULAS and FormulaCards, for checking formula cards
run('features/sheet/sheet.js');       // the spreadsheet formula engine, for checking workbooks
run('features/diagrams/mechanics-engine.js'); // MECH, for solving the Mechanics builder's examples
run('features/compendium/search.js'); // CMP_SEARCH, for checking the compendium search

const errors = [];
const known = ['flashcards', 'compendium', 'code', 'solver', 'sheet', 'diagrams'];
run('courses/courses.js');
const COURSES = vm.runInContext('COURSES', ctx);
const seen = new Set();
let cards = 0, decks = 0;

for (const c of COURSES) {
  const at = `course ${c.id ?? '?'}`;
  if (!c.id || !c.name || !c.code) errors.push(`${at}: needs id, code and name`);
  if (seen.has(c.id)) errors.push(`${at}: id is used twice`);
  seen.add(c.id);
  if (!Array.isArray(c.features)) { errors.push(`${at}: needs a features list`); continue; }
  for (const f of c.features) {
    if (!known.includes(f.type)) errors.push(`${at}: unknown study tool "${f.type}"`);
    for (const s of f.scripts || []) {
      if (!existsSync(join(root, s))) errors.push(`${at}: file ${s} not found`);
      else try { run(s); } catch (e) { errors.push(`${s}: ${e.message}`); }
    }
    if (f.type === 'flashcards') checkDeck(at, f);
    if (f.compendium) checkCompendium(at, f);
    if (f.type === 'code' || (f.type === 'solver' && f.library)) checkCode(at, f);
    if (f.type === 'solver') checkSolver(at, f);
    if (f.type === 'sheet') checkSheet(at, f);
    if (f.type === 'diagrams') checkDiagrams(at, f);
  }
}

function checkDeck(at, f) {
  const DECK = ctx.DECKS[f.deck];
  if (!DECK) { errors.push(`${at}: deck "${f.deck}" is not set by any of its scripts`); return; }
  decks++;
  const one = String.raw`(L\d+|E\d\d((0[1-9]|1[0-2])T?)? Q\d+)`;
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
      if (typeof src !== 'string' || !source.test(src)) errors.push(`${id}: source "${src}" should look like "L4", "E24 Q3" or "E2412 Q3"`);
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
  if (!existsSync(join(root, C.file))) errors.push(`${at}: ${C.file} not found`);
  // The copy of the PDF the app's own viewer reads (compendium-pdf.js next to it) is the same PDF.
  else {
    const copy = join(root, C.file.replace(/\.pdf$/i, '-pdf.js'));
    const sha = existsSync(copy) && (readFileSync(copy, 'utf8').match(/sha256 of the PDF: (\w+)/) || [])[1];
    if (sha !== createHash('sha256').update(readFileSync(join(root, C.file))).digest('hex')) errors.push(`${at}: ${C.file.replace(/\.pdf$/i, '-pdf.js')} is missing or not the current PDF; run "npm run pdf-data" in compendium-src`);
  }
  const DECK = f.deck && ctx.DECKS[f.deck];
  for (const [id, s] of Object.entries(C.cards)) {
    if (!C.sections[s] || !(C.sections[s][2] > 0)) errors.push(`${f.compendium}: card ${id} links to unknown section "${s}"`);
    if (DECK) { const [, t, n] = id.match(/^(.*?)(\d+)$/) || []; if (!DECK[t] || !DECK[t][1][n - 1]) errors.push(`${f.compendium}: card ${id} is not in deck ${f.deck}`); }
  }
  if (DECK) for (const t in DECK) DECK[t][1].forEach((_, i) => { if (!C.cards[t + (i + 1)]) errors.push(`${f.compendium}: card ${t}${i + 1} has no compendium section`); });
  // The search data (compendium-search.js): every section has its text, and searching a section's title finds it.
  if (f.type === 'compendium' && C.search) {
    for (const id in C.sections) if (!C.search.docs[id]) errors.push(`${f.compendium}: section "${id}" has no search data; run "npm run search" in compendium-src`);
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
  // The Mechanics builder's examples still give their answers.
  const MECH = D.mechanics && vm.runInContext('MECH', ctx);
  for (const p of D.mechanics || []) {
    const r = MECH.solve(p.scene), A = r.answer;
    const text = String(A?.html).replace(/<\/span><span>/g, '/').replace(/<[^>]+>/g, '');
    if (r.errors.length || r.warns.length || !A) errors.push(`${f.diagrams}: mechanics example "${p.name}": ${[...r.errors, ...r.warns].join(' ') || 'no answer'}`);
    else if (typeof p.expect === 'number' ? !(Math.abs(A.x - p.expect) < 1e-3 * Math.abs(p.expect)) : text !== p.expect) errors.push(`${f.diagrams}: mechanics example "${p.name}" gives ${typeof p.expect === 'number' ? A.x : text}, not ${p.expect}`);
  }
  const src = D.setup.toString();
  for (const [, names] of D.html.matchAll(/data-(?:act|change)="([^"]*)"/g))
    for (const n of names.split(/\s+/)) if (!src.includes(`function ${n}(`) || !new RegExp(`actions: \\{[^}]*\\b${n}\\b`).test(src)) errors.push(`${f.diagrams}: a button runs ${n}, which is not one of its actions`);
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
  checkGroups(at, f, S);
  checkSolverLinks(at, f, S);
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

// Formula cards: names that aren't constants, every variable in an equation, the equations compile, the links
// point at real sections and functions, and the example gives no contradiction.
function checkFormulas(at, f, S, L, sec) {
  const FD = vm.runInContext('FORMULAS', ctx)[f.formulas];
  if (!FD || !Array.isArray(FD.cards) || typeof FD.scope !== 'function') { errors.push(`${at}: formulas "${f.formulas}" is not set by any of its scripts (needs {cards, scope})`); return; }
  const FC = vm.runInContext('FormulaCards', ctx);
  const constants = new Set(Object.keys(FD.scope()));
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
console.log(`OK: ${COURSES.length} course(s), ${decks} flashcard deck(s), ${cards} cards.`);
