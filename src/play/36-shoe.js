/* Day 27: cost per wear of shoes built different ways. */
(function () {
  'use strict';
  var HF = window.HF;
  var CON = { cem: ['Cemented (sole glued on)', 0, 2.5], blake: ['Blake stitched', 2, 4], good: ['Goodyear welted', 3, 4.5], sneak: ['Athletic sneaker (molded foam)', 0, 1.2] };
  HF.play['shoe'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'con', label: 'Construction', opts: Object.keys(CON).map(function (k) { return [k, CON[k][0]]; }), v: 'good' },
        { k: 'price', label: 'Price', min: 30, max: 900, step: 10, v: 400, fmt: function (v) { return '$' + v; } },
        { k: 'days', label: 'Days a week you wear them', min: 1, max: 7, step: 1, v: 2, fmt: function (v) { return v + (v === 1 ? ' day' : ' days'); } },
        { k: 'resole', label: 'Cost of a resole', min: 60, max: 250, step: 10, v: 120, fmt: function (v) { return '$' + v; } },
        { k: 'years', label: 'Years to compare', min: 2, max: 20, step: 1, v: 10, fmt: function (v) { return v + ' years'; } }
      ],
      presets: [['Welted boots', { con: 'good', price: 400, days: 2, resole: 120, years: 10 }], ['Mall dress shoes', { con: 'cem', price: 90, days: 2, resole: 120, years: 10 }], ['Daily sneakers', { con: 'sneak', price: 130, days: 5, resole: 120, years: 10 }], ['Blake loafers', { con: 'blake', price: 300, days: 3, resole: 140, years: 10 }]],
      calc: function (s) {
        var c = CON[s.con], wears = s.days * 52, solesLife;
        solesLife = c[2] * 2 / s.days;
        var pairs = 0, resoles = 0, t = 0, solesLeft = c[1];
        while (t < s.years) { pairs++; var life = solesLife; t += life; var n = Math.min(solesLeft, Math.ceil(Math.max(0, s.years - t) / life)); resoles += n; t += n * life; }
        var cost = pairs * s.price + resoles * s.resole, perWear = cost / (wears * s.years);
        return {
          stats: [['Pairs bought over ' + s.years + ' years', pairs], ['Resoles', resoles], ['Total spent', '$' + Math.round(cost).toLocaleString('en-US')], ['Cost per wear', '$' + perWear.toFixed(2)]],
          bars: { title: 'Total spending', rows: [['New pairs', pairs * s.price, 'c1', '$' + (pairs * s.price).toLocaleString('en-US')], ['Resoles', resoles * s.resole, 'c3', '$' + (resoles * s.resole).toLocaleString('en-US')]] },
          verdict: c[1] ? ['good', 'Built to be rebuilt', 'Stitched soles can be replaced, so the leather upper, the part that molds to your foot, keeps going.'] : ['warn', 'Disposable by design', 'Glued and molded soles are light and cheap but usually cannot be replaced, so the shoe ends when the sole does.']
        };
      },
      note: 'A rough model: soles last about four and a half years at two days a week on a welted shoe and less on others, and uppers survive three resoles. Real life depends on walking, weather, rotation and care.'
    });
  };
})();
