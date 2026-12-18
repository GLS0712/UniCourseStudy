// Checks cards.js for mistakes before you commit: run `npm run check`.
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {};
vm.runInNewContext(readFileSync(join(root, 'cards.js'), 'utf8') + '\nthis.DECK = DECK;', ctx);
const DECK = ctx.DECK;

const errors = [];
const source = /^(L\d+|E\d\d Q\d+)(, (L\d+|E\d\d Q\d+))*$/;
let total = 0;

for (const [topic, entry] of Object.entries(DECK)) {
  if (!Array.isArray(entry) || typeof entry[0] !== 'string' || !Array.isArray(entry[1])) {
    errors.push(`${topic}: must be ["Topic name", [cards...]]`);
    continue;
  }
  entry[1].forEach((card, i) => {
    const id = `${topic}${i + 1}`;
    total++;
    const [src, q, opts, why, extra = {}] = card;
    if (typeof src !== 'string' || !source.test(src)) errors.push(`${id}: source "${src}" should look like "L4" or "E24 Q3"`);
    if (typeof q !== 'string' || !q.trim()) errors.push(`${id}: missing question`);
    if (!Array.isArray(opts) || opts.length !== 4) errors.push(`${id}: needs exactly 4 options (the correct one first)`);
    else if (new Set(opts).size !== 4) errors.push(`${id}: has duplicate options`);
    if (typeof why !== 'string' || !why.trim()) errors.push(`${id}: missing explanation`);
    for (const k of Object.keys(extra)) if (!['c', 'i'].includes(k)) errors.push(`${id}: unknown field "${k}" (use c for code, i for image)`);
    if (extra.i && !existsSync(join(root, 'img', extra.i + '.png'))) errors.push(`${id}: image img/${extra.i}.png not found`);
  });
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s) found.`);
  process.exit(1);
}
console.log(`OK: ${total} cards in ${Object.keys(DECK).length} topics.`);
