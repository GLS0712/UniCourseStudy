// Writes the app's compendium data: section numbers, titles and pages, and each card's section.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const [, , outFile] = process.argv;
const root = fileURLToPath(new URL('.', import.meta.url));
const sections = JSON.parse(readFileSync(root + 'out/sections.json', 'utf8'));
const cards = {};
for (const f of readdirSync(root + 'refs').sort()) Object.assign(cards, JSON.parse(readFileSync(root + 'refs/' + f, 'utf8')));
const bad = Object.entries(cards).filter(([, s]) => !sections[s] || !sections[s].p);
if (bad.length) { console.error('Unknown or unplaced sections:', bad); process.exit(1); }
const sec = Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, [v.n, v.t, v.p]]));
const js = `// Generated from the compendium build: do not edit by hand.
// sections: id -> [number, title, page]. Section numbers are empty for sub-sections.
// cards: flashcard id -> the section that explains it. Exam cards also link to their solved question (ex-<exam>-q<n>).
COMPENDIA['10060'] = {
  file: 'courses/10060-physics/compendium.pdf',
  title: 'Physics compendium',
  sections: ${JSON.stringify(sec)},
  cards: ${JSON.stringify(cards)},
};
`;
writeFileSync(outFile, js);
console.log(`Wrote ${Object.keys(sec).length} sections and ${Object.keys(cards).length} card links`);
