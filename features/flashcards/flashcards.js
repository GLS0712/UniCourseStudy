// Flashcards: multiple-choice cards grouped by topic, with progress, a missed pile and stars.
// Settings in courses/courses.js:
//   deck     Which entry of DECKS to use (the deck file sets DECKS['<deck>'] = {...}).
//   images   Folder for card figures: a card with {i: 'e24'} shows <images>e24.png.
FEATURES.flashcards = {
  label: 'Flashcards',
  mount(el, { config, store, esc }) {
    const DECK = DECKS[config.deck];
    if (!DECK) throw new Error(`No flashcard deck called "${config.deck}" was loaded. Check "deck" and "scripts" in courses/courses.js.`);
    const imgBase = config.images || '';

    el.innerHTML = `<div class="fc">
<div class="pick">
  <label>Topic<select id="topic"></select></label>
  <label>From<select id="src"><option value="all">Slides and exams</option><option value="L">Slides</option><option value="E">Past exams</option></select></label>
  <label>Cards<select id="pile"><option value="all">All</option><option value="new">Not answered yet</option><option value="miss">Missed last time</option><option value="star">Starred</option></select></label>
</div>
<section aria-label="Card">
  <div id="card">
    <div id="play">
      <div class="meta"><span id="from"></span><button id="star" aria-pressed="false" aria-label="Star this card"><svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.9 6.3.8-4.6 4.4 1.2 6.4L12 17.3l-5.6 3.2 1.2-6.4L3 9.7l6.3-.8z"/></svg></button></div>
      <h2 id="q" tabindex="-1"></h2>
      <pre id="code" hidden></pre>
      <div id="fig" hidden><img id="pic" alt="Figure from the exam question"></div>
      <div id="opts"></div>
      <div id="why" aria-live="polite"></div>
      <div class="nav"><button class="btn" id="back">Previous</button><button class="btn" id="show">Show answer</button><button class="btn main" id="next">Skip</button></div>
    </div>
    <div id="end" hidden><p class="big" id="score"></p><p id="msg"></p><div class="nav"><button class="btn main" id="again" style="margin:0">Start again</button><button class="btn" id="missed">Repeat the missed ones</button></div></div>
  </div>
  <p id="hint">Keys: 1 to 4 to answer, Enter for next, S to star.</p>
</section>
<aside aria-label="Progress">
  <div class="round"><span id="left"></span><span id="now"></span></div>
  <h3>Your progress</h3>
  <p id="sum"></p>
  <p>Progress is saved in this browser.</p>
  <div id="list"></div>
  <button id="reset">Clear all progress</button>
</aside>
</div>`;

    const $ = id => el.querySelector('#' + id);
    const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
    const all = {};
    for (const t in DECK) DECK[t][1].forEach(([s, q, o, e, x], i) => all[t + (i + 1)] = { t, s, q, o, e, ...x });
    const ids = Object.keys(all);
    let st = { p: {}, star: {}, t: {}, u: {}, clr: 0, f: { topic: 'all', src: 'all', pile: 'all' }, cur: null };
    const o = store.load();
    if (o && o.p) st = { ...st, ...o, f: { ...st.f, ...o.f } };
    if (st.f.topic != 'all' && !DECK[st.f.topic]) st.f.topic = 'all';
    const save = () => store.save(st);
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let queue = [], at = 0, right = 0, done = 0, armed = 0, armTimer = 0;
    // queue item: {id, order, pick}  pick: undefined = open, -1 = answer shown, 0..3 = chosen option
    const item = id => ({ id, order: mix([0, 1, 2, 3]) });
    const where = s => s.split(', ').map(x => x[0] == 'L' ? 'Lecture ' + x.slice(1) : 'Exam 20' + x.slice(1).replace(' Q', ', question ')).join(' · ');
    const hit = id => {
      const c = all[id], f = st.f;
      return (f.topic == 'all' || c.t == f.topic) && (f.src == 'all' || c.s.includes(f.src)) &&
        (f.pile == 'all' || (f.pile == 'new' ? !(id in st.p) : f.pile == 'miss' ? st.p[id] === 0 : st.star[id]));
    };
    function start(first) {
      const l = mix(ids.filter(hit));
      if (first && l.includes(first)) { l.splice(l.indexOf(first), 1); l.unshift(first); }
      queue = l.map(item); at = right = done = 0; draw();
    }
    function draw(focus) {
      const it = queue[at];
      $('play').hidden = !it; $('end').hidden = !!it;
      if (it) {
        const c = all[it.id], ans = it.pick !== undefined; st.cur = it.id;
        $('from').textContent = DECK[c.t][0] + ' · ' + where(c.s);
        $('star').setAttribute('aria-pressed', !!st.star[it.id]);
        $('q').innerHTML = fmt(c.q);
        $('code').hidden = !c.c; $('code').textContent = c.c || '';
        $('fig').hidden = !c.i; if (c.i) $('pic').src = imgBase + c.i + '.png';
        $('opts').innerHTML = it.order.map((o, i) => {
          const k = ans ? (o == 0 ? 'ok' : o == it.pick ? 'no' : '') : '';
          return `<button data-o="${o}" class="${k}" ${ans ? 'disabled' : ''}><b>${i + 1}</b><span>${fmt(c.o[o])}</span>${k ? `<i>${k == 'ok' ? 'Correct' : 'Your answer'}</i>` : ''}</button>`;
        }).join('');
        $('why').innerHTML = ans ? `<strong>${it.pick == 0 ? 'Correct' : it.pick < 0 ? 'Answer' : 'Not quite'}</strong>${fmt(c.e)}${it.back ? ' <em>This card comes back later in the round.</em>' : ''}` : '';
        $('back').disabled = !at; $('back').hidden = !at; $('show').hidden = ans; $('next').textContent = ans ? 'Next card' : 'Skip';
        if (focus) $('q').focus({ preventScroll: true });
      } else {
        const none = !queue.length, m = ids.filter(i => st.p[i] === 0).length;
        $('score').textContent = none ? 'No cards' : right + ' of ' + done;
        $('msg').textContent = none ? 'Nothing matches these choices. Pick another topic or card pile.' : done ? 'correct in this round.' : 'You skipped every card in this round.';
        $('again').textContent = none ? 'Show all cards' : 'Start again';
        $('missed').hidden = !m; $('missed').textContent = 'Repeat the missed ones (' + m + ')';
      }
      side(); save();
    }
    function side() {
      const n = queue.length - at;
      $('left').textContent = n + (n == 1 ? ' card left' : ' cards left');
      $('now').textContent = done ? right + ' of ' + done + ' correct' : '';
      const known = ids.filter(i => st.p[i] === 1).length, m = ids.filter(i => st.p[i] === 0).length;
      $('sum').textContent = known + ' of ' + ids.length + ' cards correct, ' + m + ' to repeat.';
      $('list').innerHTML = Object.keys(DECK).map(t => {
        const l = ids.filter(i => all[i].t == t), g = l.filter(i => st.p[i] === 1).length, b = l.filter(i => st.p[i] === 0).length;
        return `<button data-t="${esc(t)}" aria-current="${st.f.topic == t}"><span>${esc(DECK[t][0])}</span><small>${g} of ${l.length}</small><span class="bar"><span style="width:${g / l.length * 100}%"></span><em style="width:${b / l.length * 100}%"></em></span></button>`;
      }).join('');
    }
    function answer(o) {
      const it = queue[at]; if (!it || it.pick !== undefined) return;
      it.pick = o; done++; const ok = o === 0; if (ok) right++;
      st.p[it.id] = ok ? 1 : 0; st.t[it.id] = Date.now();
      if (!ok) { it.back = 1; queue.splice(Math.min(at + 7, queue.length), 0, item(it.id)); }
      draw(); $('next').focus({ preventScroll: true });
      $('next').scrollIntoView({ block: 'nearest' });
    }
    function go(d) {
      if (d < 0 && !at) return; at += d; draw(1);
      const r = $('card').getBoundingClientRect(); if (r.top < 0) $('card').scrollIntoView();
    }
    function star() {
      const i = queue[at]?.id; if (!i) return;
      if (st.star[i]) delete st.star[i]; else st.star[i] = 1;
      st.u[i] = Date.now(); $('star').setAttribute('aria-pressed', !!st.star[i]); save();
    }
    $('topic').innerHTML = '<option value="all">All topics</option>' + Object.keys(DECK).map(t => `<option value="${esc(t)}">${esc(DECK[t][0])}</option>`).join('');
    const sync = () => { for (const k of ['topic', 'src', 'pile']) $(k).value = st.f[k]; };
    for (const k of ['topic', 'src', 'pile']) $(k).addEventListener('change', e => { st.f[k] = e.target.value; start(); });
    $('opts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.o); });
    $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.f.topic = st.f.topic == b.dataset.t ? 'all' : b.dataset.t; sync(); start(); $('card').scrollIntoView({ block: 'nearest' }); });
    $('next').onclick = () => go(1); $('back').onclick = () => go(-1); $('show').onclick = () => answer(-1); $('star').onclick = star;
    $('again').onclick = () => { if (!queue.length) st.f = { topic: 'all', src: 'all', pile: 'all' }; sync(); start(); };
    $('missed').onclick = () => { st.f = { topic: 'all', src: 'all', pile: 'miss' }; sync(); start(); };
    $('reset').onclick = () => {
      if (!armed) { armed = 1; $('reset').textContent = 'Press again to clear everything'; armTimer = setTimeout(() => { armed = 0; $('reset').textContent = 'Clear all progress'; }, 4000); return; }
      armed = 0; clearTimeout(armTimer); $('reset').textContent = 'Clear all progress'; st.p = {}; st.t = {}; st.clr = Date.now(); start();
    };
    const keys = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('select, [popover]')) return;
      if (/^[1-4]$/.test(e.key)) { const it = queue[at]; if (it) answer(it.order[e.key - 1]); }
      else if (e.key.toLowerCase() == 's') star();
      else if (e.key == 'Enter' && !e.target.closest('button, a') && queue[at]?.pick !== undefined) go(1);
    };
    addEventListener('keydown', keys);
    sync(); start(st.cur);

    return () => { removeEventListener('keydown', keys); clearTimeout(armTimer); };
  },
};
