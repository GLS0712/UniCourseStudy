// Code library: browse a course's Python files, and run them in the browser.
// Settings in the course's course.js:
//   library  Which entry of CODELIBS to use (the data file sets CODELIBS['<id>'] = {files: [{name, source}]}).
//            The data file is made from the .py files by `npm run build-code`.
//   pyodide  Optional: the address Python is loaded from (default: the Pyodide CDN below).
//   compendium  Optional: which entry of COMPENDIA to link to. Code sections tagged `[compendium: id, ...]` and the
//            worked exam questions then get buttons that open the compendium there.
// Other tools show a piece of the code in a pop-up with FEATURES.code.open(lib, file, line, label, href), and find the
// code for a compendium section with FEATURES.code.linksFor(lib, compendium, sectionId).
// The address #<course>/code/<file>:<line> opens the tab at that line.
// Python runs with Pyodide in a background worker, so the page stays responsive and Stop can end a long run.
// The first run downloads Python and numpy, scipy, sympy, matplotlib and uncertainties (about 40 MB,
// then cached by the browser). Every file of the library is importable; the console starts with
// `from physics import *` already done.
const CODELIBS = {};
FEATURES.code = {
  label: 'Code',
  pyodide: 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/',

  mount(el, { config, store, esc }) {
    const lib = CODELIBS[config.library];
    if (!lib) throw new Error(`No code library called "${config.library}" was loaded. Check "library" and "scripts" in the course's course.js.`);
    const files = lib.files.map(f => ({ ...f, ...outline(f.source) }));
    const saved = store.load() || {};
    const CMP = config.compendium && typeof COMPENDIA != 'undefined' ? COMPENDIA[config.compendium] : null;
    const [deepFile, deepLine] = (decodeURIComponent(location.hash).split('/')[2] || '').split(':');
    let cur = files.find(f => f.name === deepFile) || files.find(f => f.name === saved.file) || files.find(f => f.name !== 'constants.py') || files[0];

    el.innerHTML = `<div class="code">
<aside>
  <label class="search"><span>Search functions</span><input type="search" id="cq" placeholder="e.g. projectile, entropy, torque" autocomplete="off"></label>
  <nav id="cfiles" aria-label="Files"></nav>
  <button class="btn" id="czip">Download all files (.zip)</button>
</aside>
<div class="col">
  <section class="viewer" aria-label="Source code">
    <header><div><h3 id="cname"></h3><p id="cabout"></p></div>
      <div class="acts"><button class="btn main" id="crunfile" title="Runs the worked examples at the bottom of the file">Run worked examples</button><button class="btn" id="cdl">Download</button></div></header>
    <div class="src" id="csrc" tabindex="0"></div>
  </section>
  <section class="console" aria-label="Python console">
    <header><h3>Python</h3><span id="cstat">Not started. The first run loads Python (about 40 MB, once).</span>
      <div class="acts"><button class="btn main" id="crun" title="Ctrl+Enter">Run</button><button class="btn" id="cstop" disabled>Stop</button><button class="btn" id="cclear">Clear output</button></div></header>
    <p class="hint">Every function is ready to use. <b>Try</b> puts a function's example here; <b>Edit a copy</b> copies its code here so you can change it and run your own version. Ctrl+Enter runs.</p>
    <textarea id="cin" spellcheck="false" autocapitalize="off" autocomplete="off" rows="8" aria-label="Python code to run"></textarea>
    <div class="out" id="cout" aria-live="polite"></div>
  </section>
</div></div>`;
    const $ = s => el.querySelector(s);
    const input = $('#cin'), out = $('#cout'), stat = $('#cstat'), src = $('#csrc');
    input.value = saved.scratch ?? '# Example: a ball thrown at 15 m/s and 45 degrees\nprojectile_range(15, 45)';
    const save = () => store.save({ file: cur.name, scratch: input.value });

    // ---- File list, with sections and functions; the search filters functions across all files ----
    function renderNav(q = '') {
      q = q.trim().toLowerCase();
      $('#cfiles').innerHTML = files.map(f => {
        const fns = q ? f.fns.filter(d => (d.name + ' ' + d.summary + ' ' + d.section).toLowerCase().includes(q)) : f.fns;
        if (q && !fns.length) return '';
        const open = q || f === cur;
        let sec = null, items = '';
        for (const d of fns) {
          if (!q && d.section !== sec) { sec = d.section; if (sec) items += `<li class="sec">${esc(sec)}</li>`; }
          items += `<li><button data-f="${esc(f.name)}" data-l="${d.line}" title="${esc(d.summary)}">${esc(d.name)}</button></li>`;
        }
        return `<details ${open ? 'open' : ''} data-f="${esc(f.name)}"><summary aria-current="${f === cur}">${esc(f.name)} <small>${f.fns.length}</small></summary><ul>${items}</ul></details>`;
      }).join('') || '<p class="none">No function matches.</p>';
    }
    $('#cq').addEventListener('input', e => renderNav(e.target.value));
    $('#cfiles').addEventListener('click', e => {
      const b = e.target.closest('button');
      const s = e.target.closest('summary');
      if (b) show(files.find(f => f.name === b.dataset.f), +b.dataset.l);
      else if (s) { const f = files.find(x => x.name === s.parentElement.dataset.f); if (f !== cur) { e.preventDefault(); show(f); } }
    });

    // ---- Source view ----
    function show(f, line) {
      if (f !== cur) {
        cur = f; save();
        $('#cname').textContent = f.name;
        $('#cabout').textContent = f.about;
        src.innerHTML = highlight(f, esc, { buttons: true, cmp: CMP, links: lib.links });
        src.scrollTop = 0;
        renderNav($('#cq').value);
      }
      if (line) {
        const row = src.querySelector(`[data-n="${line}"]`);
        src.querySelectorAll('.hit').forEach(x => x.classList.remove('hit'));
        if (row) { row.classList.add('hit'); src.scrollTop = row.offsetTop - 8; }
      }
    }
    const first = cur; cur = null; show(first, +deepLine || 0);

    src.addEventListener('click', e => {
      const b = e.target.closest('button[data-act]'); if (!b) return;
      if (b.dataset.act === 'cmp') { FEATURES.compendium.open(CMP, b.dataset.id, b.title); return; }
      const d = cur.fns.find(x => x.name === b.dataset.fn);
      if (b.dataset.act === 'try') { setInput(d.example ? d.example : `help(${d.name})`); runInput(); }
      else setInput(`# Your own copy of ${d.name} from ${cur.name}. Change it, run it, then call it.\n${d.code}\n\n${d.example || d.name + '()'}\n`);
    });
    function setInput(text) { input.value = text; save(); input.focus(); input.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

    $('#cdl').addEventListener('click', () => download(cur.name, new Blob([cur.source], { type: 'text/x-python' })));
    $('#czip').addEventListener('click', () => download('physics-code.zip', zip(lib.files)));

    // ---- Console ----
    input.addEventListener('input', save);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runInput(); }
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); input.setRangeText('    ', input.selectionStart, input.selectionEnd, 'end'); }
    });
    $('#crun').addEventListener('click', runInput);
    $('#crunfile').addEventListener('click', () => run({ type: 'runfile', name: cur.name }, `Worked examples in ${cur.name}`));
    $('#cclear').addEventListener('click', () => { out.innerHTML = ''; });
    $('#cstop').addEventListener('click', () => { py.stop(); print('err', 'Stopped. Python restarts on the next run.'); });
    function runInput() { if (input.value.trim()) run({ type: 'run', code: input.value }, input.value); }

    function print(kind, text) {
      const last = out.lastElementChild;
      if (last && last.tagName === 'PRE' && last.className === kind) last.textContent += text;
      else { const p = document.createElement('pre'); p.className = kind; p.textContent = text; out.append(p); }
      out.scrollTop = out.scrollHeight;
    }
    let busy = false;
    async function run(msg, label) {
      if (busy) return;
      busy = true; $('#crun').disabled = $('#crunfile').disabled = true; $('#cstop').disabled = false;
      const block = document.createElement('div'); block.className = 'cmd';
      block.textContent = label.length > 400 ? label.slice(0, 400) + ' …' : label;
      out.append(block);
      const t0 = performance.now();
      try {
        await py.run(msg, (kind, data) => {
          if (kind === 'img') { const i = new Image(); i.src = 'data:image/png;base64,' + data; i.alt = 'Plot'; out.append(i); out.scrollTop = out.scrollHeight; }
          else print(kind, data);
        }, text => { stat.textContent = text; });
        stat.textContent = `Ready. Last run took ${((performance.now() - t0) / 1000).toFixed(1)} s.`;
      } catch (err) {
        stat.textContent = 'Python stopped.';
        if (err && err.message) print('err', err.message + '\n');
      } finally {
        busy = false; $('#crun').disabled = $('#crunfile').disabled = false; $('#cstop').disabled = true;
      }
    }
    const py = pythonRunner(config.pyodide || this.pyodide, lib.files);
    return () => py.stop();
  },
};

