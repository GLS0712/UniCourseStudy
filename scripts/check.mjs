// Checks courses/courses.js and every flashcard deck for mistakes: run `npm run check`.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({ DECKS: {}, FEATURES: {} });
const run = file => vm.runInContext(readFileSync(join(root, file), 'utf8'), ctx, { filename: file });

const errors = [];
const known = ['flashcards'];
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
  }
}

function checkDeck(at, f) {
  const DECK = ctx.DECKS[f.deck];
  if (!DECK) { errors.push(`${at}: deck "${f.deck}" is not set by any of its scripts`); return; }
  decks++;
  const source = /^(L\d+|E\d\d Q\d+)(, (L\d+|E\d\d Q\d+))*$/;
  for (const [topic, entry] of Object.entries(DECK)) {
    if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !Array.isArray(entry[1])) {
      errors.push(`${f.deck}/${topic}: must be ["Topic name", [cards...]]`);
      continue;
    }
    entry[1].forEach((card, i) => {
      const id = `${f.deck}/${topic}${i + 1}`;
      cards++;
      const [src, q, opts, why, extra = {}] = card;
      if (typeof src !== 'string' || !source.test(src)) errors.push(`${id}: source "${src}" should look like "L4" or "E24 Q3"`);
      if (typeof q !== 'string' || !q.trim()) errors.push(`${id}: missing question`);
      if (!Array.isArray(opts) || opts.length !== 4) errors.push(`${id}: needs exactly 4 options (the correct one first)`);
      else if (new Set(opts).size !== 4) errors.push(`${id}: has duplicate options`);
      if (typeof why !== 'string' || !why.trim()) errors.push(`${id}: missing explanation`);
      for (const k of Object.keys(extra)) if (!['c', 'i'].includes(k)) errors.push(`${id}: unknown field "${k}" (use c for code, i for image)`);
      if (extra.i && !existsSync(join(root, (f.images || '') + extra.i + '.png'))) errors.push(`${id}: image ${(f.images || '')}${extra.i}.png not found`);
    });
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(`OK: ${COURSES.length} course(s), ${decks} flashcard deck(s), ${cards} cards.`);
