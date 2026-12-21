// Builds the Physics compendium: chapters/*.html -> out/compendium.html -> out/compendium.pdf,
// then writes out/sections.json with the page and number of every heading that has an id.
// Math: \( inline \) and \[ display \], rendered with KaTeX here, so the PDF needs no scripts.
// Needs Chrome (set CHROME to its path), python with pypdf (set PYTHON if it isn't python3) and pdfinfo (poppler).
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import katex from 'katex';
import puppeteer from 'puppeteer-core';

const root = dirname(fileURLToPath(import.meta.url));
// Options for checking a few chapters alone: --only 10,11 (file prefixes) --out /tmp/mine
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
const only = arg('--only')?.split(',');
const out = arg('--out') || join(root, 'out');
mkdirSync(out, { recursive: true });
// Where a section is in the app's Solver: the topic, and the calculators for it (scripts/solver-links.mjs,
// from the solver's data and the Python code's `[compendium: ...]` tags). Shown as a line under the heading.
const scripts = join(root, '../../../scripts');
const { bundle, codeLinks } = await import(pathToFileURL(join(scripts, 'build-code.mjs')).href);
const { solverLinks, solverTargets } = await import(pathToFileURL(join(scripts, 'solver-links.mjs')).href);
const { links: solver } = solverLinks([join(root, '../solver.js'), join(root, '../formulas.js')], '10060', '10060', codeLinks(bundle(join(root, '..', 'code'))));
const codeRef = id => {
  const ls = solver[id]; if (!ls) return '';
  const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<p class="coderef">${id.startsWith('ex-') ? 'In the Solver' : 'Solver'}: ${ls.map(l => `<span class="file">${e(l)}</span>`).join('; ')}</p>`;
};

// After each formula box, links to the Solver's calculators for it: <div class="formula" data-solver="bb-const-acc suvat">
// names formula cards (formulas.js, formulas-basics.js), hand-written calculators (data-card keys in solver.js) or topics
// (mod-...); data-solver="none" marks a box with nothing to calculate. The links are written as https://solver.invalid/<target>
// and made relative to the PDF after printing (relink.py), so they open the app next to it: ../../index.html#10060/solver/<target>.
const targets = solverTargets([join(root, '../solver.js'), join(root, '../formulas.js'), join(root, '../formulas-basics.js')], '10060', '10060');
const SOLVER_URL = 'https://solver.invalid/', APP_URL = '../../index.html#10060/solver/';
const solverRef = (ids, f) => {
  if (ids === 'none') return '';
  const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const ls = ids.split(/\s+/).filter(Boolean).map(id => {
    if (!targets[id]) { errors.push(`${f}: data-solver names "${id}", which is no solver calculator or topic`); return ''; }
    return `<a href="${SOLVER_URL}${encodeURIComponent(id)}">${e(targets[id].label)}</a>`;
  });
  return ls.length ? `<p class="solver-link"><span>Solver:</span> ${ls.join('<span class="sep"> · </span>')}</p>` : '';
};

const files = readdirSync(join(root, 'chapters')).filter(f => /^\d\d.*\.html$/.test(f) && (!only || only.includes(f.slice(0, 2)))).sort();

const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const errors = [];
const tex = (src, display, file) => {
  try { return katex.renderToString(unesc(src), { displayMode: display, throwOnError: true, strict: 'ignore' }); }
  catch (e) { errors.push(`${file}: ${e.message}`); return `<span style="color:red">${src}</span>`; }
};

// Parts shown above the first chapter of each group.
const PARTS = { '10': 'Spring semester: mechanics', '20': 'Fall semester: thermodynamics, gravitation and electromagnetism', '40': 'Past exams', '50': 'Quick lookup' };

let body = '', toc = [], ids = new Set(), ch = 0;
for (const f of files) {
  let html = readFileSync(join(root, 'chapters', f), 'utf8');
  html = html.replace(/<div class="formula"( data-solver="([^"]*)")?>([\s\S]*?)<\/div>/g, (all, _, ids, inner) => {
    if (inner.includes('<div')) { errors.push(`${f}: a formula box has a <div> inside it`); return all; }
    if (ids === undefined) return /^[123]\d/.test(f) ? (errors.push(`${f}: a formula box has no data-solver (the Solver calculator for it, or "none")`), all) : all;
    return `<div class="formula">${inner}${solverRef(ids, f)}</div>`;
  });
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
    return (lvl === '3' ? all : `<h${lvl}${attrs}>${num}&nbsp; ${text}</h${lvl}>`) + (id ? codeRef(id) : '');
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

const nm = p => pathToFileURL(join(root, 'node_modules', p)).href;
const page = pages => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Physics compendium for 10060 Physics (PF)</title>
<link rel="stylesheet" href="${nm('@fontsource/inter/400.css')}"><link rel="stylesheet" href="${nm('@fontsource/inter/500.css')}">
<link rel="stylesheet" href="${nm('@fontsource/inter/600.css')}"><link rel="stylesheet" href="${nm('@fontsource/inter/700.css')}">
<link rel="stylesheet" href="${nm('@fontsource/jetbrains-mono/400.css')}">
<link rel="stylesheet" href="${nm('katex/dist/katex.min.css')}"><link rel="stylesheet" href="${pathToFileURL(join(root, 'style.css')).href}">
</head><body>
<div class="after-toc"><p class="title">Physics compendium for 10060 Physics (PF)</p>
<p>This compendium collects the theory, formulas and worked examples from the spring and fall lecture slides, and solves the past exams step by step. Each flashcard in UniCourseStudy links to the section here that explains it.</p>
<div class="toc">${tocHtml(pages)}</div>
<div aria-hidden="true" style="font-size:1px;line-height:1px;color:#fff">${toc.filter(t => t.lvl === 3).map(t => `<a href="#${t.id}" style="color:#fff">.</a>`).join('')}</div></div>
${body}</body></html>`;

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }

