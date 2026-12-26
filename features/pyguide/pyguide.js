// Code guide: look up a function or a recipe, with an example and what it prints. Physics uses it for NumPy and SymPy,
// and Functional programming for F#.
// Settings in the course's course.js:
//   guide       Which entry of PYGUIDES to use. The data file sets PYGUIDES['<id>'] = {files, groups}, and is made from
//               the .py files in the folder of the same name by `npm run build-pyguide` (the format is explained in
//               scripts/build-pyguide.py). The outputs are saved in it, so nothing here needs Python or internet.
//               With language: 'fsharp' the examples are F#, made from .fsx files by `npm run build-fsguide -- <course>`
//               (scripts/build-fsguide.mjs). They also have `sig`, the types of the functions, and can be downloaded.
//   placeholder Optional: the example text in the search field.
//   compendium  Optional: the COMPENDIA entry for `cmp:` links.
//   library     Optional: the CODELIBS entry for `code:` links.
// The address #<course>/<tab>/<entry id> opens an entry.
const PYGUIDES = {};

// The search: every word of the query counts, rare words most, and a word in a title counts more than one in the code.
const PyGuideSearch = (() => {
  const SKIP = new Set('a an and are as at be by can do does for from get how i in is it my of on or the this to use what when which with you en er et den det der de jeg hvad hvordan kan med og på som til af'.split(' '));
  const words = s => String(s || '').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  // One letter wrong, missing, extra or swapped with its neighbour.
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, x = a.length, y = b.length;
    while (i < x && i < y && a[i] === b[i]) i++;
    while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
    return x - i <= 1 && y - i <= 1 || (x - i === 2 && y - i === 2 && a[i] === b[i + 1] && a[i + 1] === b[i]);
  }
  function match(q, w) {
    if (q === w) return 1;
    if (q.length > 2 && w.startsWith(q)) return 0.8;
    if (w.length > 3 && q.startsWith(w)) return 0.6;
    return q.length > 4 && w.length > 4 && near(q, w) ? 0.5 : 0;
  }
  function index(entries) {
    const docs = entries.map(e => ({
      e, fields: [[5, e.title], [4, e.fn], [3, e.words], [2, e.for], [1.5, e.msg], [0.7, e.note.join(' ')], [0.5, e.code]]
        .map(([k, s]) => [k, [...new Set(words(s))]]),
    }));
    return query => {
      let q = [...new Set(words(query))];
      // Only signs, such as |> or ::, are looked up as they are written.
      if (!q.length && query.trim()) return entries.filter(e => `${e.title} ${e.fn} ${e.code}`.includes(query.trim()));
      if (q.some(w => !SKIP.has(w))) q = q.filter(w => !SKIP.has(w));
      const score = new Map();
      for (const w of q) {
        const hits = docs.map(d => [d, Math.max(...d.fields.map(([k, ws]) => k * Math.max(0, ...ws.map(x => match(w, x)))))]).filter(h => h[1] > 0);
        const rare = Math.log(1 + docs.length / (hits.length || 1));
        for (const [d, s] of hits) score.set(d.e, (score.get(d.e) || 0) + s * rare);
      }
      const all = [...score].sort((a, b) => b[1] - a[1]);
      return all.filter(h => h[1] > 0.3 * all[0][1]).map(h => h[0]);
    };
  }
  return { index };
})();

