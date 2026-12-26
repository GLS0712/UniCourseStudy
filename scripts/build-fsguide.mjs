// Builds a course's F# example library: runs every example in F# Interactive and saves the code with the answers.
//
// Usage:  npm run build-fsguide -- functional-programming [entry id ...]
//         With entry ids, only those are run and printed, and nothing is written. Needs the .NET SDK (dotnet fsi).
//
// Reads <course folder>/fsharp/*.fsx in name order, and writes <course folder>/fsharp.js for the pyguide tool. The
// answers are saved in it, so the page needs neither F# nor internet.
//
// A file starts with `// part: Lists` (its heading in the contents). Then:
//   // %% [group] Recursion on lists     starts a group. A `// see:` line under it is added to all its entries
//   // %% Sum of a list                  starts an entry; the rest of the line is its title
//   // id: list-sum                      its address, #<course>/<tab>/list-sum. Never change it later
//   // for: What it is for.
//   // fn: List.fold f start xs          optional: how to write it
//   // words: extra search words         optional; Danish ones are welcome
//   // note: Something to watch out for. optional, as many as you like
//   // see: list-map cmp:lst-lists       optional links: entries, and cmp:<compendium section>
//   // error: does not match             optional: the code gives a message with this text, and the working code
//                                        comes after a line `// --- fix`
//   let rec sum xs = ...                 the code to copy
//   // --- test
//   sum [1; 2]                           one expression per line (indented lines continue it), shown with its answer
//
// Code for several files has a line `// file: Name.fsi` before each. The one called Program.fsx uses the others.
// Imperative F# isn't allowed in the exam, so the build stops when an example has any.
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir, availableParallelism } from 'node:os';
import { join } from 'node:path';
import { ROOT, findCourse } from './courses.mjs';

