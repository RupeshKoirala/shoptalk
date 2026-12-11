#!/usr/bin/env node
/* Shop Talk site generator. One Markdown file per day in src/days (01.md ... 60.md) -> a static site in dist/shoptalk.
   A day may be split across files that share its number: 03-a.md, 03-b.md. They are joined in name order. */
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const fig = require('./src/figures.js');
const art = require('./src/art.js');
const { PARTS, STAGES, DAYS, pad2 } = require('./src/syllabus.js');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'dist', 'shoptalk');
const SITE = { name: 'Shop Talk', tagline: 'How everyday things are made, in the words of the people who make them', author: 'Rupesh Koirala', authorUrl: 'https://rupeshkoirala.com', year: 2026 };
const TOTAL = DAYS.length, WPM = 170;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => marked.parseInline(String(s));
const unent = s => String(s).replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const slugify = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/&(#39|#x27|rsquo|lsquo|apos);/g, '').replace(/&#?[a-z0-9]+;/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* ---------- Parse a day ---------- */
function parseDoc(raw, name) {
  raw = raw.replace(/\r/g, '');
  const cut = raw.indexOf('\n---\n');
  if (cut < 0) throw new Error('Missing --- after the header in day ' + name);
  const meta = {};
  raw.slice(0, cut).split('\n').forEach(line => { const m = line.match(/^(\w+):\s*(.*)$/); if (m) meta[m[1]] = m[2].trim(); });
  const chunks = raw.slice(cut + 5).split(/^=== */m);
  const d = { meta, body: chunks[0], play: { tasks: [] }, scenario: { intro: '', steps: [] }, quiz: [], work: [], terms: [], deeper: '', sources: [] };
  const split2 = s => { const i = s.indexOf(' :: '); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 4).trim()]; };
  chunks.slice(1).forEach(ch => {
    const nl = ch.indexOf('\n'), kind = ch.slice(0, nl).trim().split(':')[0].trim(), text = ch.slice(nl + 1);
    const lines = text.split('\n').map(l => l.trimEnd()).filter(l => l.trim() !== '');
    if (kind === 'play') {
      lines.forEach(l => { if (/^- /.test(l)) d.play.tasks.push(l.slice(2).trim()); else { const m = l.match(/^(\w+):\s*(.*)$/); if (m) d.play[m[1]] = m[2].trim(); } });
    } else if (kind === 'scenario') {
      let cur = null; const intro = [];
      lines.forEach(l => {
        if (/^\? /.test(l)) { cur = { q: l.slice(2), o: [] }; d.scenario.steps.push(cur); }
        else if (/^[*~-] /.test(l) && cur) { const p = split2(l.slice(2)); cur.o.push({ t: p[0], fb: p[1], r: l[0] === '*' ? 2 : l[0] === '~' ? 1 : 0 }); }
        else if (!cur) intro.push(l);
      });
      d.scenario.intro = intro.join(' ');
    } else if (kind === 'quiz') {
      let cur = null;
      lines.forEach(l => {
        if (/^\? /.test(l)) { cur = { q: l.slice(2), o: [], a: -1, why: '' }; d.quiz.push(cur); }
        else if (/^[-*] /.test(l) && cur) { if (l[0] === '*') cur.a = cur.o.length; cur.o.push(l.slice(2).trim()); }
        else if (/^! /.test(l) && cur) cur.why = l.slice(2);
      });
    } else if (kind === 'work') {
      lines.forEach(l => { if (/^\? /.test(l)) { const p = split2(l.slice(2)); d.work.push({ q: p[0], hint: p[1] }); } });
    } else if (kind === 'terms') {
      lines.forEach(l => { const i = l.indexOf(': '); if (i > 0) d.terms.push({ term: l.slice(0, i).trim(), def: l.slice(i + 2).trim() }); });
    } else if (kind === 'deeper') d.deeper = text.trim();
    else if (kind === 'sources') {
      lines.forEach(l => { const m = l.match(/^- \[(.+?)\]\((https?:\/\/[^)]+)\)\s*(.*)$/); if (m) d.sources.push({ title: m[1], url: m[2], note: m[3] || '' }); });
    } else throw new Error('Unknown section "=== ' + kind + '" in day ' + name);
  });
  return d;
}

