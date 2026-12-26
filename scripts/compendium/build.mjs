// Builds a course's compendium, for any course: npm run compendium -- <course id> [step]
//   (no step)   everything: the PDF, then the three data files the app reads
//   search      only compendium-search.js, after editing search/*.json
//   pdf-data    only compendium-pdf.js, the copy of the PDF for the app's viewer
// Options for checking a few chapters alone, without touching the course's files: --only 10,11 (file prefixes) --out <folder>
//
// Reads courses/<course>/compendium-src/ (the format is in courses/README.md): config.json, chapters/*.html, refs/*.json,
// search/*.json, and optionally style.css (added after the shared one) and hooks.mjs (additions of one course).
// Math: \( inline \) and \[ display \], rendered with KaTeX here, so the PDF needs no scripts.
// Needs `npm install` in this folder once, and Chrome or Edge (set CHROME to its path if it isn't found).
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ROOT, findCourse } from '../courses.mjs';
import { writeAppData, writePdfData } from './app-data.mjs';
import { writeSearch } from './search-index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const course = findCourse(process.argv[2]);
const step = process.argv[3]?.startsWith('--') ? undefined : process.argv[3];
const root = join(ROOT, course.path, 'compendium-src');
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const only = arg('--only')?.split(',');
const out = arg('--out') || join(root, 'out');
if (only && !arg('--out')) { console.error('--only needs --out <folder>, so a partial compendium does not replace the real one.'); process.exit(1); }
if (!existsSync(join(root, 'config.json'))) { console.error(`${course.path}compendium-src/config.json not found. Set the course up first: npm run new-course -- ${course.id}`); process.exit(1); }
if (step === 'search') { writeSearch(course, root, out); process.exit(); }
if (step === 'pdf-data') { writePdfData(course); process.exit(); }
if (step) { console.error(`Unknown step "${step}": use search, pdf-data, or nothing for the whole build.`); process.exit(1); }

const { default: katex } = await import('katex');
const { default: puppeteer } = await import('puppeteer-core');
const config = JSON.parse(readFileSync(join(root, 'config.json'), 'utf8'));
const hooks = existsSync(join(root, 'hooks.mjs')) ? (await import(pathToFileURL(join(root, 'hooks.mjs')).href)).default : {};
mkdirSync(out, { recursive: true });

const files = readdirSync(join(root, 'chapters')).filter(f => /^\d\d.*\.html$/.test(f) && (!only || only.includes(f.slice(0, 2)))).sort();
if (!files.length) { console.error(`No chapters in ${course.path}compendium-src/chapters/ yet (files like 10-limits.html).`); process.exit(1); }

const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const errors = hooks.errors || [];
const tex = (src, display, file) => {
  try { return katex.renderToString(unesc(src), { displayMode: display, throwOnError: true, strict: 'ignore' }); }
  catch (e) { errors.push(`${file}: ${e.message}`); return `<span style="color:red">${src}</span>`; }
};

// Parts shown above the first chapter of each group: file prefix -> title.
const PARTS = config.parts || {};

let total = 0;
let body = '', toc = [], ids = new Set(), ch = 0;
for (const f of files) {
  let html = readFileSync(join(root, 'chapters', f), 'utf8');
  if (hooks.chapter) html = hooks.chapter(html, f);
  html = html.replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => tex(m, true, f)).replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => tex(m, false, f));
  const part = PARTS[f.slice(0, 2)];
  if (part) body += `<div class="part">${part}</div>`;
  // Number chapters (h1) and sections (h2); collect ids for the contents and the page map.
  let sec = 0;
  html = html.replace(/<h([123])([^>]*)>([\s\S]*?)<\/h\1>/g, (all, lvl, attrs, text) => {
    const id = (attrs.match(/id="([^"]+)"/) || [])[1];
    if (id) { if (ids.has(id)) errors.push(`${f}: id "${id}" used twice`); ids.add(id); }
    if (lvl === '1') { ch++; sec = 0; }
    if (lvl === '2') sec++;
    const num = lvl === '1' ? `${ch}` : lvl === '2' ? `${ch}.${sec}` : '';
    const plain = text.replace(/<[^>]+>/g, '').trim();
    if (lvl !== '3' && !id) errors.push(`${f}: <h${lvl}> "${plain}" has no id`);
    if (id) toc.push({ id, lvl: +lvl, num, title: plain, file: f });
    return (lvl === '3' ? all : `<h${lvl}${attrs}>${num}&nbsp; ${text}</h${lvl}>`) + (id && hooks.heading ? hooks.heading(id) : '');
  });
  body += html;
}