FEATURES.pyguide = {
  label: 'Python guide',

  mount(el, { course, config, store, esc }) {
    const G = PYGUIDES[config.guide];
    if (!G) throw new Error(`No code guide called "${config.guide}" was loaded. Check "guide" and "scripts" in the course's course.js.`);
    const fsharp = G.language === 'fsharp', colour = fsharp ? fsColour : pyColour;
    const CMP = config.compendium && COMPENDIA[config.compendium], LIB = config.library && CODELIBS[config.library];
    const tab = config.id || config.type, home = `#${course.id}/${tab}`;
    const entries = G.groups.flatMap((g, i) => g.items.map(e => ({ ...e, group: i })));
    const byId = Object.fromEntries(entries.map(e => [e.id, e]));
    const find = PyGuideSearch.index(entries);
    const saved = store.load() || {};
    const deep = decodeURIComponent(location.hash).split('/')[2];
    let group = byId[deep]?.group ?? (saved.group === 'all' || G.groups[saved.group] ? saved.group : 0);

    el.innerHTML = `<div class="pg${fsharp ? ' pg-fs' : ''}">
<aside>
  <label for="pg-q">Search the guide</label>
  <input type="search" id="pg-q" placeholder="${esc(config.placeholder || 'slope, np.std, usikkerhed')}" autocomplete="off" spellcheck="false">
  <nav aria-label="Contents"></nav>
</aside>
<section class="pg-out" aria-live="polite"></section>
</div>`;
    const input = el.querySelector('#pg-q'), nav = el.querySelector('nav'), out = el.querySelector('.pg-out');

    function renderNav() {
      let part = '';
      const on = input.value.trim() ? null : group;
      nav.innerHTML = G.groups.map((g, i) => {
        const head = g.part !== part ? `<h3>${esc(part = g.part)}</h3>` : '';
        const title = g.title.replace(/^(NumPy|SymPy|SciPy): /, '').replace(/^./, c => c.toUpperCase());
        return `${head}<button data-group="${i}" aria-current="${i === on}">${esc(title)}</button>`;
      }).join('') + `<button class="pg-all" data-group="all" aria-current="${on === 'all'}">Show everything on one page</button>`
        + (fsharp ? '<button class="pg-all" data-download="1">Download everything as one .fsx file</button>' : '');
    }

    const prose = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
    const code = src => `<pre tabindex="0">${colour(src, esc)}</pre>`;
    const links = e => [
      ...(e.see || '').split(' ').filter(Boolean).map(s => {
        const [kind, a, b] = s.split(':');
        if (kind === 'cmp') return CMP?.sections[a] ? `<button data-cmp="${esc(a)}">Compendium: ${esc(CMP.sections[a][1])}</button>` : '';
        if (kind === 'code') return LIB?.files.some(f => f.name === a) ? `<button data-file="${esc(a)}" data-fn="${esc(b || '')}">Python code: ${esc(b || a)}</button>` : '';
        return byId[s] ? `<a href="${home}/${s}" data-id="${s}">${esc(byId[s].title)}</a>` : '';
      }),
      ...e.link.map(s => { const i = s.indexOf(' '); return `<a href="#${course.id}/${esc(s.slice(0, i))}">${esc(s.slice(i + 1))}</a>`; }),
    ].join('');
    const entry = e => `<article id="pg-${e.id}" tabindex="-1">
<h3>${esc(e.title)}</h3>
${e.fn ? `<p class="pg-fn"><code>${esc(e.fn)}</code></p>` : ''}
<p>${prose(e.for)}</p>
${e.bad ? `<div class="pg-ex"><div><h4>Gives the error</h4>${code(e.bad)}</div><div><h4>Message</h4><pre class="pg-err" tabindex="0">${esc(e.msg)}</pre></div></div>` : ''}
<div class="pg-ex"><div><h4>${e.bad ? 'Works' : 'Example'}<button data-copy="${e.id}">Copy</button></h4>${code(e.code)}</div>
<div>${e.sig ? `<h4>Types</h4><pre class="pg-res" tabindex="0">${esc(e.sig)}</pre>` : ''}<h4>Output</h4>${e.out ? `<pre class="pg-res" tabindex="0">${esc(e.out)}</pre>` : ''}${(e.img || []).map(d => `<img src="data:image/png;base64,${d}" alt="The plot this example draws">`).join('')}</div></div>
${e.note.length ? `<ul class="pg-notes">${e.note.map(n => `<li>${prose(n)}</li>`).join('')}</ul>` : ''}
<p class="pg-links">${links(e)}</p>
</article>`;

    function render() {
      const q = input.value.trim();
      renderNav();
      if (q) {
        const hits = find(q), shown = hits.slice(0, 12);
        out.innerHTML = hits.length
          ? `<h2>${hits.length === 1 ? '1 match' : `${hits.length} matches`}</h2>${hits.length > 1 ? `<p class="pg-links">${shown.map(e => `<a href="${home}/${e.id}" data-jump="${e.id}">${esc(e.title)}</a>`).join('')}</p>` : ''}${shown.map(entry).join('')}`
          : `<h2>Nothing found</h2><p>Try one word for what you want to do, such as ${fsharp ? '“reverse”, “tree” or “tail”' : '“slope”, “area” or “solve”'}, or pick a topic in the contents.</p>`;
      } else {
        const gs = group === 'all' ? G.groups : [G.groups[group]];
        out.innerHTML = gs.map(g => `<h2>${esc(g.title)}</h2>${g.items.map(entry).join('')}`).join('');
      }
    }
    function show(id) {
      const a = out.querySelector('#pg-' + CSS.escape(id));
      if (!a) return;
      a.scrollIntoView({ block: 'start' });
      a.focus({ preventScroll: true });
    }
    function open(id) {
      input.value = '';
      if (group !== 'all') group = byId[id].group;
      store.save({ group });
      render();
      show(id);
    }

    async function copy(text, b) {
      try { await navigator.clipboard.writeText(text); } catch {
        const t = document.createElement('textarea');
        t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
      }
      b.textContent = 'Copied';
      setTimeout(() => { b.textContent = 'Copy'; }, 1500);
    }

    input.addEventListener('input', () => { render(); if (out.getBoundingClientRect().top < 0) out.scrollIntoView(); });
    el.addEventListener('click', ev => {
      const b = ev.target.closest('button,a');
      if (!b) return;
      const d = b.dataset;
      if (d.group) {
        group = d.group === 'all' ? 'all' : +d.group;
        input.value = '';
        store.save({ group });
        history.replaceState(null, '', home);
        render();
        out.scrollIntoView();
      } else if (d.copy) copy(byId[d.copy].code, b);
      else if (d.download) download('fsharp-examples.fsx', new Blob([fsSheet(G)], { type: 'text/plain' }));
      else if (d.jump) { ev.preventDefault(); show(d.jump); }
      else if (d.id) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
        ev.preventDefault();
        history.pushState(null, '', b.getAttribute('href'));
        open(d.id);
      } else if (d.cmp) FEATURES.compendium.open(CMP, d.cmp, b.textContent);
      else if (d.file) {
        const src = LIB.files.find(f => f.name === d.file).source.split('\n');
        const line = d.fn ? src.findIndex(l => l.startsWith(`def ${d.fn}(`)) + 1 || 1 : 1;
        FEATURES.code.open(LIB, d.file, line, `${d.fn || d.file}`, FEATURES.code.href(course, d.file, line));
      }
    });
    const key = ev => {
      if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey || ev.target.closest('input,textarea,select,dialog')) return;
      ev.preventDefault();
      input.focus();
      input.select();
    };
    addEventListener('keydown', key);

    render();
    if (byId[deep]) requestAnimationFrame(() => show(deep));
    return () => removeEventListener('keydown', key);
  },
};

