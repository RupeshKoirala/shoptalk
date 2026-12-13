/* Day 57: how a fragrance changes on skin. Notes and concentrations. */
(function () {
  'use strict';
  var HF = window.HF;
  var C = { cologne: ['Eau de cologne', 4, 2], edt: ['Eau de toilette', 10, 4], edp: ['Eau de parfum', 17, 7], parfum: ['Parfum (extrait)', 25, 9] };
  HF.play['perfume'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'c', label: 'Concentration', opts: Object.keys(C).map(function (k) { return [k, C[k][0]]; }), v: 'edp' },
        { k: 'top', label: 'Top notes (citrus, herbs)', min: 0, max: 60, step: 5, v: 25, fmt: function (v) { return v + '%'; } },
        { k: 'base', label: 'Base notes (woods, musk, vanilla)', min: 0, max: 60, step: 5, v: 30, fmt: function (v) { return v + '%'; } },
        { k: 'skin', label: 'Skin', opts: [['dry', 'Dry'], ['normal', 'Normal'], ['oily', 'Oily or moisturized']], v: 'normal' }
      ],
      presets: [['Fresh citrus cologne', { c: 'cologne', top: 55, base: 10, skin: 'normal' }], ['Classic floral EDP', { c: 'edp', top: 25, base: 30, skin: 'normal' }], ['Woody parfum', { c: 'parfum', top: 15, base: 55, skin: 'oily' }], ['On dry skin', { c: 'edt', top: 30, base: 25, skin: 'dry' }]],
      calc: function (s) {
        var c = C[s.c], top = s.top, base = s.base, heart = Math.max(0, 100 - top - base), sk = { dry: 0.75, normal: 1, oily: 1.2 }[s.skin];
        var W = 640, H = 200, hours = 12, d = '<svg viewBox="0 0 640 200" class="sv" role="img"><title>How strongly each layer of notes smells over twelve hours</title><rect class="sv-bg" width="640" height="200" rx="10"/>';
        var curve = function (amt, half, cls) { var A = 2.4 * (0.55 + 0.45 * c[1] / 25), p = 'M40 ' + (170 - amt * A); for (var t = 0; t <= hours; t += 0.25) { var y = 170 - amt * A * Math.exp(-t / (half * sk)); p += ' L' + (40 + t / hours * 580) + ' ' + y; } return '<path d="' + p + '" class="' + cls + '" fill="none" stroke-width="3"/>'; };
        d += curve(top, 0.4, 'sv-accs') + curve(heart, 2.5, 'sv-line') + curve(base, 9, 'sv-dash');
        for (var h = 0; h <= hours; h += 2) d += '<text class="sv-s" x="' + (40 + h / hours * 580) + '" y="190" text-anchor="middle">' + h + ' h</text>';
        d += '<text class="sv-s" x="420" y="28">accent: top · solid: heart · dashed: base</text></svg>';
        var last = Math.round(c[2] * sk * (0.6 + base / 100));
        return {
          draw: d,
          stats: [['Aromatic oil in the bottle', 'about ' + c[1] + '%', 'the rest is mostly alcohol'], ['Heart notes', heart + '%', 'florals and spices, the main character'], ['Noticeable for about', last + ' hours', 'varies by person']],
          verdict: top > 45 ? ['warn', 'Bright but brief', 'Citrus and herbal top notes evaporate within minutes. A fragrance that is mostly top notes fades fast, which is why classic colognes are reapplied.'] : base > 45 ? ['good', 'Long-lasting', 'Heavy base notes evaporate slowly and anchor a fragrance for hours. The drydown is what people smell on you all day.'] : ['good', 'Balanced pyramid', 'The top greets you, the heart carries the scent, the base lingers.']
        };
      },
      note: 'A teaching model with simple evaporation curves. Real materials evaporate at their own rates, perfumers use fixatives, and skin, heat and nose differ widely.'
    });
  };
})();