const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
async function print(pages) {
  writeFileSync(join(out, 'compendium.html'), page(pages));
  const tab = await browser.newPage();
  await tab.goto(pathToFileURL(join(out, 'compendium.html')).href, { waitUntil: 'networkidle0', timeout: 0 });
  await tab.evaluate(() => document.fonts.ready);
  await tab.pdf({ path: join(out, 'compendium.pdf'), format: 'A4', printBackground: true, displayHeaderFooter: true, preferCSSPageSize: true, timeout: 0,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="width:100%;text-align:center;font-family:Inter,sans-serif;font-size:7.5pt;color:#555"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await tab.close();
  // Page of each id, from the PDF's named destinations.
  return JSON.parse(execFileSync(process.env.PYTHON || 'python3', ['-I', join(root, 'dests.py'), join(out, 'compendium.pdf')], { encoding: 'utf8' }));
}
// Print twice: the second time the contents show the page numbers found the first time.
let pages = await print({});
pages = await print(pages);
const again = await print(pages);
await browser.close();
// The Solver links: from the placeholder address to the app, relative to where the PDF is served (courses/10060-physics/).
const relinked = execFileSync(process.env.PYTHON || 'python3', ['-I', join(root, 'relink.py'), join(out, 'compendium.pdf'), SOLVER_URL, APP_URL], { encoding: 'utf8' }).trim();
const missing = toc.filter(t => !again[t.id]).map(t => t.id);
if (missing.length) console.error('No page found for: ' + missing.join(', '));
const sections = Object.fromEntries(toc.map(t => [t.id, { n: t.num, t: t.title, p: again[t.id] }]));
writeFileSync(join(out, 'sections.json'), JSON.stringify(sections, null, 1));
const total = execFileSync('pdfinfo', [join(out, 'compendium.pdf')], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
console.log(`OK: ${ch} chapters, ${toc.length} headings, ${total} pages, ${relinked} links to the Solver`);
