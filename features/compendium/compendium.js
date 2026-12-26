// Compendium: a course's PDF compendium, with its contents beside it.
// Settings in the course's course.js:
//   compendium  Which entry of COMPENDIA to use (the data file sets COMPENDIA['<id>'] = {file, title, sections, cards}).
//   arrays      Optional: { at: address of the Solver's Data arrays calculator, sections: [section ids about fits] }. The
//               search then offers it for a question with np.array in it, and below those sections.
//   library     Optional: which entry of CODELIBS to link to. Sections that have Python code then get a code button
//               in the contents, which shows that code in a pop-up.
// If the data file also has search data (COMPENDIA['<id>'].search, from scripts/compendium/search-index.mjs),
// a search bar above the PDF suggests sections as you type (features/compendium/search.js ranks them).
// Other tools open it at a section with FEATURES.compendium.open(data, sectionId, label), which shows the PDF
// in a pop-up over the page, so you can read and then carry on where you were.
FEATURES.compendium = {
  label: 'Compendium',
  // The browser's own PDF viewer jumps to a heading with #nameddest=<id> (the PDF has a named destination for
  // every heading id). A new frame each time, because changing only the # of a loaded PDF doesn't move it in every browser.
  // zoom=page-width (Firefox) and view=FitH (Chrome, Edge) open the PDF scaled to the frame's width, so it fills the space.
  at: (file, id) => file + '#zoom=page-width&view=FitH' + (id ? '&nameddest=' + encodeURIComponent(id) : ''),
  // "Open in a new tab" goes to viewer.html, which shows the PDF in a frame: opening the PDF file itself in a tab makes
  // Firefox ask whether to save it when the app runs from files on disk.
  tab: (file, id, title) => 'features/compendium/viewer.html#' + new URLSearchParams({ file, ...(id ? { at: id } : {}), ...(title ? { title } : {}) }),
  // The PDF at a heading, in the app's own viewer (features/compendium/pdfview.js), whose links to the app work in every
  // browser; the element's .view.go(id) jumps to another heading. Without that viewer, the browser's own in a frame.
  frame(file, id) {
    const native = () => {
      const f = document.createElement('iframe');
      f.src = this.at(file, id);
      f.title = 'Compendium';
      return f;
    };
    if (typeof PdfView == 'undefined') return native();
    const d = document.createElement('div');
    d.className = 'pdfv-host';
    d.view = PdfView.mount(d, { file, at: id, fallback: native });
    return d;
  },
  open(data, id, label) {
    let d = document.getElementById('cmp-pop');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'cmp-pop';
      d.className = 'cmp-pop';
      d.innerHTML = `<div class="bar"><strong></strong><a target="_blank" rel="noopener">Open in a new tab</a><button class="btn main" autofocus>Close</button></div><div class="frame"></div>`;
      d.querySelector('button').addEventListener('click', () => d.close());
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
      d.addEventListener('close', () => { d.querySelector('.frame').innerHTML = ''; });
      // A link in the PDF to another part of the app (the "Solver:" links under the formulas) changes the address:
      // close the pop-up, so the page it opened is not hidden behind it.
      addEventListener('hashchange', () => { if (d.open) d.close(); });
      document.body.append(d);
    }
    d.querySelector('strong').textContent = label || data.title;
    d.querySelector('a').href = this.tab(data.file, id, label || data.title);
    d.querySelector('.frame').replaceChildren(this.frame(data.file, id));
    d.showModal();
  },
  mount(el, { course, config, esc }) {
    const data = COMPENDIA[config.compendium];
    if (!data) throw new Error(`No compendium called "${config.compendium}" was loaded. Check "compendium" and "scripts" in the course's course.js.`);
    if (!data.file) { el.innerHTML = `<p class="status">No compendium for ${esc(course.name)} yet.</p>`; return; }
    const secs = Object.entries(data.sections);
    const LIB = config.library && typeof CODELIBS != 'undefined' ? CODELIBS[config.library] : null;
    const code = id => LIB && LIB.links[id] ? LIB.links[id] : [];
    const CODE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>';
    const SEARCH_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
    el.innerHTML = (data.search && typeof CMP_SEARCH != 'undefined' ? `<div class="cmp-find" role="search">
<label for="cmp-q" class="ic">${SEARCH_IC}<span class="vh">Search the compendium</span></label>
<input id="cmp-q" type="search" autocomplete="off" spellcheck="false" placeholder="Search the compendium: a topic, a formula or a question, in English or Danish" role="combobox" aria-expanded="false" aria-controls="cmp-hits" aria-autocomplete="list">
<kbd title="Press / to search">/</kbd>
<ol id="cmp-hits" role="listbox" aria-label="Suggested sections" hidden></ol></div>` : '') + `<div class="cmp">
<nav aria-label="Contents"><div class="head"><h3>Contents</h3><a target="_blank" rel="noopener" href="${esc(this.tab(data.file, null, data.title))}">Open in a new tab</a><button class="tog" aria-expanded="true" title="Hide the contents, to give the PDF more room"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>
<ol>${secs.filter(([, [n]]) => n).map(([id, [n, t, p]]) =>
      `<li class="${n.includes('.') ? 's' : 'c'}"><button data-id="${esc(id)}"><span>${esc(n)}</span>${esc(t)}<small>${p}</small></button>${code(id).length ? `<button class="cd" data-code="${esc(id)}" title="Python code: ${esc(code(id).map(l => l.file + ' › ' + l.title).join(', '))}" aria-label="Python code for ${esc(n)} ${esc(t)}">${CODE_IC}</button>` : ''}</li>`).join('')}</ol></nav>
<div class="frame"></div></div>`;
    // Hide or show the contents beside the PDF; remembered for next time.
    const box = el.querySelector('.cmp'), tog = el.querySelector('.tog'), KEY = 'ucs:cmp-closed';
    const setClosed = c => {
      box.classList.toggle('closed', c);
      tog.setAttribute('aria-expanded', !c);
      tog.title = c ? 'Show the contents' : 'Hide the contents, to give the PDF more room';
      try { localStorage.setItem(KEY, c ? '1' : ''); } catch {}
    };
    let closed = false; try { closed = !!localStorage.getItem(KEY); } catch {}
    setClosed(closed);
    tog.addEventListener('click', () => setClosed(!box.classList.contains('closed')));
    const frame = el.querySelector('.frame');
    // Show a section, and let "Open in a new tab" open the PDF there too.
    const newTab = el.querySelector('.head a');
    const go = id => {
      const cur = frame.firstElementChild;
      if (id && cur?.view) cur.view.go(id); else frame.replaceChildren(this.frame(data.file, id));
      newTab.href = this.tab(data.file, id, data.title);
    };
    el.querySelector('.cmp nav ol').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.code) {
        const l = code(b.dataset.code)[0], sec = data.sections[b.dataset.code];
        FEATURES.code.open(LIB, l.file, l.line, `Code for ${sec[0]} ${sec[1]} · ${l.file}`, FEATURES.code.href(course, l.file, l.line));
        return;
      }
      el.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current'));
      b.setAttribute('aria-current', 'true');
      go(b.dataset.id);
    });
    go();
    if (el.querySelector('.cmp-find')) return this.search(el, data, esc, config.arrays, id => {
      // Show it in the PDF, and mark it (or the numbered section it's in) in the contents.
      go(id);
      const ps = [id, ...this.index(data).parents[id].slice().reverse()];
      const b = ps.map(p => el.querySelector(`ol button[data-id="${CSS.escape(p)}"]`)).find(Boolean);
      el.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current'));
      if (b) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest' }); }
    });
  },
  // The search index of a compendium, built the first time it's needed.
  index(data) { return data._index ||= CMP_SEARCH.create(data); },
  // The search bar: suggestions as you type, best first. Arrow keys move, Enter opens, Escape closes; / focuses it.
  search(el, data, esc, arrays, open) {
    const box = el.querySelector('.cmp-find'), q = box.querySelector('input'), list = box.querySelector('ol');
    let hits = [], active = 0, timer = 0;
    // The words of a text that matched, highlighted.
    const mark = (text, terms) => text.split(/([\p{L}\p{N}]+)/u).map((w, i) => i % 2 && this.index(data).marks(w, terms) ? `<mark>${esc(w)}</mark>` : esc(w)).join('');
    const show = () => {
      const has = hits.length > 0 || q.value.trim().length > 0;
      list.hidden = !has; q.setAttribute('aria-expanded', has);
      list.querySelectorAll('li').forEach((li, i) => li.setAttribute('aria-selected', i === active));
      const cur = list.children[active];
      if (cur && cur.id) { q.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); } else q.removeAttribute('aria-activedescendant');
    };
    const run = () => {
      const text = q.value;
      if (!text.trim()) { hits = []; list.innerHTML = ''; show(); return; }
      const ix = this.index(data);
      hits = ix.find(text, 6);
      active = 0;
      // Data in the question, or a section about fits among the best: offer the Solver's Data arrays too.
      const cols = arrays && typeof DataArrays != 'undefined' && /\[/.test(text) ? DataArrays.read(text).cols.filter(c => c.vals.length > 1) : [];
      const tool = cols.length ? 'first' : arrays && hits.slice(0, 2).some(h => arrays.sections.includes(h.id)) ? 'last' : '';
      if (tool) hits[tool === 'first' ? 'unshift' : 'push']({ arrays: cols.length ? text : '', cols });
      list.innerHTML = hits.length ? hits.map((h, i) => {
        if (h.cols) return `<li role="option" id="cmp-hit-${i}" data-id="arrays"><span class="n">[ ]</span><span class="t"><b>Solver: Data arrays</b><small class="snip">${h.cols.length ? `Calculate with ${h.cols.map(c => esc(c.name || 'the array')).join(' and ')}: exponent, slope, constant or a value for every row` : 'Put in your own measurements to find an exponent, a slope or a constant'}</small></span></li>`;
        const [n, , p] = data.sections[h.id];
        const path = ix.parents[h.id].map(x => { const [pn] = data.sections[x]; return (pn ? pn + ' ' : '') + ix.title(x); }).join(' › ');
        const snip = ix.snippet(h.id, h.terms);
        return `<li role="option" id="cmp-hit-${i}" data-id="${esc(h.id)}"><span class="n">${esc(n || '')}</span><span class="t"><b>${mark(ix.title(h.id), h.terms)}</b>${path ? `<small class="path">${esc(path)}</small>` : ''}${snip ? `<small class="snip">${mark(snip, h.terms)}</small>` : ''}</span><small class="p">p. ${p}</small></li>`;
      }).join('') : '<li class="none">Nothing in the compendium matches that. Try other words, or the Danish or English term.</li>';
      show();
    };
    const choose = i => {
      const h = hits[i]; if (!h) return;
      list.hidden = true; q.setAttribute('aria-expanded', 'false');
      if (h.cols) { if (h.arrays) DataArrays.inbox = h.arrays; location.hash = arrays.at; return; }
      open(h.id);
    };
    q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 60); });
    q.addEventListener('focus', () => { if (q.value.trim()) { run(); } });
    q.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (list.hidden) { run(); } else if (hits.length) active = (active + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length;
        show(); e.preventDefault();
      } else if (e.key === 'Enter') { clearTimeout(timer); if (list.hidden || !hits.length) run(); choose(active); e.preventDefault(); }
      else if (e.key === 'Escape') { if (!list.hidden) { list.hidden = true; q.setAttribute('aria-expanded', 'false'); e.preventDefault(); e.stopPropagation(); } }
    });
    // mousedown, so the choice is made before the input loses focus.
    list.addEventListener('mousedown', e => { const li = e.target.closest('li[data-id]'); if (!li) return; e.preventDefault(); choose([...list.children].indexOf(li)); });
    list.addEventListener('mousemove', e => { const li = e.target.closest('li[data-id]'); if (!li) return; const i = [...list.children].indexOf(li); if (i !== active) { active = i; show(); } });
    q.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== q) { list.hidden = true; q.setAttribute('aria-expanded', 'false'); } }, 100));
    // / anywhere on the page (outside a text box) jumps to the search.
    const key = e => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,[contenteditable]')) return;
      e.preventDefault(); q.focus(); q.select();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  },
};
