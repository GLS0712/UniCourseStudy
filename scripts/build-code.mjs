// Bundles a course's Python code library into one data file the app can load, also when index.html is
// opened straight from a folder (where the page may not read .py files itself). Run `npm run build-code`
// after editing a .py file in courses/<course>/code/.
//
// The order of the files is the order of the imports in code/physics.py (constants first). Files not
// imported there come last, alphabetically.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
// [library id, folder with the .py files, output file]
const LIBS = [['10060', 'courses/10060-physics/code', 'courses/10060-physics/code.js']];

export function bundle(dir) {
  dir = resolve(root, dir); // relative to the app folder, or absolute
  const files = readdirSync(dir).filter(f => f.endsWith('.py'));
  const main = files.includes('physics.py') ? readFileSync(join(dir, 'physics.py'), 'utf8') : '';
  const order = ['constants', ...[...main.matchAll(/^from (\w+) import \*/gm)].map(m => m[1])];
  const rank = f => { const i = order.indexOf(f.slice(0, -3)); return i < 0 ? (f === 'physics.py' ? 1e9 : 1e6) : i; };
  files.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
  return files.map(name => ({ name, source: readFileSync(join(dir, name), 'utf8').replace(/\r\n/g, '\n') }));
}

// Links between the code and a course compendium, found in the .py files:
//   # %% Projectile motion   [compendium: kin-projectile, kin-horizontal-drop]   a section of code for those compendium sections
//   print('--- Exam June 2025, Q13: ... ---')                                    a worked exam question (section ex-e2506-q13)
// Returns {compendium section id: [{file, line, title}]}.
const EXAMS = { 'may 2017': 'e1705', 'august 2017': 'e1708', 'summer 2024': 'e2405', 'december 2024': 'e2412', 'dec 2024': 'e2412', 'june 2025': 'e2506' };
export function codeLinks(files) {
  const links = {};
  const add = (id, file, line, title) => { (links[id] ||= []).some(l => l.file === file && l.line === line) || links[id].push({ file, line, title }); };
  for (const { name, source } of files) {
    let inMain = false;
    source.split('\n').forEach((l, i) => {
      const sec = l.match(/^# %%\s*(.*?)\s*\[compendium:\s*([^\]]+)\]/);
      if (sec) for (const id of sec[2].split(',')) add(id.trim(), name, i + 1, sec[1]);
      if (/^if __name__ == .__main__.:/.test(l)) inMain = true;
      const head = inMain && l.match(/print\(\s*f?['"](?:\\n)*\s*---\s*(.*?)\s*-*\s*['"]/);
      if (!head) return;
      let exam = null;
      for (const m of head[1].matchAll(/(training exam|exam)\s+(may|august|summer|december|dec|june)\s+(\d{4})|\bQ(\d+)(?:\s*[-–]\s*Q?(\d+))?/gi)) {
        if (m[1]) { const key = EXAMS[(m[2] + ' ' + m[3]).toLowerCase()]; exam = key ? key + (/training/i.test(m[1]) ? 't' : '') : null; }
        else if (exam) for (let q = +m[4]; q <= +(m[5] || m[4]); q++) add(`ex-${exam}-q${q}`, name, i + 1, head[1].replace(/\s*-+$/, ''));
      }
    });
  }
  return links;
}

export const header = '// Made by scripts/build-code.mjs from the .py files in the code folder. Do not edit; run `npm run build-code`.\n';
export const render = (id, files) => `${header}CODELIBS[${JSON.stringify(id)}] = ${JSON.stringify({ files, links: codeLinks(files) }, null, 1)};\n`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [id, dir, out] of LIBS) {
    const files = bundle(dir);
    writeFileSync(join(root, out), render(id, files));
    console.log(`${out}: ${files.length} files, links to ${Object.keys(codeLinks(files)).length} compendium sections`);
  }
}
