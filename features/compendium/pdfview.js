// The compendium PDF in the app's own viewer (pdf.js, in features/compendium/pdfjs/) instead of the browser's.
// Why: the "Solver:" links in the PDF must open the app, and the browsers' own viewers don't all follow a link from a
// PDF on disk to another file (Firefox doesn't). Here the app turns those links into ordinary links to the app, so
// they work in every browser, offline. Links inside the PDF (the contents, "see section ...") work as before.
// The PDF's bytes come from a script next to it (compendium.pdf -> compendium-pdf.js, which sets PDF_DATA[file] to
// the PDF in base64; written by the compendium build), because a page opened from files on disk may load a script
// but not read another file. pdf.js runs in the page (no worker), for the same reason.
//
// PdfView.mount(el, { root, file, at }) shows the PDF in el and returns { go(id) }, which jumps to a heading (a named
// destination of the PDF). root is the way from the current page to the app's folder ('' for index.html), file the
// PDF's path from there, at an optional heading to open at. If pdf.js can't start, el gets the browser's viewer.
var PDF_DATA = window.PDF_DATA || {};
const PdfView = (() => {
  // Where the PDF says it is while pdf.js reads it, so its links (../../index.html#...) come out as BASE + 'index.html#...'.
  const BASE = 'https://app.invalid/';
  const loaded = {};
  const load = src => loaded[src] ||= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; fail(new Error('Could not load ' + src)); };
    document.head.append(s);
  });
  const css = href => {
    if ([...document.querySelectorAll('link[rel=stylesheet]')].some(l => l.getAttribute('href') === href)) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; document.head.append(l);
  };
  // One parsed document per PDF, shared by every viewer of it.
  const docs = {};
  function open(root, file) {
    return docs[file] ||= (async () => {
      const lib = root + 'features/compendium/pdfjs/';
      css(lib + 'pdf_viewer.css');
      // The worker script loaded as a plain script makes pdf.js work in the page.
      await load(lib + 'pdf.min.js');
      await load(lib + 'pdf.worker.min.js');
      await load(lib + 'pdf_viewer.min.js');
      pdfjsLib.GlobalWorkerOptions.workerSrc = lib + 'pdf.worker.min.js';
      await load(root + file.replace(/\.pdf$/i, '-pdf.js'));
      const b64 = PDF_DATA[file];
      if (!b64) throw new Error('No PDF data for ' + file);
      const bin = atob(b64), data = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) data[i] = bin.charCodeAt(i);
      return pdfjsLib.getDocument({ data, docBaseUrl: BASE + file, isEvalSupported: false }).promise;
    })().catch(e => { delete docs[file]; throw e; });
  }

  function mount(el, { root = '', file, at, fallback }) {
    el.classList.add('pdfv');
    el.innerHTML = `<div class="pdfv-bar"><button type="button" data-z="out" title="Zoom out" aria-label="Zoom out">−</button><button type="button" data-z="fit" title="Fit the page to the width" aria-pressed="true">Fit width</button><button type="button" data-z="in" title="Zoom in" aria-label="Zoom in">+</button><span class="pdfv-pg" aria-live="polite"></span><a class="pdfv-file" target="_blank" rel="noopener" title="The PDF file itself, to download or open in another program">PDF file</a></div>
<div class="pdfv-box"><div class="pdfv-scroll" tabindex="0"><div class="pdfViewer"></div></div><p class="pdfv-wait">Opening the compendium…</p></div>`;
    el.querySelector('.pdfv-file').href = root + file;
    const scroll = el.querySelector('.pdfv-scroll'), inner = el.querySelector('.pdfViewer'), pg = el.querySelector('.pdfv-pg'), fitBtn = el.querySelector('[data-z=fit]');
    let viewer = null, link = null, pending = at, fit = true, ready = false;
    const go = id => { if (!id) return; if (ready) link.goToDestination(id); else pending = id; };
    const setFit = on => { fit = on; fitBtn.setAttribute('aria-pressed', String(on)); };
    // Links to the app: from the made-up address to the real one, next to this page.
    const fixLinks = () => inner.querySelectorAll(`.annotationLayer a[href^="${BASE}"]`).forEach(a => {
      a.href = root + a.getAttribute('href').slice(BASE.length);
      a.removeAttribute('target');
      a.title = 'Open in the Solver';
    });
    open(root, file).then(doc => {
      const { EventBus, PDFLinkService, PDFViewer } = pdfjsViewer;
      const eventBus = new EventBus();
      link = new PDFLinkService({ eventBus });
      viewer = new PDFViewer({ container: scroll, viewer: inner, eventBus, linkService: link });
      link.setViewer(viewer);
      eventBus.on('pagesinit', () => {
        viewer.currentScaleValue = 'page-width';
        ready = true;
        el.querySelector('.pdfv-wait')?.remove();
        // After the first layout, so the jump isn't undone by the new scale.
        requestAnimationFrame(() => { if (pending) { const id = pending; pending = null; link.goToDestination(id); } });
      });
      eventBus.on('pagechanging', e => { pg.textContent = `Page ${e.pageNumber} / ${viewer.pagesCount}`; });
      eventBus.on('annotationlayerrendered', fixLinks);
      viewer.setDocument(doc);
      link.setDocument(doc, null);
      pg.textContent = `Page 1 / ${doc.numPages}`;
      // Keep "Fit width" when the box changes size (window, contents hidden, pop-up).
      new ResizeObserver(() => { if (fit && viewer.pagesCount && scroll.clientWidth) viewer.currentScaleValue = 'page-width'; }).observe(scroll);
    }).catch(err => {
      console.warn('Compendium viewer:', err);
      if (fallback) el.replaceChildren(fallback());
      else el.querySelector('.pdfv-wait').textContent = 'The compendium could not be shown: ' + err.message;
    });
    el.querySelector('.pdfv-bar').addEventListener('click', e => {
      const b = e.target.closest('button[data-z]'); if (!b || !viewer?.pagesCount) return;
      if (b.dataset.z === 'fit') { setFit(true); viewer.currentScaleValue = 'page-width'; return; }
      setFit(false);
      viewer.currentScale = Math.min(4, Math.max(0.3, viewer.currentScale * (b.dataset.z === 'in' ? 1.2 : 1 / 1.2)));
    });
    return { go };
  }
  return { mount };
})();
