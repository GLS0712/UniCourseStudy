// Where a compendium section is in a course's Solver, for the references under the compendium's headings
// (and for scripts/check.mjs). Loads the solver's data files in a sandbox, the way the page would.
//
// solverLinks(files, solverId, formulasId, codeLinks) returns {section id: ['Topic › Subcategory › Calculator', ...]}:
//   - a topic's chapters (SOLVERS[id].cmp.modules) link to the topic,
//   - a section named by a calculator (SOLVERS[id].cmp.cards, or a formula card's cmp) links to that calculator,
//     with the subcategory it is in (SOLVERS[id].groups, from solver-groups.js next to solver.js) when it has one,
//   - a worked exam question links to the Past exams topic (Dec 2024),
//   - any other section with Python code (codeLinks) links to the topic that file belongs to.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import vm from 'node:vm';

export function loadSolver(files) {
  // The subcategories live in solver-groups.js next to solver.js: load it right after solver.js if it isn't listed.
  files = files.flatMap(f => {
    const g = join(dirname(f), 'solver-groups.js');
    return basename(f) === 'solver.js' && existsSync(g) && !files.some(x => basename(x) === 'solver-groups.js' && dirname(x) === dirname(f)) ? [f, g] : [f];
  });
  const ctx = { FEATURES: {}, console, Math, JSON, Object, Array, String, Number, RegExp, Set, Map };
  vm.createContext(ctx);
  // const/let at the top of a classic script are not properties of the context: expose the ones needed.
  const src = files.map(f => readFileSync(f, 'utf8')).join('\n;\n') +
    '\n;this.__out = {SOLVERS: typeof SOLVERS != "undefined" ? SOLVERS : {}, FORMULAS: typeof FORMULAS != "undefined" ? FORMULAS : {}, EXAM_QS: typeof EXAM_QS != "undefined" ? EXAM_QS : []};';
  vm.runInContext('var SOLVERS = {}; var FORMULAS = {};\n' + src, ctx, { filename: 'solver-data.js' });
  return ctx.__out;
}

const plain = s => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

export function solverLinks(files, solverId, formulasId, codeLinks = {}) {
  const { SOLVERS, FORMULAS, EXAM_QS } = loadSolver(files);
  const S = SOLVERS[solverId], F = FORMULAS[formulasId];
  if (!S) throw new Error(`No SOLVERS['${solverId}'] in ${files.join(', ')}`);
  const html = S.html;
  // Topic names from the sidebar, and each topic's calculator titles.
  const topic = {};
  for (const m of html.matchAll(/data-mod="([\w-]+)"><span>([\s\S]*?)<\/span>/g)) topic[m[1]] = plain(m[2]);
  const titles = {}, keys = {};
  const mods = [...html.matchAll(/<section class="module[^"]*" id="([\w-]+)"/g)];
  mods.forEach((m, i) => {
    const part = html.slice(m.index, i + 1 < mods.length ? mods[i + 1].index : html.length);
    titles[m[1]] = [...part.matchAll(/class="card-title"[^>]*>([\s\S]*?)<\/h2>/g)].map(x => plain(x[1]));
    // A hand-written card's key (data-card="...") goes with the first title after it.
    for (const x of part.matchAll(/data-card="([^"]+)"[\s\S]*?class="card-title"[^>]*>([\s\S]*?)<\/h2>/g)) keys[`${m[1]}|${plain(x[2])}`] = x[1];
  });
  // 'Topic › Subcategory › Calculator', or 'Topic › Calculator' for a card in no subcategory.
  const groupOf = (mod, key) => (S.groups?.[mod] || []).find(g => (g.items || []).includes(key))?.title;
  const label = (mod, key, title) => [topic[mod], groupOf(mod, key), title].filter(Boolean).join(' › ');
  const out = {};
  const add = (id, text) => { (out[id] ||= []).includes(text) || out[id].push(text); };
  for (const [mod, ids] of Object.entries(S.cmp?.modules || {})) for (const id of ids) add(id, topic[mod]);
  for (const [start, ids] of S.cmp?.cards || []) {
    const mod = Object.keys(titles).find(m => titles[m].some(t => t.startsWith(start)));
    if (!mod) throw new Error(`No solver calculator's title starts with "${start}"`);
    const t = titles[mod].find(x => x.startsWith(start));
    for (const id of ids) add(id, label(mod, keys[`${mod}|${t}`], t));
  }
  for (const c of F?.cards || []) for (const id of c.cmp || []) add(id, label(c.mod, c.id, c.title));
  // Worked exam questions.
  const ex = topic['mod-exam'];
  for (const q of EXAM_QS) add(`ex-e2412-q${q.q}`, `${ex} › Dec 2024 Q${q.q}`);
  const fileMod = {};
  for (const [mod, fs] of Object.entries(S.code || {})) for (const f of fs) fileMod[f] ||= mod;
  // Any other section that had Python code: the topic its file belongs to.
  for (const [id, ls] of Object.entries(codeLinks)) {
    if (out[id]) continue;
    for (const l of ls) if (fileMod[l.file]) add(id, topic[fileMod[l.file]]);
  }
  return { links: out, topics: topic, titles };
}

// Every place in the Solver a link can open, for the "Solver:" links under the compendium's formula boxes:
// {target: {label: 'Topic › Subcategory › Calculator', mod}} for each formula card (by its id), each hand-written
// calculator (by its data-card key) and each topic (by its id, mod-...). The page opens #<course>/solver/<target> there.
export function solverTargets(files, solverId, formulasId) {
  const { SOLVERS, FORMULAS } = loadSolver(files);
  const S = SOLVERS[solverId], F = FORMULAS[formulasId];
  if (!S) throw new Error(`No SOLVERS['${solverId}'] in ${files.join(', ')}`);
  const topic = {};
  for (const m of S.html.matchAll(/data-mod="([\w-]+)"><span>([\s\S]*?)<\/span>/g)) topic[m[1]] = plain(m[2]);
  const groupOf = (mod, key) => (S.groups?.[mod] || []).find(g => (g.items || []).includes(key))?.title;
  const label = (mod, key, title) => [topic[mod], groupOf(mod, key), title].filter(Boolean).join(' › ');
  const out = {};
  for (const mod in topic) out[mod] = { label: topic[mod], mod };
  const mods = [...S.html.matchAll(/<section class="module[^"]*" id="([\w-]+)"/g)];
  mods.forEach((m, i) => {
    const part = S.html.slice(m.index, i + 1 < mods.length ? mods[i + 1].index : S.html.length);
    for (const x of part.matchAll(/data-card="([^"]+)"[\s\S]*?class="card-title"[^>]*>([\s\S]*?)<\/h2>/g)) out[x[1]] ||= { label: label(m[1], x[1], plain(x[2])), mod: m[1] };
  });
  for (const c of F?.cards || []) out[c.id] = { label: label(c.mod, c.id, c.title), mod: c.mod };
  return out;
}