// All F# examples as one script that runs: each is a module of its own, with its answers as comments.
function fsSheet(G) {
  const indent = s => s.replace(/^(?=.)/gm, '  '), comment = s => s.replace(/^/gm, '// ').replace(/ +$/gm, '');
  return G.groups.map(g => `${'/'.repeat(80)}\n// ${g.part}: ${g.title}\n\n` + g.items.map(e => {
    const name = e.id.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());
    // Code in several files can't be inside a module, so it's a comment.
    const code = /^\/\/ file: /m.test(e.code) ? `  let files = "see the comment"\n${indent(comment(e.code))}` : indent(e.code);
    return `// ${e.title}\n${comment(e.for)}\nmodule ${name} =\n${code}\n\n${indent(comment(e.out))}\n`;
  }).join('\n')).join('\n');
}

const pyColour = (src, esc) => codeColour(src, esc, /(#.*)|([fr]?'(?:\\.|[^'\\\n])*'|[fr]?"(?:\\.|[^"\\\n])*")|\b(import|from|as|def|return|for|in|if|else|lambda|print|True|False|None|and|or|not)\b|(?<![\w.])(\d+\.?\d*(?:e[+-]?\d+)?)/g);
// In F#, 'a is a type and 'a' is a character.
const fsColour = (src, esc) => codeColour(src, esc, /(\/\/.*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])')|\b(let|rec|in|and|fun|function|match|with|when|if|then|elif|else|type|of|module|open|val|static|member|override|private|exception|raise|failwith|try|seq|yield!?|true|false|not)(?![\w'])|(?<![\w.'])(\d+(?:\.(?!\.)\d*)?(?:e[+-]?\d+)?[LI]?)(?![\w'])/g);

// Colours for comments, text, keywords and numbers: the four groups of the rule.
function codeColour(src, esc, rule) {
  let html = '', at = 0;
  for (const m of src.matchAll(rule)) {
    const cls = m[1] ? 'com' : m[2] ? 'str' : m[3] ? 'kw' : 'num';
    html += `${esc(src.slice(at, m.index))}<i class="${cls}">${esc(m[0])}</i>`;
    at = m.index + m[0].length;
  }
  return html + esc(src.slice(at));
}
