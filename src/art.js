/* Build-time art for Shop Talk: the day banner (a measuring tape with sixty marks), the cover (eight stage tiles),
   the mark and the favicon. Lesson figures use the shared types in figures.js. */
const { STAGES } = require('./syllabus.js');

/* One outline icon per stage, drawn in a 100 by 100 box. */
const ICONS = {
  1: 'M12 44h76v44H12z M12 44l70-20 4 12-70 20 M32 38l8-14 M54 32l8-14',
  2: 'M52 74V20l28 9v14l-28-9 M52 74a12 9 0 1 1-24 0a12 9 0 1 1 24 0z',
  3: 'M12 22h76v50H12z M38 88h24 M50 72v16',
  4: 'M32 18l-20 15 11 15 8-6v40h38V42l8 6 11-15-20-15c-4 8-11 11-18 11s-14-3-18-11z',
  5: 'M42 12h16v17c10 4 15 12 15 21v38H27V50c0-9 5-17 15-21z M27 60h46',
  6: 'M12 50L50 18l38 32 M22 42v46h56V42 M44 88V64h12v24',
  7: 'M50 14C27 14 12 30 12 50s15 36 34 36c7 0 9-5 6-9s0-9 7-9h11c11 0 19-8 19-21 0-19-17-33-39-33z M34 40h.1 M50 30h.1 M66 40h.1 M32 58h.1',
  8: 'M50 12C38 30 26 44 26 60a24 24 0 0 0 48 0c0-16-12-30-24-48z'
};
exports.icon = name => ({
  theme: '<svg viewBox="0 0 24 24" width="20" height="20" focusable="false" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 24 24" width="20" height="20" focusable="false" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
})[name] || '';

exports.heroArt = (day) => {
  const W = 900, H = 240, x0 = 40, x1 = 860, per = (x1 - x0) / 60, y0 = 128, y1 = 184;
  const st = STAGES.find(s => day >= s.from && day <= s.to) || STAGES[0];
  const X = n => x0 + (n - 0.5) * per, px = x0 + day * per;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" class="hero-svg" focusable="false">';
  s += '<rect width="' + W + '" height="' + H + '" class="st-bg"/>';
  s += '<g transform="translate(' + (W - 190) + ' 6) scale(1.1)"><path d="' + ICONS[st.n] + '" class="st-icon"/></g>';
  s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" rx="6" class="st-tape"/>';
  s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (px - x0).toFixed(1) + '" height="' + (y1 - y0) + '" rx="6" class="st-fill"/>';
  s += '<rect x="' + x0 + '" y="' + y0 + '" width="' + (x1 - x0) + '" height="' + (y1 - y0) + '" rx="6" fill="none" class="st-tape-edge"/>';
  for (let n = 1; n <= 60; n++) {
    const big = n % 5 === 0, x = X(n).toFixed(1);
    s += '<line class="st-tick' + (big ? ' big' : '') + (n <= day ? ' done' : '') + '" x1="' + x + '" x2="' + x + '" y1="' + y0 + '" y2="' + (y0 + (big ? 22 : 12)) + '"/>';
    if (big) s += '<text x="' + x + '" y="' + (y1 - 8) + '" text-anchor="middle" class="st-num">' + n + '</text>';
  }
  s += '<path d="M' + px.toFixed(1) + ' ' + (y0 - 2) + 'l-11 -20h22z" class="st-pin"/>';
  const right = px > W - 300;
  s += '<text x="' + (right ? px - 16 : px + 16).toFixed(1) + '" y="' + (y0 - 14) + '" text-anchor="' + (right ? 'end' : 'start') + '" class="alt">Day ' + day + ' of 60 · ' + st.name + '</text>';
  return s + '</svg>';
};

exports.coverArt = (stages) => {
  const W = 1000, H = 410, cw = 235, ch = 190, gap = 18, ox = 4, oy = 6;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="st-cover" role="img" focusable="false"><title>The eight stages of the course: ' + stages.map(x => x.name).join(', ') + '</title>';
  stages.forEach((st, i) => {
    const cx = ox + (i % 4) * (cw + gap), cy = oy + Math.floor(i / 4) * (ch + gap);
    s += '<g class="tc' + st.n + '"><rect x="' + cx + '" y="' + cy + '" width="' + cw + '" height="' + ch + '" rx="16" class="st-tile"/>';
    s += '<g transform="translate(' + (cx + 18) + ' ' + (cy + 14) + ') scale(.82)"><path d="' + ICONS[st.n] + '" class="st-tile-ic"/></g>';
    const words = st.name.split(' '), lines = [];
    words.forEach(w => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 18) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
    lines.slice(0, 2).forEach((l, k) => { s += '<text x="' + (cx + 20) + '" y="' + (cy + 126 + k * 25) + '" class="st-tile-t">' + l + '</text>'; });
    s += '<text x="' + (cx + 20) + '" y="' + (cy + ch - 14) + '" class="st-tile-n">Days ' + st.from + ' to ' + st.to + '</text></g>';
  });
  return s + '</svg>';
};

exports.mark = () => '<svg viewBox="0 0 32 32" width="30" height="30" focusable="false"><rect width="32" height="32" rx="7" class="mk-bg"/><path d="M7 8h18v12H15l-5 4.5V20H7z" class="mk-ink"/><path d="M11 12v3.5M14.3 12v2M17.6 12v3.5M20.9 12v2" class="mk-ink"/><circle cx="25" cy="24.5" r="2.6" class="mk-dot"/></svg>';
exports.favicon = () => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1d2f3a"/><path d="M7 8h18v12H15l-5 4.5V20H7z M11 12v3.5M14.3 12v2M17.6 12v3.5M20.9 12v2" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="25" cy="24.5" r="2.6" fill="#c9421b"/></svg>';

/* No figure types of its own yet: every ```fig block goes to figures.js. */
exports.has = () => false;
exports.render = () => '';
