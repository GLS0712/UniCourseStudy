// Flashcards: multiple-choice cards grouped by topic, with progress, a missed pile and stars.
// Settings in the course's course.js:
//   deck     Which entry of DECKS to use (the deck file sets DECKS['<deck>'] = {...}).
//   images   Folder for card figures: a card with {i: 'e24'} shows <images>e24.png.
//   compendium  Optional: which entry of COMPENDIA to link to. Each card then shows buttons that open the
//            compendium at the section that explains it, and at the solved exam question for exam cards.
//   library  Optional: which entry of CODELIBS (the Code tool's library) to link to. Each card then also shows
//            buttons that open the code for its compendium section, and the worked exam question in the code.
// Calculation cards: add {n: [value, 'unit']} (and optionally tol: 0.05, the allowed relative error,
// default 0.02). The options are then formulas. After picking one, the student types the result,
// which is checked against value. The card counts as correct only if both are right.
// A topic can name its semester as a third item: ["Topic", [cards...], "spring"]. When any topic
// does, a Semester menu appears with Both, Spring and Fall.
// {k: 1} marks a multiple-choice card that is still a calculation (a derivation with a symbolic answer), so the
// Type filter puts it under Calculations and not under Other questions.
const SEMESTERS = { spring: 'Spring', fall: 'Fall' };
FEATURES.flashcards = {
  label: 'Flashcards',
  mount(el, { course, config, store, esc }) {
    const DECK = DECKS[config.deck];
    if (!DECK) throw new Error(`No flashcard deck called "${config.deck}" was loaded. Check "deck" and "scripts" in the course's course.js.`);
    if (!Object.values(DECK).some(t => t[1].length)) { el.innerHTML = `<p class="status">No flashcards in ${esc(course.name)} yet.</p>`; return; }
    const imgBase = config.images || '';
    const sems = Object.keys(SEMESTERS).filter(k => Object.values(DECK).some(t => t[2] == k));

    el.innerHTML = `<div class="fc">
<div class="pick">
  <label id="semwrap">Semester<select id="sem"><option value="all">Both semesters</option></select></label>
  <label>Topic<select id="topic"></select></label>
  <label>From<select id="src"><option value="all">All sources</option><option value="L">Slides</option><option value="E">Past exams</option></select></label>
  <label id="kindwrap">Type<select id="kind"><option value="all">All cards</option><option value="calc">Calculations</option><option value="text">Other questions</option></select></label>
  <label>Cards<select id="pile"><option value="all">All</option><option value="new">Not answered yet</option><option value="miss">Missed last time</option><option value="star">Starred</option></select></label>
</div>
<section aria-label="Card">
  <div id="card">
    <div id="play">
      <div class="meta"><span id="from"></span><button id="star" aria-pressed="false" aria-label="Star this card"><svg viewBox="0 0 24 24"><path d="M12 3l2.7 5.9 6.3.8-4.6 4.4 1.2 6.4L12 17.3l-5.6 3.2 1.2-6.4L3 9.7l6.3-.8z"/></svg></button></div>
      <h2 id="q" tabindex="-1"></h2>
      <div class="read" id="read" hidden></div>
      <pre id="code" hidden></pre>
      <div id="fig" hidden><img id="pic" alt="Figure from the exam question"></div>
      <div id="opts"></div>
      <form id="calc" hidden autocomplete="off">
        <label>Your result<span><input id="num" inputmode="decimal" spellcheck="false"><span id="unit"></span></span></label>
        <button class="btn main" id="check">Check</button>
        <p id="numerr" aria-live="polite"></p>
      </form>
      <div id="why" aria-live="polite"></div>
      <div class="nav"><button class="btn" id="back">Previous</button><button class="btn" id="show">Show answer</button><button class="btn main" id="next">Skip</button></div>
    </div>
    <div id="end" hidden><p class="big" id="score"></p><p id="msg"></p><div class="nav"><button class="btn main" id="again" style="margin:0">Start again</button><button class="btn" id="missed">Repeat the missed ones</button></div></div>
  </div>
  <p id="hint">Keys: 1 to 4 to answer, Enter for next, S to star. Results can be typed like 3.87e6 or 3,87·10^6.</p>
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
    // A calculation is a card with a typed result (n), or a derivation marked {k: 1}.
    const isCalc = c => !!(c.n || c.k);
    const hasCalc = ids.some(i => isCalc(all[i]));
    let st = { p: {}, star: {}, t: {}, u: {}, clr: 0, f: { sem: 'all', topic: 'all', src: 'all', kind: 'all', pile: 'all' }, cur: null };
    const o = store.load();
    if (o && o.p) st = { ...st, ...o, f: { ...st.f, ...o.f } };
    if (!sems.includes(st.f.sem)) st.f.sem = 'all';
    if (!st.f.kind || !hasCalc) st.f.kind = 'all';
    const inSem = t => st.f.sem == 'all' || DECK[t][2] == st.f.sem;
    const topics = () => Object.keys(DECK).filter(inSem);
    if (st.f.topic != 'all' && !(DECK[st.f.topic] && inSem(st.f.topic))) st.f.topic = 'all';
    const save = () => store.save(st);
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    // Reading and showing numbers for calculation cards.
    const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
    const UNSUP = Object.fromEntries(Object.entries(SUP).map(([k, v]) => [v, k]));
    const showNum = v => {
      const a = Math.abs(v);
      if (a && (a >= 1e5 || a < 1e-2)) { const [m, e] = v.toExponential().split('e'); return m.replace('-', '−') + '·10' + [...String(+e)].map(ch => SUP[ch]).join(''); }
      return String(v).replace('-', '−');
    };
    const readNum = text => {
      let t = text.replace(/\s+/g, '').replace(/[−–]/g, '-').replace(/,/g, '.')
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, m => '^' + [...m].map(ch => UNSUP[ch]).join(''));
      t = t.replace(/^(?=10\^)/, '1*').replace(/[*x×·]10\^\(?([-+]?\d+)\)?/i, 'e$1');
      const m = t.match(/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?/i);
      if (!m || /^[\d.^]/.test(t.slice(m[0].length))) return NaN;
      return parseFloat(m[0]);
    };
    const near = (x, v, tol = 0.02) => Math.abs(x - v) <= Math.max(tol * Math.abs(v), 1e-12);
    let queue = [], at = 0, right = 0, done = 0, armed = 0, armTimer = 0;
    // queue item: {id, order, pick, num}  pick: undefined = open, -1 = answer shown, 0..3 = chosen option
    // num (calculation cards): undefined = not checked yet, null = answer shown, otherwise the typed text
    const item = id => ({ id, order: mix([0, 1, 2, 3]) });
    // "B" = baseline, written from the learning goals before there are slides. "L4" = lecture 4. "E24 Q3" = exam 2024, question 3. "E2412 Q3" = exam December 2024. "E2412T Q3" = training exam.
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const exam = x => {
      const [, y, m, t, q] = x.match(/^E(\d\d)(\d\d)?(T?) Q(\d+)$/) || [];
      if (!y) return x;
      return (t ? 'Training exam ' : 'Exam ') + (m ? MONTHS[m - 1] + ' ' : '') + '20' + y + ', question ' + q;
    };
    const where = (s, sem) => s.split(', ').map(x => x == 'B' ? 'Baseline (learning goals)' : x[0] == 'L' ? (sem ? SEMESTERS[sem] + ' lecture ' : 'Lecture ') + x.slice(1) : exam(x)).join(' · ');
    // Links to the compendium: the section that explains the card, and the solved exam question.
    const CMP = config.compendium && typeof COMPENDIA != 'undefined' ? COMPENDIA[config.compendium] : null;
    const BOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/></svg>';
    const LIB = config.library && typeof CODELIBS != 'undefined' ? CODELIBS[config.library] : null;
    const CODE_IC = '<svg class="code-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>';
    // Links to the code: the code for the card's section, and the worked exam question.
    const codes = id => {
      if (!LIB || !CMP) return [];
      const out = [], seen = new Set();
      const push = (l, label) => { const k = l.file + ':' + l.line; if (!seen.has(k)) { seen.add(k); out.push([l.file, l.line, label]); } };
      for (const x of all[id].s.split(', ')) {
        const m = x.match(/^E(\d{2,4}T?) Q(\d+)$/);
        if (m) for (const l of LIB.links[`ex-e${m[1].toLowerCase()}-q${m[2]}`] || []) push(l, `Code: ${exam(x)} solved in ${l.file}`);
      }
      for (const l of FEATURES.code.linksFor(LIB, CMP, CMP.cards[id] || '').slice(0, 2)) push(l, `Code: ${l.title.replace(/\s*\(.*$/, '')} in ${l.file}`);
      return out;
    };
    const reads = id => {
      if (!CMP) return [];
      const out = [], sid = CMP.cards[id], sec = CMP.sections[sid];
      if (sec) out.push([sid, sec[2], `Read ${sec[0] ? sec[0] + ' ' : ''}${sec[1]} · p. ${sec[2]}`]);
      for (const x of all[id].s.split(', ')) {
        const m = x.match(/^E(\d{2,4}T?) Q(\d+)$/), qid = m && `ex-e${m[1].toLowerCase()}-q${m[2]}`, q = qid && CMP.sections[qid];
        if (q) out.push([qid, q[2], `Solved: ${exam(x)} · p. ${q[2]}`]);
      }
      return out;
    };
    const hit = id => {
      const c = all[id], f = st.f;
      return inSem(c.t) && (f.topic == 'all' || c.t == f.topic) && (f.src == 'all' || c.s.includes(f.src)) &&
        (f.kind == 'all' || (f.kind == 'calc') == isCalc(c)) &&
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
        const c = all[it.id], ans = it.pick !== undefined, fin = finished(it); st.cur = it.id;
        $('from').textContent = DECK[c.t][0] + ' · ' + where(c.s, DECK[c.t][2]) + (isCalc(c) ? ' · Calculation' : '');
        $('star').setAttribute('aria-pressed', !!st.star[it.id]);
        $('q').innerHTML = fmt(c.q);
        const links = reads(it.id);
        const code = codes(it.id);
        $('read').hidden = !links.length && !code.length;
        $('read').innerHTML = links.map(([, page, label], k) => `<button data-k="${k}" title="Opens the compendium on page ${page}">${BOOK}<span>${esc(label)}</span></button>`).join('')
          + code.map(([file, line, label], k) => `<button data-c="${k}" title="Shows the Python code (${esc(file)}, line ${line})">${CODE_IC}<span>${esc(label)}</span></button>`).join('');
        $('read').links = links;
        $('read').code = code;
        $('code').hidden = !c.c; $('code').textContent = c.c || '';
        $('fig').hidden = !c.i; if (c.i) $('pic').src = imgBase + c.i + '.png';
        $('opts').innerHTML = it.order.map((o, i) => {
          const k = ans ? (o == 0 ? 'ok' : o == it.pick ? 'no' : '') : '';
          return `<button data-o="${o}" class="${k}" ${ans ? 'disabled' : ''}><b>${i + 1}</b><span>${fmt(c.o[o])}</span>${k ? `<i>${k == 'ok' ? 'Correct' : 'Your answer'}</i>` : ''}</button>`;
        }).join('');
        const later = it.back ? ' <em>This card comes back later in the round.</em>' : '';
        const typing = c.n && ans && !fin;
        $('calc').hidden = !typing;
        if (typing && $('calc').dataset.id != it.id + at) { $('calc').dataset.id = it.id + at; $('num').value = ''; $('numerr').textContent = ''; $('unit').textContent = c.n[1]; }
        if (!ans) $('why').innerHTML = '';
        else if (!c.n) $('why').innerHTML = `<strong>${it.pick == 0 ? 'Correct' : it.pick < 0 ? 'Answer' : 'Not quite'}</strong>${fmt(c.e)}${later}`;
        else if (typing) $('why').innerHTML = it.pick == 0 ? '<strong>Right formula</strong>Now use it to calculate the result.' : '<strong>Not the right formula</strong>The right one is marked. Use it to calculate the result anyway.';
        else {
          const shown = it.pick < 0 || it.num === null, numOk = !shown && near(readNum(it.num), c.n[0], c.tol);
          const head = shown ? 'Answer' : it.pick == 0 && numOk ? 'Correct' : it.pick == 0 ? 'Right formula, wrong result' : numOk ? 'Right result, but the formula was wrong' : 'Not quite';
          $('why').innerHTML = `<strong>${head}</strong><span class="res">Result: ${esc(showNum(c.n[0]))} ${esc(c.n[1])}${shown ? '' : ` · you typed ${esc(it.num)}${c.n[1] ? ' ' + esc(c.n[1]) : ''}`}</span>${fmt(c.e)}${later}`;
        }
        $('back').disabled = !at; $('back').hidden = !at; $('show').hidden = fin; $('next').textContent = fin ? 'Next card' : 'Skip';
        if (focus) $('q').focus({ preventScroll: true });
      } else {
        const none = !queue.length, m = ids.filter(i => inSem(all[i].t) && st.p[i] === 0).length;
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
      const mine = ids.filter(i => inSem(all[i].t));
      const known = mine.filter(i => st.p[i] === 1).length, m = mine.filter(i => st.p[i] === 0).length;
      $('sum').textContent = known + ' of ' + mine.length + ' cards correct, ' + m + ' to repeat' + (st.f.sem == 'all' ? '.' : ' in the ' + SEMESTERS[st.f.sem].toLowerCase() + ' semester.');
      $('list').innerHTML = topics().map(t => {
        const l = ids.filter(i => all[i].t == t), g = l.filter(i => st.p[i] === 1).length, b = l.filter(i => st.p[i] === 0).length;
        return `<button data-t="${esc(t)}" aria-current="${st.f.topic == t}"><span>${esc(DECK[t][0])}</span><small>${g} of ${l.length}</small><span class="bar"><span style="width:${g / l.length * 100}%"></span><em style="width:${b / l.length * 100}%"></em></span></button>`;
      }).join('');
    }
    const finished = it => it.pick !== undefined && (!all[it.id].n || it.num !== undefined);
    // Record the result of a card once. A calculation card is settled when the formula is wrong,
    // or when the result is checked or shown.
    function settle(it, ok) {
      if (it.done) return; it.done = 1; done++; if (ok) right++;
      st.p[it.id] = ok ? 1 : 0; st.t[it.id] = Date.now();
      if (!ok) { it.back = 1; queue.splice(Math.min(at + 7, queue.length), 0, item(it.id)); }
    }
    function after() {
      const it = queue[at];
      if (finished(it)) { draw(); $('next').focus({ preventScroll: true }); $('next').scrollIntoView({ block: 'nearest' }); }
      else { draw(); $('num').focus({ preventScroll: true }); $('calc').scrollIntoView({ block: 'nearest' }); }
    }
    function answer(o) {
      const it = queue[at]; if (!it || it.pick !== undefined) return;
      it.pick = o;
      if (all[it.id].n && o < 0) it.num = null;
      if (o !== 0 || !all[it.id].n) settle(it, o === 0);
      after();
    }
    function check() {
      const it = queue[at]; if (!it || finished(it) || it.pick === undefined) return;
      const text = $('num').value.trim();
      if (isNaN(readNum(text))) { $('numerr').textContent = 'Type a number, like 0.26, 3.87e6 or 3,87·10^6.'; $('num').focus(); return; }
      it.num = text; const c = all[it.id];
      settle(it, it.pick === 0 && near(readNum(text), c.n[0], c.tol));
      after();
    }
    function reveal() {
      const it = queue[at]; if (!it) return;
      if (it.pick === undefined) return answer(-1);
      if (all[it.id].n && it.num === undefined) { it.num = null; settle(it, false); after(); }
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
    $('semwrap').hidden = !sems.length;
    $('kindwrap').hidden = !hasCalc;
    $('calc').addEventListener('submit', e => { e.preventDefault(); check(); });
    $('sem').innerHTML += sems.map(k => `<option value="${k}">${SEMESTERS[k]}</option>`).join('');
    const fillTopics = () => { $('topic').innerHTML = '<option value="all">All topics</option>' + topics().map(t => `<option value="${esc(t)}">${esc(DECK[t][0])}</option>`).join(''); };
    const sync = () => { fillTopics(); for (const k of ['sem', 'topic', 'src', 'kind', 'pile']) $(k).value = st.f[k]; };
    for (const k of ['topic', 'src', 'kind', 'pile']) $(k).addEventListener('change', e => { st.f[k] = e.target.value; start(); });
    $('sem').addEventListener('change', e => { st.f.sem = e.target.value; if (st.f.topic != 'all' && !inSem(st.f.topic)) st.f.topic = 'all'; sync(); start(); });
    $('read').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.c) { const [file, line, label] = $('read').code[b.dataset.c]; FEATURES.code.open(LIB, file, line, label.replace(/^Code: /, ''), FEATURES.code.href(course, file, line)); return; }
      const [sid, , label] = $('read').links[b.dataset.k];
      FEATURES.compendium.open(CMP, sid, label);
    });
    $('opts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) answer(+b.dataset.o); });
    $('list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.f.topic = st.f.topic == b.dataset.t ? 'all' : b.dataset.t; sync(); start(); $('card').scrollIntoView({ block: 'nearest' }); });
    $('next').onclick = () => go(1); $('back').onclick = () => go(-1); $('show').onclick = reveal; $('star').onclick = star;
    $('again').onclick = () => { if (!queue.length) st.f = { sem: st.f.sem, topic: 'all', src: 'all', kind: 'all', pile: 'all' }; sync(); start(); };
    $('missed').onclick = () => { st.f = { sem: st.f.sem, topic: 'all', src: 'all', kind: 'all', pile: 'miss' }; sync(); start(); };
    $('reset').onclick = () => {
      if (!armed) { armed = 1; $('reset').textContent = 'Press again to clear everything'; armTimer = setTimeout(() => { armed = 0; $('reset').textContent = 'Clear all progress'; }, 4000); return; }
      armed = 0; clearTimeout(armTimer); $('reset').textContent = 'Clear all progress'; st.p = {}; st.t = {}; st.clr = Date.now(); start();
    };
    const keys = e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('select, input, [popover], dialog')) return;
      // preventDefault, so the digit isn't typed into the result field that gets focus next.
      if (/^[1-4]$/.test(e.key)) { const it = queue[at]; if (it && it.pick === undefined) { e.preventDefault(); answer(it.order[e.key - 1]); } }
      else if (e.key.toLowerCase() == 's') star();
      else if (e.key == 'Enter' && !e.target.closest('button, a') && queue[at] && finished(queue[at])) go(1);
    };
    addEventListener('keydown', keys);
    sync(); start(st.cur);

    return () => { removeEventListener('keydown', keys); clearTimeout(armTimer); };
  },
};
