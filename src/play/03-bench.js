/* A bench described by data, for playgrounds that are inputs in and readouts out.
   spec = { inputs: [...], presets: [[label, {key: value}]], calc: function (s) { return {...}; }, note: '...' }
   An input is { k, label, min, max, step, v, fmt } (slider), { k, label, opts: [[value, label]], v } (menu, value kept as a string)
   or { k, label, check: true, v } (tick box). calc returns any of
   draw (an SVG string), stats: [[label, value, small]], bars: { title, rows, max, unit }, verdict: [kind, tag, text], lines: [text]. */
(function () {
  'use strict';
  var HF = window.HF, h = HF.h;
  HF.bench = function (root, spec) {
    var s = {}, ctl = {}, fields = [], ticks = [];
    var draw = h('div', { cls: 'pg-draw' }), out = h('div', { cls: 'pg-out' });
    spec.inputs.forEach(function (i) {
      var on = function (v) { s[i.k] = v; paint(); }, c;
      s[i.k] = i.opts ? String(i.v) : i.v;
      if (i.opts) { c = HF.select(i.label, i.opts, String(i.v), on); c.set = function (v) { c.input.value = String(v); }; fields.push(c); }
      else if (i.check) { c = HF.check(i.label, i.v, on); c.set = function (v) { c.querySelector('input').checked = !!v; }; ticks.push(c); }
      else { c = HF.slider(i.label, i.min, i.max, i.step, i.v, i.fmt || function (v) { return String(v); }, on); fields.push(c); }
      ctl[i.k] = c;
    });
    root.appendChild(h('div', { cls: 'pg-inputs' }, fields));
    ticks.forEach(function (c) { root.appendChild(c); });
    if (spec.presets) root.appendChild(h('div', { cls: 'pg-actions' }, spec.presets.map(function (p) {
      return HF.btn(p[0], function () { for (var k in p[1]) { s[k] = typeof s[k] === 'string' ? String(p[1][k]) : p[1][k]; ctl[k].set(p[1][k]); } paint(); });
    })));
    root.appendChild(draw); root.appendChild(out);
    if (spec.note) root.appendChild(h('p', { cls: 'small', text: spec.note }));
    function paint() {
      var r = spec.calc(s) || {};
      draw.hidden = !r.draw; draw.innerHTML = r.draw || '';
      out.textContent = '';
      if (r.stats) out.appendChild(HF.stats(r.stats));
      if (r.bars) { if (r.bars.title) out.appendChild(h('p', { cls: 'pg-h', text: r.bars.title })); var u = r.bars.unit || ''; out.appendChild(HF.bars(r.bars.rows.map(function (x) { var v = x[1], t = x[3] != null ? x[3] : (typeof v === 'number' && Math.round(v) !== v ? (Math.abs(v) >= 1 ? v.toFixed(1) : v.toFixed(2)) : v) + u; return [x[0], v, x[2], t]; }), r.bars.max, u)); }
      if (r.verdict) out.appendChild(HF.verdict(r.verdict[0], r.verdict[1], r.verdict[2]));
      (r.lines || []).forEach(function (t) { out.appendChild(h('p', { cls: 'small', text: t })); });
    }
    paint();
    return { state: s, paint: paint };
  };
})();
