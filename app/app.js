// The app shell: the course menu, the tabs for a course's study tools, and loading the right tool.
// Each tool lives in features/<name>/ and registers itself in FEATURES (see features/README.md).
const FEATURES = {};
const DECKS = {};
const COMPENDIA = {};

(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const LAST = 'ucs:last';
  const loaded = {};
  let cleanup = null, run = 0;

  // Load a classic script once. Classic scripts (not modules) keep index.html working when opened as a file.
  const load = src => loaded[src] ||= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = () => { delete loaded[src]; fail(new Error('Could not load ' + src)); };
    document.head.append(s);
  });

  const store = key => ({
    load() { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
    save(v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} },
  });

  function parseHash() {
    const [c, f] = decodeURIComponent(location.hash.slice(1)).split('/');
    return { c, f };
  }

  function pick() {
    const h = parseHash();
    let last = {};
    try { last = JSON.parse(localStorage.getItem(LAST)) || {}; } catch {}
    const course = COURSES.find(x => x.id === h.c) || COURSES.find(x => x.id === last.c) || COURSES[0];
    const feats = course.features;
    const want = h.c === course.id ? h.f : last.c === course.id ? last.f : undefined;
    const fi = Math.max(0, feats.findIndex((f, i) => featureId(f, i) === want));
    return { course, fi };
  }

  const featureId = (f, i) => f.id || f.type + (i ? i + 1 : '');
  const featureLabel = f => f.label || FEATURES[f.type]?.label || f.type;

  function renderMenu(course) {
    $('course-name').textContent = course.name;
    $('course-code').textContent = course.code;
    $('courses').innerHTML = COURSES.map(c =>
      `<li><a href="#${esc(c.id)}" aria-current="${c.id === course.id}"><span>${esc(c.code)}</span>${esc(c.name)}</a></li>`).join('');
    document.title = course.name + ' · UniCourseStudy';
    const [light, dark] = course.color || [];
    const root = document.documentElement.style;
    if (light) root.setProperty('--bg', `light-dark(${light},${dark || light})`); else root.removeProperty('--bg');
  }

  function renderTabs(course, fi) {
    const feats = course.features;
    $('tabs').hidden = feats.length < 2;
    $('tabs').innerHTML = feats.map((f, i) =>
      `<a href="#${esc(course.id)}/${esc(featureId(f, i))}" aria-current="${i === fi ? 'page' : 'false'}">${esc(featureLabel(f))}</a>`).join('');
  }

  async function show() {
    const { course, fi } = pick();
    const cfg = course.features[fi];
    const id = featureId(cfg, fi);
    try { localStorage.setItem(LAST, JSON.stringify({ c: course.id, f: id })); } catch {}
    renderMenu(course);
    renderTabs(course, fi);
    if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
    const view = $('view'), me = ++run;
    view.innerHTML = '<p class="status">Loading…</p>';
    try {
      if (!cfg) throw new Error('This course has no study tools yet. Add one in courses/courses.js.');
      const feature = FEATURES[cfg.type];
      if (!feature) throw new Error(`There is no study tool called "${cfg.type}". Check courses/courses.js.`);
      for (const src of cfg.scripts || []) await load(src);
      if (me !== run) return;
      view.innerHTML = '';
      cleanup = feature.mount(view, { course, config: cfg, store: store(cfg.storageKey || `ucs:${course.id}:${id}`), esc });
    } catch (e) {
      if (me === run) view.innerHTML = `<p class="status">${esc(e.message)}</p>`;
    }
  }

  // Close the course menu after choosing, and when choosing the course you're already on.
  $('courses').addEventListener('click', e => { if (e.target.closest('a')) $('course-menu').hidePopover?.(); });
  addEventListener('hashchange', show);
  addEventListener('DOMContentLoaded', show);
})();
