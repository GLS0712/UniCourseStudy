// Physics additions to the shared compendium build (scripts/compendium/build.mjs): links from the PDF to the Solver.
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = dirname(fileURLToPath(import.meta.url));
const errors = [];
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

// What the shared build calls:
//   chapter(html, file)  changes a chapter's HTML before its math is rendered.
//   heading(id)          HTML to add under the heading with this id.
//   finish(pdf)          changes the printed PDF in place; returns a line for the build's report.
//   errors               problems found; any stops the build.
export default {
  errors,
  heading: codeRef,
  chapter: (html, f) => html.replace(/<div class="formula"( data-solver="([^"]*)")?>([\s\S]*?)<\/div>/g, (all, _, ids, inner) => {
    if (inner.includes('<div')) { errors.push(`${f}: a formula box has a <div> inside it`); return all; }
    if (ids === undefined) return /^[123]\d/.test(f) ? (errors.push(`${f}: a formula box has no data-solver (the Solver calculator for it, or "none")`), all) : all;
    return `<div class="formula">${inner}${solverRef(ids, f)}</div>`;
  }),
  // From the placeholder address to the app, relative to where the PDF is served. Needs Python with pypdf.
  finish(pdf) {
    const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
    return execFileSync(python, ['-I', join(root, 'relink.py'), pdf, SOLVER_URL, APP_URL], { encoding: 'utf8' }).trim() + ' links to the Solver';
  },
};
