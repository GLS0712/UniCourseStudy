// Writes the app's data files for a course's compendium (used by build.mjs).
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { ROOT } from '../courses.mjs';

// compendium.js: section numbers, titles and pages, and the section that explains each card (refs/*.json).
export function writeAppData(course, src, out, title) {
  const sections = JSON.parse(readFileSync(join(out, 'sections.json'), 'utf8'));
  const cards = {}, refs = join(src, 'refs');
  if (existsSync(refs)) for (const f of readdirSync(refs).filter(f => f.endsWith('.json')).sort()) Object.assign(cards, JSON.parse(readFileSync(join(refs, f), 'utf8')));
  const bad = Object.entries(cards).filter(([, s]) => !sections[s] || !sections[s].p);
  if (bad.length) { console.error('Unknown or unplaced sections:', bad); process.exit(1); }
  const sec = Object.fromEntries(Object.entries(sections).map(([k, v]) => [k, [v.n, v.t, v.p]]));
  writeFileSync(join(ROOT, course.path, 'compendium.js'), `// Generated from the compendium build: do not edit by hand.
// sections: id -> [number, title, page]. Section numbers are empty for sub-sections.
// cards: flashcard id -> the section that explains it. Exam cards also link to their solved question (ex-<exam>-q<n>).
COMPENDIA['${course.id}'] = {
  file: '${course.path}compendium.pdf',
  title: ${JSON.stringify(title)},
  sections: ${JSON.stringify(sec)},
  cards: ${JSON.stringify(cards)},
};
`);
  console.log(`Wrote ${Object.keys(sec).length} sections and ${Object.keys(cards).length} card links`);
}

// compendium-pdf.js: the PDF as a script, for the app's own PDF viewer (features/compendium/pdfview.js), because a page
// opened from files on disk may load a script but not read another file.
export function writePdfData(course) {
  const file = course.path + 'compendium.pdf';
  const bytes = readFileSync(join(ROOT, file));
  const sha = createHash('sha256').update(bytes).digest('hex');
  writeFileSync(join(ROOT, course.path, 'compendium-pdf.js'), `// Generated from the compendium build: do not edit by hand. The PDF ${file} in base64, for the app's PDF viewer.
// sha256 of the PDF: ${sha}
var PDF_DATA = window.PDF_DATA || {}; window.PDF_DATA = PDF_DATA;
PDF_DATA['${file}'] = '${bytes.toString('base64')}';
`);
  console.log(`Wrote ${course.path}compendium-pdf.js (${(bytes.length / 1e6).toFixed(1)} MB PDF)`);
}
