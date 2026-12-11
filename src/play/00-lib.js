/* Shop Talk shared helpers, loaded in the browser before the playgrounds. */
(function (root) {
  'use strict';
  var HF = root.HF = root.HF || {};
  HF.play = HF.play || {};
  HF.esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  HF.clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  HF.rng = function (seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  /* "own 34", "midfield", "opponent's 22" */
  HF.spot = function (yd, short) {
    yd = Math.round(yd);
    if (yd === 50) return 'midfield';
    if (yd < 50) return (short ? 'own ' : 'their own ') + yd;
    return (short ? 'opp ' : "the opponent's ") + (100 - yd);
  };
  HF.ord = function (n) { return ['', '1st', '2nd', '3rd', '4th'][n] || n + 'th'; };
  HF.clock = function (sec) { sec = Math.max(0, Math.round(sec)); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };

  /* ---------- Small DOM helpers for playgrounds (browser only) ---------- */
  HF.h = function (tag, props, kids) {
    var n = document.createElement(tag), k;
    if (props) for (k in props) {
      if (k === 'text') n.textContent = props[k]; else if (k === 'html') n.innerHTML = props[k]; else if (k === 'cls') n.className = props[k];
      else if (k === 'on') { for (var e in props.on) n.addEventListener(e, props.on[e]); }
      else if (props[k] != null && props[k] !== false) n.setAttribute(k, props[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return n;
  };
  var uid = 0;
  HF.slider = function (label, min, max, step, value, fmt, onInput) {
    var id = 'hf-s' + (++uid), out = HF.h('output', { 'for': id, text: fmt(value) });
    var input = HF.h('input', { type: 'range', id: id, min: min, max: max, step: step, value: value, on: { input: function () { out.textContent = fmt(+input.value); onInput(+input.value); } } });
    var wrap = HF.h('div', { cls: 'pg-field' }, [HF.h('label', { 'for': id }, [label, out]), input]);
    wrap.input = input; wrap.set = function (v) { input.value = v; out.textContent = fmt(+v); };
    return wrap;
  };
  HF.select = function (label, options, value, onChange) {
    var id = 'hf-s' + (++uid);
    var sel = HF.h('select', { id: id, on: { change: function () { onChange(sel.value); } } }, options.map(function (o) { return HF.h('option', { value: o[0], text: o[1], selected: o[0] === value ? 'selected' : null }); }));
    var wrap = HF.h('div', { cls: 'pg-field' }, [HF.h('label', { 'for': id, text: label }), sel]); wrap.input = sel; return wrap;
  };
  HF.number = function (label, value, min, max, onChange) {
    var id = 'hf-s' + (++uid);
    var inp = HF.h('input', { type: 'number', id: id, value: value, min: min, max: max, inputmode: 'numeric', on: { input: function () { onChange(HF.clamp(parseFloat(inp.value) || 0, min, max)); } } });
    var wrap = HF.h('div', { cls: 'pg-field' }, [HF.h('label', { 'for': id, text: label }), inp]); wrap.input = inp; return wrap;
  };
  HF.check = function (label, checked, onChange) {
    var inp = HF.h('input', { type: 'checkbox', on: { change: function () { onChange(inp.checked); } } }); inp.checked = !!checked;
    return HF.h('label', { cls: 'pg-check' }, [inp, label]);
  };
  HF.btn = function (label, fn, cls) { return HF.h('button', { type: 'button', cls: 'btn ' + (cls || 'ghost small-btn'), text: label, on: { click: fn } }); };
  HF.stats = function (rows) { return HF.h('dl', { cls: 'stats' }, rows.map(function (r) { return HF.h('div', { cls: 'stat' }, [HF.h('dt', { text: r[0] }), HF.h('dd', null, [String(r[1]), r[2] ? HF.h('small', { text: r[2] }) : null])]); })); };
  HF.verdict = function (kind, tag, text) { return HF.h('p', { cls: 'verdict' }, [HF.h('span', { cls: 'tag ' + (kind || ''), text: tag }), text]); };
  HF.bars = function (rows, max, unit) {
    max = max || Math.max.apply(null, rows.map(function (r) { return Math.abs(r[1]); })) || 1;
    return HF.h('div', { cls: 'bars' }, rows.map(function (r) {
      var bar = HF.h('div', { cls: 'bar ' + (r[2] || 'c1') }); bar.style.width = Math.max(1, Math.abs(r[1]) / max * 100).toFixed(1) + '%';
      return HF.h('div', { cls: 'bar-row' }, [HF.h('div', { cls: 'bar-label', text: r[0] }), HF.h('div', { cls: 'bar-track' }, [bar]), HF.h('div', { cls: 'bar-val', text: r[3] != null ? r[3] : r[1] + (unit || '') })]);
    }));
  };
  HF.onPick = function (svgHost, fn) {
    svgHost.addEventListener('click', function (e) { var g = e.target.closest && e.target.closest('[data-id]'); if (g) fn(g.getAttribute('data-id')); });
    svgHost.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var g = e.target.closest && e.target.closest('[data-id]'); if (g) { e.preventDefault(); fn(g.getAttribute('data-id')); } });
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = HF;
})(typeof window !== 'undefined' ? window : globalThis);
