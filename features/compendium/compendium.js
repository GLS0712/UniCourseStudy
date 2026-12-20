// Compendium: a course's PDF compendium, with its contents beside it.
// Settings in courses/courses.js:
//   compendium  Which entry of COMPENDIA to use (the data file sets COMPENDIA['<id>'] = {file, title, sections, cards}).
//   library     Optional: which entry of CODELIBS to link to. Sections that have Python code then get a code button
//               in the contents, which shows that code in a pop-up.
// Other tools open it at a section with FEATURES.compendium.open(data, sectionId, label), which shows the PDF
// in a pop-up over the page, so you can read and then carry on where you were.
FEATURES.compendium = {
  label: 'Compendium',
  // The browser's own PDF viewer jumps to a heading with #nameddest=<id> (the PDF has a named destination for
  // every heading id). A new frame each time, because changing only the # of a loaded PDF doesn't move it in every browser.
  // zoom=page-width (Firefox) and view=FitH (Chrome, Edge) open the PDF scaled to the frame's width, so it fills the space.
  at: (file, id) => file + '#zoom=page-width&view=FitH' + (id ? '&nameddest=' + encodeURIComponent(id) : ''),
  frame(file, id) {
    const f = document.createElement('iframe');
    f.src = this.at(file, id);
    f.title = 'Compendium';
    return f;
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
      document.body.append(d);
    }
    d.querySelector('strong').textContent = label || data.title;
    d.querySelector('a').href = this.at(data.file, id);
    d.querySelector('.frame').replaceChildren(this.frame(data.file, id));
    d.showModal();
  },
  mount(el, { course, config, esc }) {
    const data = COMPENDIA[config.compendium];
    if (!data) throw new Error(`No compendium called "${config.compendium}" was loaded. Check "compendium" and "scripts" in courses/courses.js.`);
    const secs = Object.entries(data.sections);
    const LIB = config.library && typeof CODELIBS != 'undefined' ? CODELIBS[config.library] : null;
    const code = id => LIB && LIB.links[id] ? LIB.links[id] : [];
    const CODE_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>';
    el.innerHTML = `<div class="cmp">
<nav aria-label="Contents"><div class="head"><h3>Contents</h3><a target="_blank" rel="noopener" href="${esc(data.file)}">Open in a new tab</a><button class="tog" aria-expanded="true" title="Hide the contents, to give the PDF more room"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button></div>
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
    const go = id => frame.replaceChildren(this.frame(data.file, id));
    el.querySelector('ol').addEventListener('click', e => {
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
  },
};