// Sections (# %% lines), functions with their first docstring line and Example: line, and the module docstring.
function outline(source) {
  const lines = source.split('\n');
  const fns = [];
  let section = '';
  const about = (source.match(/^\s*"""\s*\n?([^\n]+)/) || [])[1] || '';
  lines.forEach((l, i) => {
    const s = l.match(/^# %%\s*(.*?)\s*(\[compendium:[^\]]*\])?\s*$/);
    if (s) section = s[1];
    const m = l.match(/^def (\w+)\s*\(/);
    if (!m) return;
    let end = i + 1;
    while (end < lines.length && !/^\S/.test(lines[end])) end++;
    while (end > i + 1 && !lines[end - 1].trim()) end--;
    const body = lines.slice(i, end).join('\n');
    const doc = (body.match(/"""([\s\S]*?)"""/) || [])[1] || '';
    const summary = doc.trim().split('\n')[0] || '';
    const ex = doc.split('\n').map(x => x.trim()).find(x => x.startsWith('Example:'));
    const example = ex ? ex.slice(8).replace(/\s+#.*$/, '').trim() : '';
    fns.push({ name: m[1], line: i + 1, section, summary, example, code: body });
  });
  return { fns, about: about.trim() };
}

// A small Python highlighter. Returns one <span class="ln"> per line, with Try and Edit buttons on def lines.
function highlight(f, esc, opt = {}) {
  const KW = new Set('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield None True False'.split(' '));
  const BI = new Set('print range len abs min max sum zip enumerate list dict tuple set float int str round sorted isinstance help'.split(' '));
  const re = /("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|[rbfuRBFU]{0,2}"(?:\\.|[^"\\\n])*"?|[rbfuRBFU]{0,2}'(?:\\.|[^'\\\n])*'?)|(#[^\n]*)|(\b\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?j?\b|\.\d+(?:[eE][+-]?\d+)?)|([A-Za-z_]\w*)|(\n)|([^\w\s"'#]+|[ \t]+)/g;
  const byLine = new Map(opt.buttons ? f.fns.map(d => [d.line, d]) : []);
  // Compendium buttons: for each line, the sections that link to it.
  const cmpLine = new Map();
  if (opt.buttons && opt.cmp && opt.links) for (const [id, ls] of Object.entries(opt.links)) for (const l of ls) {
    const sec = opt.cmp.sections[id];
    if (l.file === f.name && sec) (cmpLine.get(l.line) || cmpLine.set(l.line, []).get(l.line)).push([id, sec]);
  }
  let html = '', n = 1, prevDef = false, m;
  const open = () => {
    const d = byLine.get(n), c = cmpLine.get(n);
    let acts = d ? `<button data-act="try" data-fn="${esc(d.name)}" title="${esc(d.example || 'Show help')}">Try</button><button data-act="edit" data-fn="${esc(d.name)}">Edit a copy</button>` : '';
    if (c) acts += c.map(([id, [num, title, page]]) => `<button data-act="cmp" class="cmp" data-id="${esc(id)}" title="${esc((num ? num + ' ' : '') + title + ' · p. ' + page)}">${BOOK}${esc(id.startsWith('ex-') ? 'Solved in compendium' : 'Compendium ' + (num || 'p. ' + page))}</button>`).join('');
    return `<span class="ln${d ? ' def' : ''}${c ? ' tag' : ''}" data-n="${n}" id="L${n}">${acts ? `<span class="acts">${acts}</span>` : ''}`;
  };
  html += open();
  // Wrap a token in a span, closing and reopening it at every line break so each line is its own element.
  const tok = (cls, text) => text.split('\n').map((part, i) => {
    let s = '';
    if (i) { n++; s += '</span>' + open(); }
    return s + (part ? (cls ? `<i class="${cls}">${esc(part)}</i>` : esc(part)) : '');
  }).join('');
  while ((m = re.exec(f.source))) {
    const [t, str, com, num, word, nl] = m;
    if (str) html += tok(/^[rbfuRBFU]{0,2}("""|''')/.test(str) ? 'doc' : 'str', str);
    else if (com) html += tok(/^# %%/.test(com) ? 'cell' : 'com', com);
    else if (num) html += tok('num', num);
    else if (word) { html += tok(prevDef ? 'fn' : KW.has(word) ? 'kw' : BI.has(word) ? 'bi' : '', word); prevDef = word === 'def' || word === 'class'; continue; }
    else if (nl) html += tok('', nl);
    else html += tok('', t);
    if (!/^[ \t]+$/.test(t)) prevDef = false;
  }
  return `<pre><code>${html}</span></code></pre>`;
}

const BOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/></svg>';

// The code for a compendium section: its own links, else those of the numbered section it belongs to.
FEATURES.code.linksFor = (lib, cmp, id) => {
  if (!lib || !lib.links) return [];
  if (lib.links[id]) return lib.links[id];
  if (!cmp || id.startsWith('ex-')) return [];
  let parent = null;
  for (const [k, [n]] of Object.entries(cmp.sections)) { if (k === id) break; if (n && n.includes('.')) parent = k; }
  return (parent && lib.links[parent]) || [];
};

// The lines that belong to a link: a `# %%` section up to the next one, or a worked example up to the next heading.
function snippetRange(source, line) {
  const lines = source.split('\n'), start = line - 1;
  const isSec = /^# %%/.test(lines[start]);
  let end = start + 1;
  for (; end < lines.length; end++) {
    const l = lines[end];
    if (isSec ? /^# %%|^if __name__/.test(l) : /^\s*print\(\s*f?['"](\\n)*\s*---/.test(l)) break;
  }
  while (end > start + 1 && !lines[end - 1].trim()) end--;
  return [line, end];
}

// The address of the code at a line, for a course: its Code tab, or else the code view of its Solver tab
// (empty when the course has neither).
FEATURES.code.href = (course, file, line) => {
  let i = course.features.findIndex(f => f.type === 'code');
  if (i < 0) i = course.features.findIndex(f => f.type === 'solver' && f.library);
  if (i < 0) return '';
  const f = course.features[i], id = f.id || f.type + (i ? i + 1 : '');
  return `#${encodeURIComponent(course.id)}/${encodeURIComponent(id)}/${encodeURIComponent(file)}:${line}`;
};

// A pop-up with a piece of the code, like the compendium's, with a link to the Code tab.
FEATURES.code.open = function (lib, file, line, label, href) {
  const f = lib.files.find(x => x.name === file); if (!f) return;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let d = document.getElementById('code-pop');
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'code-pop';
    d.className = 'cmp-pop code-pop code';
    d.innerHTML = `<div class="bar"><strong></strong><a>Open the whole file to run it</a><button class="btn main" autofocus>Close</button></div><div class="src"></div>`;
    d.querySelector('button').addEventListener('click', () => d.close());
    d.querySelector('a').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    document.body.append(d);
  }
  const [a, b] = snippetRange(f.source, line);
  d.querySelector('strong').textContent = label || file;
  d.querySelector('a').href = href || '#';
  d.querySelector('a').hidden = !href;
  const src = d.querySelector('.src');
  src.innerHTML = highlight({ ...f, fns: [] }, esc);
  src.querySelectorAll('.ln').forEach(x => { const n = +x.dataset.n; if (n < a || n > b) x.remove(); else x.removeAttribute('id'); });
  d.showModal();
  src.scrollTop = 0;
};

function download(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// A .zip file without compression (enough for a few hundred kB of text), so no library is needed.
function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = [];
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = b => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const le = (n, size) => { const a = new Uint8Array(size); for (let i = 0; i < size; i++) a[i] = (n >>> (8 * i)) & 255; return a; };
  let offset = 0;
  for (const f of files) {
    const name = enc.encode('physics-code/' + f.name), data = enc.encode(f.source), crc = crc32(data);
    const common = [le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x21, 2), le(crc, 4), le(data.length, 4), le(data.length, 4), le(name.length, 2), le(0, 2)];
    const local = [le(0x04034b50, 4), ...common, name, data];
    dir.push(le(0x02014b50, 4), le(20, 2), ...common, le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(offset, 4), name);
    parts.push(...local);
    offset += local.reduce((s, a) => s + a.length, 0);
  }
  const dirSize = dir.reduce((s, a) => s + a.length, 0);
  return new Blob([...parts, ...dir, le(0x06054b50, 4), le(0, 4), le(files.length, 2), le(files.length, 2), le(dirSize, 4), le(offset, 4), le(0, 2)], { type: 'application/zip' });
}

// Runs Python in a worker with Pyodide (which needs a module worker). The library files are written to /lib and importable.
// run(msg, onOutput, onStatus) resolves when the run is done; stop() ends the worker (a new one starts on the next run).
function pythonRunner(url, files) {
  let worker = null, ready = null, job = null;
  const PY_SETUP = `
import sys, io, os, base64, builtins, ast, traceback, runpy
os.environ['MPLBACKEND'] = 'Agg'
sys.path.insert(0, '/lib')
import warnings
import matplotlib
matplotlib.use('Agg')
warnings.filterwarnings('ignore', category=matplotlib.MatplotlibDeprecationWarning)
import matplotlib.pyplot as plt

def _show(*args, **kwargs):
    # Instead of a window, every open figure becomes a picture in the output.
    for num in plt.get_fignums():
        buf = io.BytesIO()
        plt.figure(num).savefig(buf, format='png', dpi=100, bbox_inches='tight')
        sys.stdout.flush()
        _post_image(base64.b64encode(buf.getvalue()).decode())
    plt.close('all')
plt.show = _show
builtins.display = print   # the course notebooks use display()

NS = {'__name__': '__console__'}
exec('from physics import *', NS)

def _plain(v):
    # numpy numbers print as np.float64(...); show them as plain numbers.
    if hasattr(v, 'item') and getattr(v, 'shape', None) == ():
        return v.item()
    if isinstance(v, tuple):
        return tuple(_plain(x) for x in v)
    if isinstance(v, list):
        return [_plain(x) for x in v]
    if isinstance(v, dict):
        return {k: _plain(x) for k, x in v.items()}
    return v

def _pretty(v):
    v = _plain(v)
    return v if isinstance(v, str) else repr(v)

def _run(src):
    try:
        tree = ast.parse(src, '<console>')
        last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
        exec(compile(tree, '<console>', 'exec'), NS)
        if last is not None:
            value = eval(compile(ast.Expression(last.value), '<console>', 'eval'), NS)
            if value is not None:
                print(_pretty(value))
    except BaseException:
        kind, err, tb = sys.exc_info()
        traceback.print_exception(kind, err, tb.tb_next)   # leave out this helper's own line
    finally:
        sys.stdout.flush(); sys.stderr.flush()
        _show()

def _runfile(name):
    try:
        runpy.run_path('/lib/' + name, run_name='__main__')
    except BaseException:
        traceback.print_exc()
    finally:
        sys.stdout.flush(); sys.stderr.flush()
        _show()
`;
  const WORKER = `
let py, sources = {};
self.onmessage = async ({ data: m }) => {
  try {
    if (m.type === 'init') {
      self.postMessage({ type: 'status', text: 'Downloading Python…' });
      const { loadPyodide } = await import(m.url + 'pyodide.mjs');
      py = await loadPyodide({ indexURL: m.url });
      self.postMessage({ type: 'status', text: 'Loading numpy, scipy, sympy, matplotlib, uncertainties…' });
      await py.loadPackage(['numpy', 'scipy', 'sympy', 'matplotlib', 'uncertainties'], { messageCallback: () => {} });
      py.FS.mkdirTree('/lib');
      for (const f of m.files) { py.FS.writeFile('/lib/' + f.name, f.source); sources[f.name] = f.source; }
      py.setStdout({ batched: t => self.postMessage({ type: 'out', text: t + '\\n' }) });
      py.setStderr({ batched: t => self.postMessage({ type: 'err', text: t + '\\n' }) });
      py.globals.set('_post_image', d => self.postMessage({ type: 'img', data: d }));
      self.postMessage({ type: 'status', text: 'Importing the library…' });
      await py.runPythonAsync(m.setup);
      self.postMessage({ type: 'ready' });
    } else {
      const code = m.type === 'run' ? m.code : '';
      if (code) await py.loadPackagesFromImports(code, { messageCallback: () => {} });
      // pandas is only loaded for code that needs it: the console's, or the library file being run.
      const text = code || (sources[m.name] || '');
      if (/read_csv|read_table|save_table|pandas/.test(text)) await py.loadPackage('pandas', { messageCallback: () => {} });
      const fn = py.globals.get(m.type === 'run' ? '_run' : '_runfile');
      fn(m.type === 'run' ? code : m.name);
      fn.destroy();
      self.postMessage({ type: 'done' });
    }
  } catch (e) {
    self.postMessage({ type: 'fail', text: String(e && e.message || e) });
  }
};`;
  function start(onStatus) {
    // A module worker from a data: address: this also works when index.html is opened straight from a folder.
    worker = new Worker('data:text/javascript;charset=utf-8,' + encodeURIComponent(WORKER), { type: 'module' });
    ready = new Promise((ok, fail) => {
      worker.onmessage = ({ data: m }) => {
        if (m.type === 'status') onStatus(m.text);
        else if (m.type === 'ready') ok();
        else if (m.type === 'fail') fail(new Error('Python could not start: ' + m.text + '\nCheck the internet connection; the first run downloads Python.'));
        else job && job(m);
      };
      worker.onerror = e => fail(new Error('Python could not start: ' + (e.message || 'the worker failed') + '\nCheck the internet connection; the first run downloads Python.'));
    });
    worker.postMessage({ type: 'init', url, files, setup: PY_SETUP });
    ready.catch(() => stop());
  }
  function stop() {
    if (worker) worker.terminate();
    worker = null; ready = null;
    if (job) job({ type: 'stopped' });
  }
  return {
    async run(msg, onOutput, onStatus) {
      if (!worker) start(onStatus);
      const w = worker;
      try { await ready; } catch (e) { onStatus('Python could not start.'); throw e; }
      onStatus('Running…');
      return new Promise((ok, fail) => {
        job = m => {
          if (m.type === 'out' || m.type === 'err' || m.type === 'img') onOutput(m.type, m.text ?? m.data);
          else if (m.type === 'done') { job = null; ok(); }
          else if (m.type === 'fail') { job = null; fail(new Error(m.text)); }
          else if (m.type === 'stopped') { job = null; fail(new Error('')); }
        };
        w.postMessage(msg);
      });
    },
    stop,
  };
}