/* ---------- Markdown body -> HTML (figures and boxes first, then heading ids) ---------- */
const BOX = { example: 'Example', case: 'Case', warn: 'Watch out', note: 'Note', data: 'The numbers', takeaways: 'Key takeaways', tip: 'In practice', phrase: 'Phrases you will hear', say: 'Talk shop', myth: 'Common mistake', compare: 'Compared with elsewhere' };
function renderBody(md) {
  const slots = [], toc = [], used = {};
  const hold = html => { slots.push(html); return '\n\nHFSLOT' + (slots.length - 1) + 'END\n\n'; };
  md = md.replace(/```fig +(\w+)\n([\s\S]*?)```/g, (_, type, spec) => hold(art.has(type) ? art.render(type, spec) : fig.render(type, spec, {})));
  md = md.replace(/^:::(\w+)(?: +(.*))?\n([\s\S]*?)\n:::[ \t]*$/gm, (_, kind, title, inner) => {
    if (!BOX[kind]) throw new Error('Unknown box :::' + kind);
    const head = '<p class="box-label">' + esc(BOX[kind]) + '</p>' + (title ? '<p class="box-title">' + inline(title) + '</p>' : '');
    return hold('<aside class="box ' + kind + '">' + head + marked.parse(inner) + '</aside>');
  });
  let html = marked.parse(md);
  html = html.replace(/<p>HFSLOT(\d+)END<\/p>/g, (_, i) => slots[+i]).replace(/HFSLOT(\d+)END/g, (_, i) => slots[+i]);
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner) => { let id = slugify(inner) || 'section'; while (used[id]) id += '-2'; used[id] = 1; toc.push({ id, text: unent(inner.replace(/<[^>]+>/g, '')) }); return '<h2 id="' + id + '">' + inner + '</h2>'; });
  html = html.replace(/<table>([\s\S]*?)<\/table>/g, (m, inner) => { const cols = ((inner.match(/<thead>[\s\S]*?<\/thead>/) || [''])[0].match(/<th[ >]/g) || []).length; return '<div class="table-wrap"><table' + (cols && cols <= 2 ? ' class="narrow"' : '') + '>' + inner + '</table></div>'; });
  html = html.replace(/<a href="(https?:[^"]+)"/g, '<a href="$1" target="_blank" rel="noopener"');
  return { html, toc };
}
const countWords = md => md.replace(/```fig[\s\S]*?```/g, m => m.replace(/^(```.*|\w+:)/gm, ' ')).replace(/[#*_>`|:\-\[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;

/* ---------- Load content ---------- */
const groups = {};
fs.readdirSync(path.join(SRC, 'days')).filter(f => /^\d{2}(-[a-z0-9]+)?\.md$/.test(f)).sort().forEach(f => { (groups[f.slice(0, 2)] = groups[f.slice(0, 2)] || []).push(f); });
const playSrc = fs.readdirSync(path.join(SRC, 'play')).filter(f => f.endsWith('.js')).sort().map(f => fs.readFileSync(path.join(SRC, 'play', f), 'utf8')).join('\n');
const docs = Object.keys(groups).sort().map(key => {
  const raw = groups[key].map(f => fs.readFileSync(path.join(SRC, 'days', f), 'utf8').trim()).join('\n\n');
  const d = parseDoc(raw, key), n = parseInt(d.meta.n || key, 10), entry = DAYS.find(a => a.n === n);
  const fail = m => { throw new Error('Day ' + key + ': ' + m); };
  if (!entry) fail('not in the syllabus');
  if (n !== parseInt(key, 10)) fail('has n: ' + d.meta.n);
  if (!d.play.id || !d.play.title) fail('needs a play section with id and title');
  if (playSrc.indexOf("HF.play['" + d.play.id + "']") < 0) fail('playground "' + d.play.id + '" is not defined in src/play');
  if (d.play.tasks.length < 3) fail('needs at least 3 playground tasks');
  if (d.scenario.steps.length !== 2) fail('needs a scenario with exactly 2 decisions, has ' + d.scenario.steps.length);
  d.scenario.steps.forEach((s, i) => { if (s.o.length < 3 || s.o.filter(o => o.r === 2).length !== 1 || s.o.some(o => !o.fb)) fail('scenario decision ' + (i + 1) + ' needs 3 or more options, exactly one * best, and feedback after " :: " on each'); });
  /* Scenario options are written best, acceptable, weak. The page shows them in an order fixed by the day and the decision,
     so the best one is not always first and a reader's saved answers keep their meaning from one build to the next. */
  d.scenario.steps.forEach((s, i) => {
    let h = (Math.imul(n, 2654435761) + Math.imul(i + 1, 40503) + 1214) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15; h >>>= 0;
    const best = s.o.find(o => o.r === 2), rest = s.o.filter(o => o !== best); if ((h >>> 8) & 1) rest.reverse();
    rest.splice(h % s.o.length, 0, best); s.o = rest;
  });
  if (d.quiz.length !== 5) fail('needs 5 quiz questions, has ' + d.quiz.length);
  d.quiz.forEach((q, i) => { if (q.a < 0 || q.o.length < 3 || !q.why) fail('quiz question ' + (i + 1) + ' needs options, one * answer and a ! explanation'); });
  if (d.work.length !== 4) fail('needs 4 field-work prompts, has ' + d.work.length);
  const goals = (d.meta.goals || '').split('|').map(s => s.trim()).filter(Boolean);
  if (goals.length < 3) fail('needs 3 goals in the header');
  const words = countWords(d.body), rendered = renderBody(d.body);
  return Object.assign(d, entry, { title: d.meta.title || entry.title, summary: d.meta.summary || entry.blurb, updated: d.meta.updated || '', goals, words, min: Math.max(1, Math.round(words / WPM)), html: rendered.html, toc: rendered.toc, stageObj: STAGES[entry.stage - 1], partObj: PARTS[entry.part - 1] });
});
const byN = {}; docs.forEach(d => { byN[d.n] = d; });
const totals = { words: docs.reduce((a, d) => a + d.words, 0), questions: docs.reduce((a, d) => a + d.quiz.length, 0), decisions: docs.reduce((a, d) => a + d.scenario.steps.length, 0), prompts: docs.reduce((a, d) => a + d.work.length, 0) };
const partWord = ['', 'one', 'two', 'three', 'four', 'five'];

/* ---------- Shared chrome ---------- */
const themeBoot = "<script>try{var t=localStorage.getItem('st:theme');if(t)document.documentElement.setAttribute('data-theme',t)}catch(e){}</script>";
const NAV = [['index.html', 'All 60 days', 'home'], ['playgrounds.html', 'Playgrounds', 'play'], ['glossary.html', 'Glossary', 'glossary'], ['notes.html', 'Field notes', 'notes'], ['about.html', 'About', 'about']];
function head(title, desc) {
  return '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(desc) + '">\n<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:type" content="article">\n<meta name="author" content="' + SITE.author + '">\n<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">\n<link rel="stylesheet" href="assets/site.css">\n' + themeBoot + '\n</head>\n';
}
function topbar(active) {
  return '<a class="skip" href="#content">Skip to content</a>\n<header class="top"><div class="top-in">' +
    '<a class="home-link" href="' + SITE.authorUrl + '/">rupeshkoirala.com</a>' +
    '<a class="brand" href="index.html"><span class="brand-mark" aria-hidden="true">' + art.mark() + '</span><span class="brand-text"><b>' + SITE.name + '</b><small>by ' + SITE.author + '</small></span></a>' +
    '<nav class="top-nav" aria-label="Site">' + NAV.map(l => '<a href="' + l[0] + '"' + (active === l[2] ? ' aria-current="page"' : '') + '>' + l[1] + '</a>').join('') + '</nav>' +
    '<div class="top-tools"><a class="pill" id="topProgress" href="index.html#map" title="Days you have completed">0 / ' + TOTAL + '</a><button class="icon-btn" id="themeBtn" type="button" aria-label="Switch between light and dark theme">' + art.icon('theme') + '</button><button class="icon-btn menu-btn" id="menuBtn" type="button" aria-expanded="false" aria-controls="rail" aria-label="Open the menu">' + art.icon('menu') + '</button></div>' +
    '</div></header>\n';
}
function rail(cur) {
  let h = '<aside class="rail" id="rail" aria-label="Contents"><div class="rail-in"><a class="rail-home" href="' + SITE.authorUrl + '/">Back to rupeshkoirala.com</a>';
  h += '<nav class="rail-site">' + NAV.map(l => '<a href="' + l[0] + '">' + l[1] + '</a>').join('') + '</nav>';
  PARTS.forEach(p => {
    h += '<p class="rail-part">Part ' + partWord[p.n] + ': ' + esc(p.name) + '</p>';
    STAGES.filter(s => s.part === p.n).forEach(s => {
      const open = cur ? cur.stage === s.n : s.n === 1;
      h += '<details class="rail-track s' + s.n + '"' + (open ? ' open' : '') + '><summary class="rail-stage-name"><span>' + esc(s.key) + '</span> ' + esc(s.name) + '</summary>';
      DAYS.filter(a => a.stage === s.n).forEach(a => {
        const inner = '<span class="rail-n">' + a.n + '</span><span class="rail-t">' + esc(a.title) + '</span>';
        h += byN[a.n] ? '<a class="rail-day" href="' + a.file + '" data-day="' + a.n + '"' + (cur && cur.n === a.n ? ' aria-current="page"' : '') + '>' + inner + '</a>' : '<span class="rail-day is-soon">' + inner + '</span>';
      });
      h += '</details>';
    });
  });
  return h + '</div></aside>\n';
}
function footer() {
  return '<footer class="foot"><div class="foot-in"><p><b>' + SITE.name + '</b> is a project by <a href="' + SITE.authorUrl + '">' + SITE.author + '</a>. &copy; ' + SITE.year + '. More at <a href="' + SITE.authorUrl + '/">rupeshkoirala.com</a>.</p><p class="small">For education. Your progress, answers and notes are stored in this browser and are never sent anywhere.</p></div></footer>\n';
}
const ROUTES = [];
function page(o) {
  if (o.route) ROUTES.push({ route: o.route, kind: o.kind, day: o.n || 0, cls: o.cls || '', nav: o.active || '', html: o.html, json: o.json || null });
  return head(o.title, o.desc) + '<body data-page="' + o.kind + '"' + (o.n ? ' data-day="' + o.n + '"' : '') + ' class="' + (o.cls || '') + '">\n' + topbar(o.active) + '<div class="shell">\n' + rail(o.doc || null) + '<main class="main" id="content">\n' + o.html + '\n</main>\n</div>\n' + footer() + (o.json ? '<script type="application/json" id="pageData">' + JSON.stringify(o.json).replace(/</g, '\\u003c') + '</script>\n' : '') + '<script src="assets/data.js"></script>\n' + (o.play ? '<script src="assets/play.js"></script>\n' : '') + '<script src="assets/app.js"></script>\n</body>\n</html>\n';
}
const fmtDate = s => { const m = String(s).match(/^(\d{4})-(\d{2})/); return m ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][+m[2] - 1] + ' ' + m[1] : ''; };
const playCard = (d, lazy) => '<div class="pg" ' + (lazy ? 'data-lazy="1" ' : '') + 'data-play="' + esc(d.play.id) + '" data-day="' + d.n + '"><noscript><p class="noscript-note">This playground needs JavaScript.</p></noscript></div>';

/* ---------- Day page ---------- */
function dayPage(d) {
  const st = d.stageObj, prev = docs.filter(x => x.n < d.n).pop(), next = docs.find(x => x.n > d.n);
  let h = '<article class="day s' + st.n + '">';
  h += '<header class="hero"><div class="hero-art" aria-hidden="true">' + art.heroArt(d.n) + '</div><div class="hero-text"><p class="eyebrow">Part ' + partWord[d.part] + ' &middot; ' + esc(st.key) + ' &middot; Day ' + d.n + ' of ' + TOTAL + '</p><h1>' + esc(d.title) + '</h1><p class="lede">' + inline(d.summary) + '</p>' +
    '<ul class="chips"><li><a href="#lesson" data-part="lesson"><span class="chip-tick" aria-hidden="true"></span>Lesson <b>' + d.min + ' min</b></a></li><li><a href="#play" data-part="play"><span class="chip-tick" aria-hidden="true"></span>Playground <b>10 min</b></a></li><li><a href="#scenario" data-part="scenario"><span class="chip-tick" aria-hidden="true"></span>Scenario <b>2 decisions</b></a></li><li><a href="#quiz" data-part="quiz"><span class="chip-tick" aria-hidden="true"></span>Quiz <b>5 questions</b></a></li><li><a href="#work" data-part="work"><span class="chip-tick" aria-hidden="true"></span>Field work <b>30 min</b></a></li></ul></div></header>';
  h += '<section class="goals"><h2>By the end of today you can</h2><ul>' + d.goals.map(g => '<li>' + inline(g) + '</li>').join('') + '</ul></section>';
  h += '<section class="prose" id="lesson">' + d.html + '<span id="lessonEnd"></span></section>';
  h += '<section class="card" id="play"><div class="card-head"><p class="kicker">Playground &middot; 10 minutes</p><h2>' + esc(d.play.title) + '</h2></div>' + (d.play.blurb ? '<p class="card-intro">' + inline(d.play.blurb) + '</p>' : '') + playCard(d) +
    '<div class="lab-tasks"><h3>Try these</h3><ol>' + d.play.tasks.map((t, i) => '<li><label><input type="checkbox" data-lab="' + i + '"><span>' + inline(t) + '</span></label></li>').join('') + '</ol></div></section>';
  h += '<section class="card" id="scenario"><div class="card-head"><p class="kicker">Scenario &middot; 2 decisions</p><h2>What would you do?</h2></div><p class="sc-intro">' + inline(d.scenario.intro) + '</p><div id="scBody"></div></section>';
  h += '<section class="card quiz" id="quiz"><div class="card-head"><p class="kicker">Quiz &middot; 5 questions</p><h2>Check what stayed</h2></div><div id="quizBody"></div></section>';
  h += '<section class="card" id="work"><div class="card-head"><p class="kicker">Field work &middot; 30 minutes</p><h2>Take it outside</h2></div><p class="card-intro">Do these away from this page, then write down what happened. Your notes are saved in this browser and collected on the <a href="notes.html">Field notes</a> page.</p><div class="ws" id="wsBody"></div><p class="ws-saved" id="wsSaved" aria-live="polite"></p></section>';
  if (d.terms.length) h += '<section class="terms"><h2>Words to keep</h2><dl>' + d.terms.map(x => '<div><dt>' + esc(x.term) + '</dt><dd>' + inline(x.def) + '</dd></div>').join('') + '</dl></section>';
  if (d.deeper) h += '<section class="sources deeper"><h2>Watch, read and listen</h2>' + marked.parse(d.deeper) + '</section>';
  if (d.sources.length) h += '<section class="sources"><h2>Sources for current facts' + (d.updated ? ' <span class="small">checked ' + fmtDate(d.updated) + '</span>' : '') + '</h2><ul>' + d.sources.map(x => '<li><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.title) + '</a>' + (x.note ? ' ' + inline(x.note) : '') + '</li>').join('') + '</ul></section>';
  h += '<nav class="pager" aria-label="Day navigation">' + (prev ? '<a class="btn ghost" href="' + prev.file + '">&larr; Day ' + prev.n + '</a>' : '<a class="btn ghost" href="index.html">&larr; All days</a>') + '<div class="pager-right"><span id="doneState"></span><button class="btn" id="doneBtn" type="button" data-next="' + (next ? next.file : 'index.html') + '">Mark day ' + d.n + ' complete</button></div></nav>';
  h += '</article>';
  return page({ route: 'day-' + pad2(d.n), kind: 'day', n: d.n, doc: d, active: 'home', play: true, title: 'Day ' + d.n + ': ' + d.title + ' | ' + SITE.name, desc: d.summary, html: h, json: { n: d.n, quiz: d.quiz, scenario: d.scenario.steps, work: d.work, tasks: d.play.tasks.length } });
}

/* ---------- Index ---------- */
function indexPage() {
  const first = docs[0];
  let h = '<section class="home-hero"><div class="home-hero-text"><p class="eyebrow">' + SITE.tagline + '</p><h1>' + SITE.name + '</h1><p class="lede">A 60-day course in how the ordinary things around you are made: films and songs, the screens they reach you on, clothes and fabric, plastics, paper and banknotes, houses and furniture, paint and color. Each day teaches the words and rules that people inside the trade use. One hour a day, and every day has something to play with.</p>' +
    '<div class="cta">' + (first ? '<a class="btn big" id="continueBtn" href="' + first.file + '">Start with day ' + first.n + '</a>' : '') + '<span class="small" id="continueNote"></span></div>' +
    '<ul class="facts"><li><b>' + docs.length + '</b> of ' + TOTAL + ' days published</li><li><b>' + docs.length + '</b> playgrounds</li><li><b>' + totals.questions + '</b> quiz questions</li><li><b>' + totals.words.toLocaleString('en-US') + '</b> words</li></ul></div>' +
    '<div class="home-hero-art">' + art.coverArt(STAGES) + '</div></section>';
  h += '<section class="how"><h2>How a day works</h2><ol class="how-grid"><li><i>10 to 12 min</i><b>Lesson</b><span>How the thing is made, who makes it and the words they use, with diagrams. Dated facts carry the month they were checked.</span></li><li><i>10 min</i><b>Playground</b><span>A simulator you can run: a camera lens, a lighting rig, a mixing desk, a denim wash, a paint mixer.</span></li><li><i>2 decisions</i><b>Scenario</b><span>A situation from work, a shop or a friend\'s project where the day\'s subject comes up, and what you might do.</span></li><li><i>5 questions</i><b>Quiz</b><span>Each answer comes with an explanation. Wrong answers teach as much as right ones.</span></li><li><i>30 min</i><b>Field work</b><span>Something to look at, take apart, visit or ask a maker about, and a place to write down what you noticed.</span></li></ol></section>';
  h += '<section class="climb" id="map"><div class="section-head"><h2>The tape</h2><p class="small" id="mapNote">Sixty days in eight stages. Outlined squares are published and fill in as you complete them. Dashed ones are coming.</p></div><div class="grid100" role="list">' +
    STAGES.map(s => '<div class="g-row s' + s.n + '" role="listitem"><span class="g-label">' + s.n + '. ' + esc(s.name) + '</span><span class="g-cells">' + DAYS.filter(a => a.stage === s.n).map(a => byN[a.n] ? '<a href="' + a.file + '" data-day="' + a.n + '" title="Day ' + a.n + '. ' + esc(a.title) + '"><span>' + a.n + '</span></a>' : '<span class="is-soon" title="Day ' + a.n + '. ' + esc(a.title) + ' (not yet published)"><span>' + a.n + '</span></span>').join('') + '</span></div>').join('') + '</div></section>';
  h += '<section class="stages"><h2>Four parts, eight stages</h2>';
  PARTS.forEach(p => {
    h += '<div class="part-head"><p class="eyebrow">Part ' + partWord[p.n] + ' &middot; days ' + p.from + ' to ' + p.to + '</p><h3>' + esc(p.name) + '</h3><p>' + esc(p.blurb) + '</p></div>';
    STAGES.filter(s => s.part === p.n).forEach(s => {
      const list = DAYS.filter(a => a.stage === s.n), pub = list.filter(a => byN[a.n]);
      h += '<div class="stage s' + s.n + '" id="stage-' + s.n + '"><div class="stage-head"><p class="stage-camp">' + esc(s.key) + ' &middot; days ' + s.from + ' to ' + s.to + '</p><h3>' + esc(s.name) + '</h3><p>' + esc(s.blurb) + '</p><p class="small">' + pub.length + ' of ' + list.length + ' published</p></div><ol class="day-list">' +
        list.map(a => { const d = byN[a.n]; return d ? '<li><a href="' + a.file + '" data-day="' + a.n + '"><span class="dl-n">' + a.n + '</span><span class="dl-body"><b>' + esc(d.title) + '</b><span>' + inline(d.summary) + '</span></span><span class="dl-m">' + (d.min + 50) + ' min</span></a></li>' : '<li><span class="dl-row is-soon"><span class="dl-n">' + a.n + '</span><span class="dl-body"><b>' + esc(a.title) + '</b><span>' + esc(a.blurb) + '</span></span><span class="dl-m">Coming</span></span></li>'; }).join('') + '</ol></div>';
    });
  });
  h += '</section>';
  h += '<section class="honest prose"><h2>What this is</h2><p>Most of what you touch in a day was made by people who share a private vocabulary. A cinematographer says a scene is lit low key. A tailor says a jacket has a half canvas. A builder says a wall is balloon framed. A printer says a job runs four color. The rest of us use the result every day without knowing any of it.</p><p>Shop Talk teaches that layer on purpose, from zero: how each thing is made, who does each job, the words they use, and how to tell good work from cheap work. It does not repeat the money and investing material from Zero to Unicorn or the tax and law in Fine Print. Where money appears here, it is the money of a trade: what a film earns, how a song pays, what a banknote costs to print.</p><p>Each day ends with field work because the fastest way to make this knowledge yours is to read the credits to the end, turn a garment inside out, or ask someone who makes things for a living.</p></section>';
  return page({ route: 'home', kind: 'home', active: 'home', title: SITE.name + ' | ' + SITE.tagline, desc: 'A 60-day course in how everyday things are made, from films and songs to jeans, plastics, banknotes, houses and paint, with a playground in every session.', html: h, cls: 'home' });
}

/* ---------- Playgrounds, glossary, notes, about ---------- */
function playgroundsPage() {
  const h = '<header class="page-head"><p class="eyebrow">' + docs.length + ' so far</p><h1>Playgrounds</h1><p class="lede">Every simulator and explorer from the course in one place. Open one to run it. Each belongs to a day, and the lesson there explains what you are looking at.</p></header><div class="play-list">' +
    docs.map(d => '<details class="play-item s' + d.stage + '"><summary><span class="dl-n">' + d.n + '</span><span class="dl-body"><b>' + esc(d.play.title) + '</b><span>' + inline(d.play.blurb || '') + '</span></span></summary><div class="play-item-body">' + playCard(d, true) + '<p class="small">From <a href="' + d.file + '">day ' + d.n + ': ' + esc(d.title) + '</a></p></div></details>').join('') + '</div>';
  return page({ route: 'playgrounds', kind: 'playgrounds', active: 'play', play: true, title: 'Playgrounds | ' + SITE.name, desc: 'Simulators and explorers from the Shop Talk course.', html: h });
}
function glossaryPage() {
  const all = []; docs.forEach(d => d.terms.forEach(t => all.push(Object.assign({ n: d.n, file: d.file }, t))));
  const seen = {}, dup = []; const uniq = all.filter(t => { const k = t.term.toLowerCase(); if (seen[k]) { dup.push(t.term + ' (day ' + t.n + ', first in day ' + seen[k] + ')'); return false; } seen[k] = t.n; return true; }).sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const h = '<header class="page-head"><p class="eyebrow">' + uniq.length + ' words and names</p><h1>Glossary</h1><p class="lede">Every term the lessons ask you to keep, with the day that introduces it.</p><label class="small" for="glossSearch">Filter the glossary</label><input class="search" id="glossSearch" type="search" placeholder="Type a term, for example gaffer" autocomplete="off"></header><dl class="gloss" id="gloss">' +
    uniq.map(t => '<div><dt>' + esc(t.term) + '</dt><dd>' + inline(t.def) + ' <a class="gloss-day" href="' + t.file + '">Day ' + t.n + '</a></dd></div>').join('') + '</dl><p class="small" id="glossEmpty" hidden>No term matches that. Try a shorter word.</p>';
  return { html: page({ route: 'glossary', kind: 'glossary', active: 'glossary', title: 'Glossary | ' + SITE.name, desc: 'The trade words from the Shop Talk course, in plain language.', html: h }), count: uniq.length, dup };
}
function notesPage() {
  const h = '<header class="page-head"><p class="eyebrow">Your field work</p><h1>Field notes</h1><p class="lede">Everything you wrote in the field-work boxes, day by day. It lives only in this browser. Copy it out as text or print it.</p><div class="cta"><button class="btn" id="notesCopy" type="button">Copy as text</button><button class="btn ghost" id="notesPrint" type="button">Print</button><span class="small" id="notesSaid" aria-live="polite"></span></div></header><div class="workbook" id="notesBody"></div>';
  return page({ route: 'notes', kind: 'notes', active: 'notes', title: 'Field notes | ' + SITE.name, desc: 'Your field-work notes from the Shop Talk course.', html: h });
}
function aboutPage() {
  let h = '<header class="page-head"><p class="eyebrow">How it is put together</p><h1>About</h1><p class="lede">' + SITE.name + ' is a plan for sixty daily sessions in four parts. ' + docs.length + (docs.length === 1 ? ' is' : ' are') + ' published so far.</p></header><div class="prose">';
  h += '<h2>Who it is for</h2><p>Curious adults who use films, music, clothes, furniture and buildings every day and want to know how they are made and how the people who make them talk. It assumes no background and explains every term the first time it appears.</p>';
  h += '<h2>How each day is built</h2><ul><li>A lesson of about 1,500 to 2,000 words with original diagrams.</li><li>A playground: a simulator or explorer that runs in the page.</li><li>A scenario with two decisions, set at work or among friends.</li><li>A five-question quiz with an explanation for every answer.</li><li>Thirty minutes of field work away from the screen.</li></ul>';
  h += '<h2>Accuracy</h2><ul><li>Methods and history are stable. Prices, figures, awards and rules are not. Facts about the present carry the month they were last checked and are listed with sources below.</li><li>The simulators use simplified models. Each one says so and says what it leaves out.</li><li>Where people in a trade disagree, for example about film against digital, the lesson reports the argument and does not settle it.</li></ul>';
  h += '<h2>Your data</h2><p>Which days you have completed, your quiz and scenario answers, your checked playground tasks and your field notes are stored in your browser&rsquo;s local storage. Nothing is sent to a server and there are no trackers.</p>';
  h += '<h2>Published so far</h2><div class="table-wrap"><table class="narrow"><thead><tr><th>Day</th><th class="n">Words</th><th class="n">Lesson minutes</th></tr></thead><tbody>' + docs.map(d => '<tr><th><a href="' + d.file + '">' + d.n + '. ' + esc(d.title) + '</a></th><td class="n">' + d.words.toLocaleString('en-US') + '</td><td class="n">' + d.min + '</td></tr>').join('') + '<tr><th>Total</th><td class="n">' + totals.words.toLocaleString('en-US') + '</td><td class="n">' + docs.reduce((a, d) => a + d.min, 0) + '</td></tr></tbody></table></div>';
  const src = []; docs.forEach(d => d.sources.forEach(s => src.push(Object.assign({ n: d.n }, s))));
  if (src.length) h += '<h2 id="sources">Sources for current facts</h2><ul class="source-list">' + src.map(s => '<li><span class="gloss-day">Day ' + s.n + '</span> <a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a>' + (s.note ? ' ' + inline(s.note) : '') + '</li>').join('') + '</ul>';
  h += '<h2>Credits</h2><p>Text typeface: Literata. Interface typeface: Hanken Grotesk. Figures: JetBrains Mono. All three are open source under the SIL Open Font License and are served from this site. Diagrams and simulators are original and generated with the site. Company, product and film names are used to describe them. This site is not affiliated with any of them.</p></div>';
  return page({ route: 'about', kind: 'about', active: 'about', cls: 'about', title: 'About | ' + SITE.name, desc: 'How the Shop Talk course is written, checked and sourced.', html: h });
}

/* ---------- Write ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
['', 'assets', 'assets/fonts', 'assets/img'].forEach(d => fs.mkdirSync(path.join(OUT, d), { recursive: true }));
const write = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
docs.forEach(d => write(d.file, dayPage(d)));
write('index.html', indexPage());
write('playgrounds.html', playgroundsPage());
const g = glossaryPage(); write('glossary.html', g.html);
write('notes.html', notesPage());
write('about.html', aboutPage());
write('404.html', page({ kind: 'missing', active: '', title: 'Page not found | ' + SITE.name, desc: 'Page not found.', html: '<header class="page-head"><p class="eyebrow">Not in stock</p><h1>Page not found</h1><p class="lede">That page does not exist, or the day is not published yet. Go back to <a href="index.html">all 60 days</a>.</p></header>' }));
write('assets/site.css', ['fonts.css', 'course.css', 'shared.css', 'shoptalk.css'].map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n'));
write('assets/app.js', fs.readFileSync(path.join(SRC, 'app.js'), 'utf8'));
write('assets/play.js', playSrc);
write('assets/img/favicon.svg', art.favicon());
write('assets/data.js', 'window.HFD=' + JSON.stringify({ site: SITE, total: TOTAL, stages: STAGES.map(s => ({ n: s.n, name: s.name })), days: docs.map(d => ({ n: d.n, title: d.title, stage: d.stage, file: d.file, work: d.work.map(w => w.q) })) }).replace(/</g, '\\u003c') + ';\n');
[['literata', 'literata-latin-wght-normal.woff2'], ['literata', 'literata-latin-wght-italic.woff2'], ['hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2'], ['jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2']].forEach(f => { const from = path.join(__dirname, 'node_modules', '@fontsource-variable', f[0], 'files', f[1]); if (fs.existsSync(from)) fs.copyFileSync(from, path.join(OUT, 'assets/fonts', f[1])); else console.warn('Font missing:', f[1]); });
['literata', 'hanken-grotesk', 'jetbrains-mono'].forEach(f => { const lic = path.join(__dirname, 'node_modules', '@fontsource-variable', f, 'LICENSE'); if (fs.existsSync(lic)) fs.copyFileSync(lic, path.join(OUT, 'assets/fonts', 'LICENSE-' + f + '.txt')); });

/* ---------- Single-page preview (dist/preview) ----------
   The same content as one page with in-page navigation, for hosts that show a single document, such as a claude.ai Artifact.
   index.html is a fragment with no <html>, <head> or <body>: the host supplies those. tools/preview-test.html wraps it for local testing. */
(function preview() {
  const PRE = path.join(__dirname, 'dist', 'preview');
  fs.rmSync(PRE, { recursive: true, force: true }); fs.mkdirSync(PRE, { recursive: true });
  const spa = h => String(h)
    .replace(/(href|data-next)="index\.html(#[a-z0-9-]+)?"/g, '$1="#home"')
    .replace(/(href|data-next)="day-(\d\d)-[a-z0-9-]+\.html(#[a-z0-9-]+)?"/g, '$1="#day-$2"')
    .replace(/(href|data-next)="(playgrounds|glossary|notes|about)\.html(#[a-z0-9-]+)?"/g, '$1="#$2"');
  const navRoute = { home: 'home', play: 'playgrounds', glossary: 'glossary', notes: 'notes', about: 'about' };
  const pages = {}; ROUTES.forEach(r => { pages[r.route] = { kind: r.kind, day: r.day, cls: r.cls, nav: navRoute[r.nav] || '', html: spa(r.html), json: r.json }; });
  const data = { site: SITE, total: TOTAL, stages: STAGES.map(s => ({ n: s.n, name: s.name })), days: docs.map(d => ({ n: d.n, title: d.title, stage: d.stage, file: '#day-' + pad2(d.n), work: d.work.map(w => w.q) })) };
  const js = o => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028|\u2029/g, '');
  fs.writeFileSync(path.join(PRE, 'pages.js'), 'window.HFD=' + js(data) + ';\nwindow.HFPAGES=' + js(pages) + ';\n');
  fs.writeFileSync(path.join(PRE, 'play.js'), playSrc);
  fs.writeFileSync(path.join(PRE, 'app.js'), fs.readFileSync(path.join(SRC, 'app.js'), 'utf8'));
  const font = (family, style, weight, pkg, file) => { const f = path.join(__dirname, 'node_modules', '@fontsource-variable', pkg, 'files', file); return fs.existsSync(f) ? '@font-face{font-family:"' + family + '";font-style:' + style + ';font-weight:' + weight + ';font-display:swap;src:url(data:font/woff2;base64,' + fs.readFileSync(f).toString('base64') + ') format("woff2")}\n' : ''; };
  const fonts = font('Literata', 'normal', '200 900', 'literata', 'literata-latin-wght-normal.woff2') + font('Literata', 'italic', '200 900', 'literata', 'literata-latin-wght-italic.woff2') + font('Hanken Grotesk', 'normal', '100 900', 'hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2') + font('JetBrains Mono', 'normal', '100 800', 'jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2');
  fs.writeFileSync(path.join(PRE, 'site.css'), ['course.css', 'shared.css', 'shoptalk.css', 'preview.css'].map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + '\n' + fonts);
  const router = "(function(){var P=window.HFPAGES||{},main=document.getElementById('content'),pd=document.getElementById('pageData'),cur=null,ready=false;" +
    "function route(){var h=location.hash.slice(1);return P[h]?h:null}" +
    "function show(n){var p=P[n];if(!p)return;cur=n;var b=document.body;b.setAttribute('data-page',p.kind);if(p.day)b.setAttribute('data-day',p.day);else b.removeAttribute('data-day');b.classList.remove('home','about');if(p.cls)b.classList.add(p.cls);" +
    "main.innerHTML=p.html;pd.textContent=JSON.stringify(p.json);" +
    "var l=document.querySelectorAll('.rail-day,.top-nav a'),i,h;for(i=0;i<l.length;i++){h=l[i].getAttribute('href');if(h==='#'+n||(l[i].parentNode.className==='top-nav'&&h==='#'+p.nav))l[i].setAttribute('aria-current','page');else l[i].removeAttribute('aria-current')}" +
    "var a=document.querySelector('.rail-day[href=\"#'+n+'\"]'),d=a&&a.closest('details');if(d)d.open=true;" +
    "try{sessionStorage.setItem('st:route',n)}catch(e){}if(ready&&window.HF&&HF.boot)HF.boot()}" +
    "var first=route(),anchor=first?'':location.hash.slice(1);if(!first){try{first=sessionStorage.getItem('st:route')}catch(e){}}if(!P[first])first='home';show(first);" +
    "window.HFROUTE={ready:function(){ready=true;if(anchor){var t=document.getElementById(anchor);if(t)t.scrollIntoView()}}};" +
    "window.addEventListener('hashchange',function(){var n=route();if(n){if(n!==cur)show(n);try{window.scrollTo({top:0,left:0,behavior:'instant'})}catch(e){window.scrollTo(0,0)}}})})();";
  const shell = '<title>' + SITE.name + '</title>\n<meta name="claude:search" content="A 60-day course on how everyday things are made, starting with film: each day has a lesson, a simulator, a scenario, a quiz and field work. Readers learn the trade words of cinematographers, editors, costume designers and sound mixers. It looks like a clean course site with a measuring-tape banner and stage-colored tiles.">\n<meta name="claude:viewport-fit-sides" content="cover">\n<meta name="description" content="A 60-day course in how everyday things are made.">\n<link rel="stylesheet" href="site.css">\n' +
    spa(topbar('')) + '<div class="shell">\n' + spa(rail(null)) + '<main class="main" id="content"><p class="lede">Loading the course.</p></main>\n</div>\n' + footer() +
    '<script type="application/json" id="pageData">null</script>\n<script src="pages.js"></script>\n<script src="play.js"></script>\n<script>' + router + '</script>\n<script src="app.js"></script>\n<script>if(window.HFROUTE)HFROUTE.ready();</script>\n';
  fs.writeFileSync(path.join(PRE, 'index.html'), shell);
  fs.writeFileSync(path.join(PRE, '_local-test.html'), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui}img{max-width:100%}[hidden]{display:none!important}</style></head><body>\n' + shell + '</body></html>\n');
})();
if (g.dup.length) console.warn('Duplicate glossary terms (the first definition is kept): ' + g.dup.join('; '));
/* a reader should not be able to guess a quiz answer from where it sits */
{ const at = [0, 0, 0, 0]; let q4 = 0; docs.forEach(d => d.quiz.forEach(q => { if (q.o.length === 4) { at[q.a]++; q4++; } }));
  if (q4 >= 20 && (Math.max(...at) > q4 * 0.34 || Math.min(...at) < q4 * 0.16)) console.warn('Quiz answers are bunched by position (first to fourth: ' + at.join(', ') + '). Move some so each position holds about a quarter.'); }
console.log(JSON.stringify({ published: docs.length, words: totals.words, quiz: totals.questions, decisions: totals.decisions, prompts: totals.prompts, glossary: g.count, perDay: docs.map(d => d.n + ':' + d.words + 'w/' + d.min + 'm/' + d.terms.length + 't/' + d.sources.length + 's') }));
