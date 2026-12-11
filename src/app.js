/* Shop Talk: theme, menu, progress, quiz, scenario, field work, playground host. No dependencies. State lives in localStorage. */
(function () {
  'use strict';
  var D = window.HFD || { days: [], stages: [], total: 60 }, HF = window.HF = window.HF || {}, KEY = 'st:v1', THEME = 'st:theme';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function el(tag, props, kids) {
    var n = document.createElement(tag), k;
    if (props) for (k in props) {
      if (k === 'text') n.textContent = props[k]; else if (k === 'cls') n.className = props[k];
      else if (k === 'on') { for (var e in props.on) n.addEventListener(e, props.on[e]); }
      else if (props[k] != null && props[k] !== false) n.setAttribute(k, props[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  }

  /* ---------- Store ---------- */
  function blank() { return { v: 1, done: {}, read: {}, quiz: {}, sc: {}, ws: {}, lab: {} }; }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.v === 1) { var b = blank(); for (var k in b) if (s[k] != null && typeof s[k] === typeof b[k]) b[k] = s[k]; return b; } } catch (e) {}
    return blank();
  }
  var S = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) { return false; } }
  function doneCount() { return D.days.filter(function (a) { return S.done[a.n]; }).length; }
  function nextOpen() { for (var i = 0; i < D.days.length; i++) if (!S.done[D.days[i].n]) return D.days[i]; return null; }

  /* ---------- Theme and menu (bound once) ---------- */
  var themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var cur = document.documentElement.getAttribute('data-theme') || (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = cur === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem(THEME, next); } catch (e) {}
  });
  var rail = $('#rail'), menuBtn = $('#menuBtn');
  function setMenu(open) { if (!rail) return; rail.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false'); menuBtn.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu'); }
  if (menuBtn) {
    menuBtn.addEventListener('click', function (e) { e.stopPropagation(); setMenu(!rail.classList.contains('is-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (rail.classList.contains('is-open') && (!rail.contains(e.target) || (e.target.closest && e.target.closest('a')))) setMenu(false); });
  }

  /* ---------- Progress ---------- */
  var page = '', day = 0, P = null, seenFn = null;
  function readPage() {
    page = document.body.getAttribute('data-page'); day = parseInt(document.body.getAttribute('data-day'), 10) || 0; P = null;
    try { var pd = $('#pageData'); if (pd) P = JSON.parse(pd.textContent); } catch (e) {}
  }
  function paintProgress() {
    var n = doneCount(), tp = $('#topProgress');
    if (tp) { tp.textContent = n + ' / ' + D.total; tp.title = n + ' of ' + D.total + ' days completed'; }
    $$('[data-day]').forEach(function (a) { if (a !== document.body && !a.classList.contains('pg')) a.classList.toggle('is-done', !!S.done[a.getAttribute('data-day')]); });
    var cb = $('#continueBtn');
    if (cb && D.days.length) {
      var next = nextOpen(), note = $('#continueNote');
      if (!next) { cb.textContent = 'Go again from day ' + D.days[0].n; cb.href = D.days[0].file; note.textContent = 'You have completed every day published so far.'; }
      else if (n === 0) { cb.textContent = 'Start with day ' + next.n; cb.href = next.file; note.textContent = 'No account. Your place is saved in this browser.'; }
      else { cb.textContent = 'Continue with day ' + next.n; cb.href = next.file; note.textContent = n + ' of ' + D.days.length + ' published days completed.'; }
    }
  }

  /* ---------- Playground host ---------- */
  function mount(root) {
    if (root.getAttribute('data-mounted')) return;
    root.setAttribute('data-mounted', '1');
    var id = root.getAttribute('data-play'), fn = HF.play && HF.play[id];
    if (!fn) { root.appendChild(el('p', { cls: 'noscript-note', text: 'This playground did not load. Reload the page to try again.' })); return; }
    try { fn(root, { day: parseInt(root.getAttribute('data-day'), 10) || 0 }); }
    catch (e) { root.textContent = ''; root.appendChild(el('p', { cls: 'noscript-note', text: 'This playground hit an error: ' + (e && e.message ? e.message : e) })); if (window.console) console.error(e); }
  }
  function mountAll() {
    $$('.pg[data-play]').forEach(function (root) {
      if (!root.getAttribute('data-lazy')) { mount(root); return; }
      var det = root.closest('details');
      if (det) det.addEventListener('toggle', function () { if (det.open) mount(root); });
    });
  }

  /* ---------- Day page ---------- */
  function partDone(part) {
    if (!P) return false;
    if (part === 'lesson') return !!S.read[day];
    if (part === 'play') { var l = S.lab[day] || {}, c = 0; for (var i = 0; i < P.tasks; i++) if (l[i]) c++; return P.tasks > 0 && c >= P.tasks; }
    if (part === 'scenario') return Object.keys(S.sc[day] || {}).length >= P.scenario.length;
    if (part === 'quiz') return Object.keys(S.quiz[day] || {}).length >= P.quiz.length;
    if (part === 'work') { var w = S.ws[day] || {}; return P.work.some(function (_, i) { return w[i] && w[i].trim().length > 0; }); }
    return false;
  }
  function paintParts() { $$('.chips a[data-part]').forEach(function (a) { a.classList.toggle('is-done', partDone(a.getAttribute('data-part'))); }); }

  function renderQuiz(focusQ) {
    var box = $('#quizBody'); if (!box || !P) return;
    var ans = S.quiz[day] || {}, right = 0, answered = 0; box.textContent = '';
    P.quiz.forEach(function (item, qi) {
      var chosen = ans[qi], isA = chosen != null; if (isA) { answered++; if (chosen === item.a) right++; }
      var opts = el('div', { cls: 'opts' });
      item.o.forEach(function (text, oi) {
        var cls = 'opt', mark = 'ABCDE'.charAt(oi);
        if (isA) { if (oi === item.a) { cls += ' is-right'; mark = '✓'; } else if (oi === chosen) { cls += ' is-wrong'; mark = '✕'; } }
        var b = el('button', { cls: cls, type: 'button', id: 'q-' + qi + '-' + oi }, [el('span', { cls: 'mark', text: mark }), el('span', { text: text })]);
        if (isA) { b.disabled = true; if (oi === item.a) b.setAttribute('aria-label', text + ' (correct answer)'); else if (oi === chosen) b.setAttribute('aria-label', text + ' (your answer, incorrect)'); }
        else b.addEventListener('click', function () { S.quiz[day] = S.quiz[day] || {}; S.quiz[day][qi] = oi; save(); renderQuiz(qi); paintParts(); });
        opts.appendChild(b);
      });
      var fs = el('fieldset', { cls: 'q' }, [el('legend', { text: (qi + 1) + '. ' + item.q }), opts]);
      if (isA) fs.appendChild(el('p', { cls: 'why', tabindex: '-1', id: 'why-' + qi }, [el('b', { text: chosen === item.a ? 'Correct. ' : 'Not quite. ' }), item.why]));
      box.appendChild(fs);
    });
    var foot = el('div', { cls: 'quiz-foot' }, [el('span', { text: answered === 0 ? 'Choose an answer to see the explanation.' : right + ' of ' + answered + ' correct' + (answered < P.quiz.length ? ' so far' : '') })]);
    if (answered) foot.appendChild(el('button', { cls: 'linkish', type: 'button', id: 'quizClear', text: 'Clear my answers', on: { click: function () { delete S.quiz[day]; save(); renderQuiz(); paintParts(); } } }));
    box.appendChild(foot);
    if (focusQ != null) { var w = $('#why-' + focusQ); if (w) try { w.focus({ preventScroll: true }); } catch (e) {} }
  }

  function renderScenario(focusS) {
    var box = $('#scBody'); if (!box || !P) return;
    var ans = S.sc[day] || {}; box.textContent = '';
    var label = ['A weak choice. ', 'Reasonable. ', 'The strongest choice. '];
    P.scenario.forEach(function (step, si) {
      var locked = si > 0 && ans[si - 1] == null, chosen = ans[si], isA = chosen != null;
      if (locked) { box.appendChild(el('p', { cls: 'sc-locked', text: 'Decision ' + (si + 1) + ' opens after you make decision ' + si + '.' })); return; }
      var opts = el('div', { cls: 'opts' });
      step.o.forEach(function (o, oi) {
        var cls = 'opt', mark = 'ABCDE'.charAt(oi);
        if (isA) { if (o.r === 2) { cls += ' is-right'; mark = '✓'; } else if (oi === chosen) { cls += o.r === 1 ? ' is-ok' : ' is-wrong'; mark = o.r === 1 ? '~' : '✕'; } }
        var b = el('button', { cls: cls, type: 'button', id: 'sc-' + si + '-' + oi }, [el('span', { cls: 'mark', text: mark }), el('span', { text: o.t })]);
        if (isA) b.disabled = true;
        else b.addEventListener('click', function () { S.sc[day] = S.sc[day] || {}; S.sc[day][si] = oi; save(); renderScenario(si); paintParts(); });
        opts.appendChild(b);
      });
      var wrap = el('div', { cls: 'sc-step' }, [el('p', { cls: 'sc-q', text: 'Decision ' + (si + 1) + '. ' + step.q }), opts]);
      if (isA) {
        var c = step.o[chosen], best = step.o.filter(function (o) { return o.r === 2; })[0];
        var fb = el('p', { cls: 'sc-fb', tabindex: '-1', id: 'scfb-' + si }, [el('b', { text: label[c.r] }), c.fb]);
        wrap.appendChild(fb);
        if (c.r !== 2 && best) wrap.appendChild(el('p', { cls: 'sc-fb' }, [el('b', { text: 'Stronger: ' }), best.fb]));
      }
      box.appendChild(wrap);
    });
    if (Object.keys(ans).length) box.appendChild(el('div', { cls: 'quiz-foot' }, [el('span', { text: '' }), el('button', { cls: 'linkish', type: 'button', id: 'scClear', text: 'Try the scenario again', on: { click: function () { delete S.sc[day]; save(); renderScenario(); paintParts(); } } })]));
    if (focusS != null) { var w = $('#scfb-' + focusS); if (w) try { w.focus({ preventScroll: true }); } catch (e) {} }
  }

  function renderWork() {
    var box = $('#wsBody'); if (!box || !P) return;
    var saved = $('#wsSaved'), timer = null; box.textContent = '';
    P.work.forEach(function (w, i) {
      var id = 'ws-' + i, ta = el('textarea', { id: id, rows: '3', placeholder: 'Your notes' });
      ta.value = (S.ws[day] && S.ws[day][i]) || '';
      ta.addEventListener('input', function () {
        S.ws[day] = S.ws[day] || {}; S.ws[day][i] = ta.value;
        clearTimeout(timer); timer = setTimeout(function () { var ok = save(); if (saved) saved.textContent = ok ? 'Saved in this browser.' : 'Could not save here. Copy your notes somewhere safe.'; paintParts(); }, 400);
      });
      box.appendChild(el('div', { cls: 'ws-field' }, [el('label', { 'for': id, text: (i + 1) + '. ' + w.q }), w.hint ? el('span', { cls: 'hint', text: w.hint }) : null, ta]));
    });
  }

  function paintDone() {
    var btn = $('#doneBtn'), st = $('#doneState'); if (!btn) return;
    st.textContent = '';
    if (S.done[day]) {
      st.appendChild(el('span', { cls: 'done-tag', text: 'Completed' }));
      st.appendChild(el('button', { cls: 'linkish', type: 'button', id: 'undoDone', text: 'Undo', on: { click: function () { delete S.done[day]; save(); paintDone(); paintProgress(); } } }));
      btn.textContent = /^(index\.html|#home)$/.test(btn.getAttribute('data-next')) ? 'Back to all days →' : 'Next day →';
    } else btn.textContent = 'Mark day ' + day + ' complete';
  }

  function bootDay() {
    renderQuiz(); renderScenario(); renderWork(); paintDone();
    $('#doneBtn').addEventListener('click', function () { if (S.done[day]) { location.href = this.getAttribute('data-next'); return; } S.done[day] = true; save(); paintDone(); paintProgress(); });
    $$('.lab-tasks input[data-lab]').forEach(function (c) {
      var i = c.getAttribute('data-lab'); c.checked = !!(S.lab[day] && S.lab[day][i]);
      c.addEventListener('change', function () { S.lab[day] = S.lab[day] || {}; if (c.checked) S.lab[day][i] = 1; else delete S.lab[day][i]; save(); paintParts(); });
    });
    var end = $('#lessonEnd');
    if (end && !S.read[day]) {
      seenFn = function () { if (S.read[day] || !end.isConnected) return; var r = end.getBoundingClientRect(); if (r.top < window.innerHeight) { S.read[day] = 1; save(); paintParts(); window.removeEventListener('scroll', seenFn); seenFn = null; } };
      window.addEventListener('scroll', seenFn, { passive: true });
    }
    paintParts();
  }

  /* ---------- Field notes ---------- */
  function bootNotes() {
    var nb = $('#notesBody'), text = [];
    D.days.forEach(function (d) {
      var w = S.ws[d.n] || {}, sec = el('section', { cls: 'wb-day s' + d.stage }, [el('p', { cls: 'eyebrow', text: 'Day ' + d.n }), el('h2', null, [el('a', { href: d.file, text: d.title })])]);
      text.push('DAY ' + d.n + ': ' + d.title);
      d.work.forEach(function (q, i) {
        var a = (w[i] || '').trim();
        sec.appendChild(el('div', { cls: 'wb-q' }, [el('b', { text: (i + 1) + '. ' + q }), el('p', { cls: 'wb-a' + (a ? '' : ' is-empty'), text: a || 'Nothing written yet.' })]));
        text.push((i + 1) + '. ' + q, a || '(nothing written yet)', '');
      });
      text.push('');
      nb.appendChild(sec);
    });
    if (!D.days.length) nb.appendChild(el('p', { cls: 'small', text: 'No days are published yet.' }));
    $('#notesPrint').addEventListener('click', function () { window.print(); });
    $('#notesCopy').addEventListener('click', function () {
      var body = 'Shop Talk: field notes\n\n' + text.join('\n'), said = $('#notesSaid');
      var manual = function () { var old = $('#notesText'); if (old) old.remove(); var ta = el('textarea', { rows: '14', cls: 'search', id: 'notesText', 'aria-label': 'Your notes as plain text' }); ta.value = body; nb.insertBefore(ta, nb.firstChild); ta.select(); said.textContent = 'Your notes are selected in the box below. Copy them from there.'; };
      try { navigator.clipboard.writeText(body).then(function () { said.textContent = 'Copied. Paste it anywhere.'; }, manual); } catch (e) { manual(); }
    });
  }

  /* ---------- Glossary ---------- */
  function bootGlossary() {
    var gs = $('#glossSearch');
    if (gs) gs.addEventListener('input', function () {
      var q = this.value.trim().toLowerCase(), shown = 0;
      $$('#gloss>div').forEach(function (d) { var hit = !q || d.textContent.toLowerCase().indexOf(q) >= 0; d.hidden = !hit; if (hit) shown++; });
      $('#glossEmpty').hidden = shown > 0; $('#gloss').hidden = shown === 0;
    });
  }

  /* Set up whatever page is showing. The multi-page site calls this once. The single-page preview calls it after every view change. */
  HF.boot = function () {
    if (seenFn) { window.removeEventListener('scroll', seenFn); seenFn = null; }
    readPage(); mountAll();
    if (page === 'day') bootDay();
    if (page === 'notes') bootNotes();
    bootGlossary(); paintProgress();
  };
  HF.boot();
})();
