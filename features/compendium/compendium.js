// Compendium: a course's PDF compendium, with its contents beside it.
// Settings in courses/courses.js:
//   compendium  Which entry of COMPENDIA to use (the data file sets COMPENDIA['<id>'] = {file, title, sections, cards}).
// Other tools open it at a section with FEATURES.compendium.open(data, sectionId, label), which shows the PDF
// in a pop-up over the page, so you can read and then carry on where you were.
FEATURES.compendium = {
  label: 'Compendium',
  // The browser's own PDF viewer jumps to a heading with #nameddest=<id> (the PDF has a named destination for
  // every heading id). A new frame each time, because changing only the # of a loaded PDF doesn't move it in every browser.
  at: (file, id) => file + (id ? '#nameddest=' + encodeURIComponent(id) : ''),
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
  mount(el, { config, esc }) {
    const data = COMPENDIA[config.compendium];
    if (!data) throw new Error(`No compendium called "${config.compendium}" was loaded. Check "compendium" and "scripts" in courses/courses.js.`);
    const secs = Object.entries(data.sections);
    el.innerHTML = `<div class="cmp">
<nav aria-label="Contents"><div class="head"><h3>Contents</h3><a target="_blank" rel="noopener" href="${esc(data.file)}">Open in a new tab</a></div>
<ol>${secs.filter(([, [n]]) => n).map(([id, [n, t, p]]) =>
      `<li class="${n.includes('.') ? 's' : 'c'}"><button data-id="${esc(id)}"><span>${esc(n)}</span>${esc(t)}<small>${p}</small></button></li>`).join('')}</ol></nav>
<div class="frame"></div></div>`;
    const frame = el.querySelector('.frame');
    const go = id => frame.replaceChildren(this.frame(data.file, id));
    el.querySelector('ol').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      el.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current'));
      b.setAttribute('aria-current', 'true');
      go(b.dataset.id);
    });
    go();
  },
};
