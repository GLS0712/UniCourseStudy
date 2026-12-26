// Diagram Studio: sketchpads where you draw the situation from an exam question and the answer is read off the
// drawing (directions of E and B, forces, torques, trajectories, graphs, ...).
// Settings in the course's course.js:
//   diagrams  Which entry of DIAGRAMS to use. The data file sets DIAGRAMS['<id>'] = {panes, html, setup}:
//             panes is a list of [id, name] (one button each), html holds an element with each id, and
//             setup(root, kit) starts the sketchpads and returns {draw, actions}: draw maps a pane id to the
//             function that redraws it, and actions are the functions that the page's buttons and menus name in
//             data-act="..." (click) and data-change="..." (a menu changes). kit.colors() gives the canvas colours.
//             Optional: intro (the text at the top), and open(pane id, text) from setup, which fills in a sketchpad
//             from a fourth part of the address: #<course>/<tab>/<pane id>/<text>.
//   checks    Optional. A script that ends with a list of [name, got, want], run by npm run check only.
// Typing in a field redraws the open sketchpad after a moment. The address #<course>/<tab>/<pane id> opens a
// sketchpad, and the one you used last opens next time.
const DIAGRAMS = {};
FEATURES.diagrams = {
  label: 'Diagram Studio',
  mount(el, { config, store, esc }) {
    const D = DIAGRAMS[config.diagrams];
    if (!D) throw new Error(`No diagram studio called "${config.diagrams}" was loaded. Check "diagrams" and "scripts" in the course's course.js.`);
    const saved = store.load() || {};
    const ids = D.panes.map(p => p[0]);
    const deep = decodeURIComponent(location.hash.slice(1)).split('/').slice(2), fill = deep.slice(1).join('/');

    el.innerHTML = `<div class="dg">
  <div class="dg-head">
    <p>${D.intro || `Draw the situation from the question and read the answer off the drawing. Click the sketchpad to place things,
    or type them in the lists; the exam buttons load a past question. Typing redraws by itself.`}${ids.includes('dg-read') ? ' Not sure where to start with a graph or drawing? <button type="button" class="dg-link" data-goto="dg-read">How to read a figure</button>' : ''}</p>
  </div>
  <div class="dg-tabs" role="tablist" aria-label="Sketchpads">${D.panes.map(([id, name], i) =>
    `<button type="button" role="tab" data-pane="${esc(id)}" aria-controls="${esc(id)}"><span>${i + 1}</span>${esc(name)}</button>`).join('')}</div>
  <div class="dg-panes">${D.html}</div>
  <span class="dg-probe" aria-hidden="true"></span>
</div>`;
    const root = el.querySelector('.dg'), probe = root.querySelector('.dg-probe');

    // Canvas colours: the CSS colours of .dg, worked out for the current light or dark mode.
    const COLORS = { bg: '--dg-canvas', grid: '--dg-grid', axis: '--dg-axis', ink: '--ink', fill: '--dg-fill', accent: '--dg-accent', ok: '--dg-ok', warn: '--dg-warn', err: '--dg-err' };
    const colors = () => {
      const out = {};
      for (const [k, v] of Object.entries(COLORS)) { probe.style.color = `var(${v})`; out[k] = getComputedStyle(probe).color; }
      return out;
    };

    const api = D.setup(root, { colors });
    let active = null;
    const redraw = () => { try { api.draw[active]?.(); } catch (e) { console.warn(e); } };
    const run = names => {
      for (const n of names.split(/\s+/)) {
        if (!api.actions[n]) { console.warn(`Diagram Studio: no action "${n}"`); continue; }
        try { api.actions[n](); } catch (e) { console.warn(e); }
      }
    };

    function show(id) {
      if (!ids.includes(id)) id = ids[0];
      active = id;
      for (const p of ids) {
        const pane = root.querySelector('#' + CSS.escape(p));
        if (pane) pane.hidden = p !== id;
      }
      root.querySelectorAll('.dg-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.pane === id));
      saved.pane = id; store.save(saved);
      redraw();
    }

    let timer = 0;
    const onClick = e => {
      const tab = e.target.closest('.dg-tabs button');
      if (tab) { show(tab.dataset.pane); return; }
      const go = e.target.closest('[data-goto]'); // a button that opens another sketchpad
      if (go) { show(go.dataset.goto); root.scrollIntoView({ block: 'start' }); return; }
      const b = e.target.closest('[data-act]');
      if (b) run(b.dataset.act);
    };
    const onChange = e => {
      const t = e.target.closest('[data-change]');
      if (t) { clearTimeout(timer); run(t.dataset.change); }
    };
    const onInput = e => {
      if (!e.target.matches('input, textarea')) return;
      clearTimeout(timer); timer = setTimeout(redraw, 250);
    };
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('input', onInput);

    // Redraw when the sketchpad changes width (window, zoom, full width) or light/dark mode changes.
    let lastW = 0, frame = 0;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      if (w === lastW) return;
      lastW = w; cancelAnimationFrame(frame); frame = requestAnimationFrame(redraw);
    });
    ro.observe(root);
    const dark = matchMedia('(prefers-color-scheme: dark)');
    dark.addEventListener('change', redraw);

    if (fill && ids.includes(deep[0])) { try { api.open?.(deep[0], fill); } catch (e) { console.warn(e); } }
    show(ids.includes(deep[0]) ? deep[0] : saved.pane);

    return () => {
      clearTimeout(timer); cancelAnimationFrame(frame);
      ro.disconnect(); dark.removeEventListener('change', redraw);
    };
  },
};