const KEYS = ['id', 'fn', 'for', 'words', 'note', 'see', 'error'];
const IMPERATIVE = /\bmutable\b|<-|\[\||\bArray\.|\bwhile\b.*\bdo\b|\bfor\b.*\bdo\b|\bref\b/;
const MARK = '@@next@@';

function parse(file, text) {
  const [head, ...cells] = text.replace(/\r\n/g, '\n').split(/^\/\/ %% /m);
  const part = head.match(/^\/\/ part: (.+)$/m)[1], groups = [];
  for (const cell of cells) {
    const lines = cell.trimEnd().split('\n'), title = lines.shift().trim(), meta = { note: [] };
    while (lines.length) {
      const m = lines[0].match(/^\/\/ (\w+): (.*)$/);
      if (!m || !KEYS.includes(m[1])) break;
      if (m[1] === 'note') meta.note.push(m[2].trim()); else meta[m[1]] = m[2].trim();
      lines.shift();
    }
    if (title.startsWith('[group] ')) { groups.push({ title: title.slice(8).trim(), part, see: meta.see || '', items: [] }); continue; }
    const [code, test = ''] = lines.join('\n').split(/^\/\/ --- test\n/m);
    const [bad, fix] = code.split(/^\/\/ --- fix\n/m);
    const group = groups.at(-1);
    const e = {
      title, id: meta.id, fn: meta.fn || '', for: meta.for, words: meta.words || '', note: meta.note, link: [],
      see: [meta.see, group.see].filter(Boolean).join(' '), code: (fix ?? bad).trim(), tests: tests(test), error: meta.error,
    };
    if (fix !== undefined) e.bad = bad.trim();
    if (!e.error !== !e.bad) throw new Error(`${file}, ${e.id}: "error:" and "// --- fix" go together`);
    const use = [e.code, ...e.tests].join('\n').split('\n').map(l => l.replace(/\/\/.*|"[^"]*"/g, '')).find(l => IMPERATIVE.test(l));
    if (use) throw new Error(`${file}, ${e.id}: imperative F#: ${use.trim()}`);
    group.items.push(e);
  }
  return groups;
}

// A new test starts on each line that isn't indented.
function tests(text) {
  const all = [];
  for (const l of text.trimEnd().split('\n')) if (l.trim()) { if (/^\s/.test(l) && all.length) all[all.length - 1] += '\n' + l; else all.push(l); }
  return all;
}

// Runs inputs in one F# Interactive session, and returns what it answers to each.
function fsi(inputs, files = []) {
  const dir = mkdtempSync(join(tmpdir(), 'fsguide-'));
  for (const [name, source] of files) writeFileSync(join(dir, name), source + '\n');
  const load = files.length ? [`#load ${files.map(f => `"${f[0]}"`).join(' ')}`] : [];
  return new Promise((ok, fail) => {
    const p = spawn('dotnet', ['fsi', '--nologo'], { cwd: dir, env: { ...process.env, DOTNET_CLI_UI_LANGUAGE: 'en' } });
    let out = '';
    p.stdout.setEncoding('utf8').on('data', d => { out += d; });
    p.stderr.setEncoding('utf8').on('data', d => { out += d; });
    p.on('error', fail);
    p.on('close', () => {
      rmSync(dir, { recursive: true, force: true });
      const parts = out.replace(/\r\n/g, '\n').split(new RegExp(`^(?:> )*${MARK}\\n(?:val it: unit = \\(\\)\\n)?`, 'm'));
      ok(parts.map(s => s.replace(/^(?:> ?)+/gm, '').trim()).slice(1));
    });
    p.stdin.end([...load, ...inputs].map(s => `printfn "${MARK}";;\n${s}\n;;\n`).join('') + '#quit;;\n');
  });
}

// An exception without its stack trace; a compiler message without the path and the repeated source line.
const tidy = s => s
  .replace(/\n   at [\s\S]*?(?=\nStopped due to error|$)/g, '').replace(/\n?Stopped due to error\s*/g, '')
  .replace(/\nHowever, values cannot have generic[\s\S]*/, '')   // the rest of the longest message
  .replace(/^stdin\(\d+,\d+\): /gm, '').trim();
const message = s => (tidy(s).match(/(?:error|warning) FS\d+:[\s\S]*?(?=\n\n|$)/g) || []).slice(0, 2).join('\n\n');

async function build(e) {
  const fail = why => { throw new Error(`${e.id}: ${why}`); };
  const pieces = e.code.split(/^\/\/ file: (.+)\n/m);
  const files = [];
  let main = pieces[0];
  for (let i = 1; i < pieces.length; i += 2) if (pieces[i] === 'Program.fsx') main = pieces[i + 1]; else files.push([pieces[i], pieces[i + 1].trimEnd()]);
  const answers = await fsi([main, ...e.tests], files);
  const skip = files.length ? 1 : 0;
  if (answers.length !== e.tests.length + 1 + skip) fail(`${answers.length} answers to ${e.tests.length + 1 + skip} inputs:\n${answers.join('\n--\n')}`);
  for (const a of answers.slice(0, skip + 1)) if (/(error|warning) FS\d+|Exception/.test(a)) fail('the code gives a message:\n' + a);
  // The types of the functions, as F# Interactive writes them (without argument names, as in the exams).
  e.sig = (answers[skip].match(/^val [\s\S]*?(?=\n\S|$(?![\s\S]))/gm) || []).map(signature).filter(Boolean).join('\n');
  e.out = e.tests.map((t, i) => {
    const a = answers[skip + 1 + i];
    if (!a || /(error|warning) FS\d+/.test(a)) fail(`test "${t}" gives:\n${a}`);
    return `> ${t}\n${tidy(a).replace(/^val it: /, 'it: ')}`;
  }).join('\n\n');
  if (e.bad) {
    const said = (await fsi([e.bad]))[0];
    if (!said.includes(e.error)) fail(`the message should contain "${e.error}":\n${said}`);
    e.msg = message(said);
  }
  delete e.error; delete e.tests;
  return e;
}

// "val f: x: int -> y: 'a list -> bool" to "f : int -> 'a list -> bool"; '' for a value that isn't a function.
function signature(v) {
  const m = v.replace(/\s+/g, ' ').match(/^val (?:private )?([^:]+?): (.*)$/);
  if (!m) return '';
  const type = m[2].replace(/ = .*$/, '').replace(/(^|[(]|-> |\* )(?:_arg\d+|[a-z]\w*'*): /g, '$1').trim();
  return type.includes('->') ? `${m[1].trim()} : ${type}` : '';
}

const [name, ...only] = process.argv.slice(2);
const course = findCourse(name), dir = join(ROOT, course.path, 'fsharp');
const files = {}, groups = [];
for (const f of readdirSync(dir).filter(f => f.endsWith('.fsx')).sort()) {
  const text = readFileSync(join(dir, f), 'utf8').replace(/\r\n/g, '\n');
  files[f] = createHash('sha256').update(text).digest('hex');
  groups.push(...parse(f, text));
}
const todo = groups.flatMap(g => g.items).filter(e => !only.length || only.includes(e.id)), errors = [];
const queue = [...todo];
await Promise.all(Array.from({ length: Math.min(8, availableParallelism()) }, async () => {
  for (let e; e = queue.shift();) try { await build(e); } catch (x) { errors.push(x.message); }
}));
if (only.length) for (const e of todo) console.log(`== ${e.id}\n${e.sig}\n--\n${e.msg ? e.msg + '\n--\n' : ''}${e.out}\n`);
if (errors.length) { console.error(`${errors.length} of ${todo.length} examples failed\n\n${errors.join('\n\n')}`); process.exit(1); }
if (!only.length) {
  for (const g of groups) delete g.see;
  writeFileSync(join(ROOT, course.path, 'fsharp.js'),
    `// Made by scripts/build-fsguide.mjs from the .fsx files in the fsharp folder. Do not edit; run \`npm run build-fsguide -- ${course.id}\`.\n` +
    `PYGUIDES[${JSON.stringify(course.id)}] = ${JSON.stringify({ language: 'fsharp', files, groups }, null, 1)};\n`);
  console.log(`${todo.length} examples run and saved.`);
}