function tocHtml(pages = {}) {
  let h = '', open = false;
  for (const t of toc) {
    if (t.lvl === 3) continue;
    const pg = pages[t.id] ? `<span class="pg">${pages[t.id]}</span>` : '';
    if (t.lvl === 1) { if (open) h += '</div>'; h += `<div class="c"><div class="r"><a href="#${t.id}"><span class="n">${t.num}</span>${t.title}</a>${pg}</div>`; open = true; }
    else h += `<div class="s r"><a href="#${t.id}"><span class="n">${t.num}</span>${t.title}</a>${pg}</div>`;
  }
  return h + (open ? '</div>' : '');
}

const nm = p => pathToFileURL(join(here, 'node_modules', p)).href;
const own = existsSync(join(root, 'style.css')) ? `<link rel="stylesheet" href="${pathToFileURL(join(root, 'style.css')).href}">` : '';
const page = pages => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${config.heading || config.title}</title>
<link rel="stylesheet" href="${nm('@fontsource/inter/400.css')}"><link rel="stylesheet" href="${nm('@fontsource/inter/500.css')}">
<link rel="stylesheet" href="${nm('@fontsource/inter/600.css')}"><link rel="stylesheet" href="${nm('@fontsource/inter/700.css')}">
<link rel="stylesheet" href="${nm('@fontsource/jetbrains-mono/400.css')}">
<link rel="stylesheet" href="${nm('katex/dist/katex.min.css')}"><link rel="stylesheet" href="${pathToFileURL(join(here, 'style.css')).href}">${own}
</head><body>
<div class="after-toc"><p class="title">${config.heading || config.title}</p>
<p>${config.intro || ''}</p>
<div class="toc">${tocHtml(pages)}</div>
<div aria-hidden="true" style="font-size:1px;line-height:1px;color:#fff">${toc.filter(t => t.lvl === 3).map(t => `<a href="#${t.id}" style="color:#fff">.</a>`).join('')}</div></div>
${body}</body></html>`;

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/opt/pw-browsers/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ...['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].flatMap(p => ['C:/Program Files/', 'C:/Program Files (x86)/'].map(d => d + p))].find(p => p && existsSync(p));
if (!chrome) { console.error('Chrome not found: set CHROME to its path.'); process.exit(1); }
const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox'] });
async function print(pages) {
  writeFileSync(join(out, 'compendium.html'), page(pages));
  const tab = await browser.newPage();
  await tab.goto(pathToFileURL(join(out, 'compendium.html')).href, { waitUntil: 'networkidle0', timeout: 0 });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({ path: join(out, 'compendium.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true, preferCSSPageSize: true, timeout: 0,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;text-align:center;font-family:Inter,sans-serif;font-size:7.5pt;color:#555"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await tab.close();
  return placed(join(out, 'compendium.pdf'));
}
// The page of each id, from the PDF's named destinations, and the number of pages. Read with the app's own copy of pdf.js.
async function placed(pdf) {
  const { createRequire } = await import('node:module');
  const lib = join(ROOT, 'features/compendium/pdfjs/');
  const pdfjs = createRequire(import.meta.url)(lib + 'pdf.min.js');
  pdfjs.GlobalWorkerOptions.workerSrc = lib + 'pdf.worker.min.js';
  const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync(pdf)), isEvalSupported: false, verbosity: 0 }).promise;
  const pages = {};
  for (const [id, dest] of Object.entries(await doc.getDestinations())) if (dest) pages[id] = await doc.getPageIndex(dest[0]) + 1;
  total = doc.numPages;
  await doc.destroy();
  return pages;
}
// Print twice: the second time the contents show the page numbers found the first time.
let pages = await print({});
pages = await print(pages);
const again = await print(pages);
await browser.close();
const extra = hooks.finish?.(join(out, 'compendium.pdf'));
const missing = toc.filter(t => !again[t.id]).map(t => t.id);
if (missing.length) console.error('No page found for: ' + missing.join(', '));
const sections = Object.fromEntries(toc.map(t => [t.id, { n: t.num, t: t.title, p: again[t.id] }]));
writeFileSync(join(out, 'sections.json'), JSON.stringify(sections, null, 1));
console.log(`OK: ${ch} chapters, ${toc.length} headings, ${total} pages${extra ? ', ' + extra : ''}`);
if (only) process.exit();

// The files the app reads, next to the course's other data.
writeAppData(course, root, out, config.title);
writeSearch(course, root, out);
copyFileSync(join(out, 'compendium.pdf'), join(ROOT, course.path, 'compendium.pdf'));
writePdfData(course);
