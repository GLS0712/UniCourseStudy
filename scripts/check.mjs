// Checks courses/courses.js and every flashcard deck for mistakes: run `npm run check`.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({ DECKS: {}, FEATURES: {}, COMPENDIA: {} });
const run = file => vm.runInContext(readFileSync(join(root, file), 'utf8'), ctx, { filename: file });

const errors = [];
const known = ['flashcards', 'compendium'];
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
  const DECK = f.deck && ctx.DECKS[f.deck];
  for (const [id, s] of Object.entries(C.cards)) {
    if (!C.sections[s] || !(C.sections[s][2] > 0)) errors.push(`${f.compendium}: card ${id} links to unknown section "${s}"`);
    if (DECK) { const [, t, n] = id.match(/^(.*?)(\d+)$/) || []; if (!DECK[t] || !DECK[t][1][n - 1]) errors.push(`${f.compendium}: card ${id} is not in deck ${f.deck}`); }
  }
  if (DECK) for (const t in DECK) DECK[t][1].forEach((_, i) => { if (!C.cards[t + (i + 1)]) errors.push(`${f.compendium}: card ${t}${i + 1} has no compendium section`); });
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(`OK: ${COURSES.length} course(s), ${decks} flashcard deck(s), ${cards} cards.`);
