/* Day 55: read a nutrition label. Servings, %DV and the food dollar. */
(function () {
  'use strict';
  var HF = window.HF;
  // per serving: [name, serving label, servings per pack, kcal, sat fat g, sodium mg, added sugar g, fiber g, protein g]
  var F = { cereal: ['Breakfast cereal', '1 cup (40 g)', 9, 160, 0.5, 190, 12, 3, 3], soup: ['Canned soup', '1 cup (245 g)', 2, 110, 1, 790, 2, 2, 5], yogurt: ['Flavored yogurt', '1 container (150 g)', 1, 150, 1.5, 70, 14, 0, 6], chips: ['Potato chips', '1 oz (28 g, about 15 chips)', 8, 160, 1.5, 170, 0, 1, 2], bar: ['Granola bar', '1 bar (35 g)', 6, 140, 1, 95, 9, 2, 2] };
  var DV = { sat: 20, sod: 2300, sug: 50, fib: 28 };
  HF.play['label'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'f', label: 'Food', opts: Object.keys(F).map(function (k) { return [k, F[k][0]]; }), v: 'soup' },
        { k: 'eat', label: 'How much you actually eat', min: 0.5, max: 9, step: 0.5, v: 2, fmt: function (v) { return (+v).toFixed(1) + ' servings'; } }
      ],
      presets: [['A whole can of soup', { f: 'soup', eat: 2 }], ['A big bowl of cereal', { f: 'cereal', eat: 2 }], ['Half the bag of chips', { f: 'chips', eat: 4 }], ['One yogurt', { f: 'yogurt', eat: 1 }]],
      calc: function (s) {
        var f = F[s.f], e = s.eat, pct = function (v, d) { return Math.round(v * e / d * 100); };
        var rows = [['Saturated fat', pct(f[4], DV.sat)], ['Sodium', pct(f[5], DV.sod)], ['Added sugars', pct(f[6], DV.sug)], ['Dietary fiber', pct(f[7], DV.fib)]];
        var hi = rows.filter(function (r) { return r[0] !== 'Dietary fiber' && r[1] >= 20; });
        return {
          stats: [['Serving on the label', f[1], f[2] + ' servings per package'], ['Calories you eat', Math.round(f[3] * e), Math.round(f[3]) + ' per serving'], ['Protein', Math.round(f[8] * e) + ' g', 'no %DV usually given']],
          bars: { title: '% Daily Value in what you eat', rows: rows.map(function (r) { return [r[0], r[1], r[0] === 'Dietary fiber' ? 'c3' : r[1] >= 20 ? 'c5' : r[1] <= 5 ? 'c1' : 'c4', r[1] + '%']; }), max: Math.max(100, rows.reduce(function (m, r) { return Math.max(m, r[1]); }, 0)) },
          verdict: hi.length ? ['warn', 'High in ' + hi.map(function (r) { return r[0].toLowerCase(); }).join(' and '), 'The FDA\'s quick guide: 5% DV or less is low, 20% or more is high. Check how many servings you really eat; the label counts one.'] : ['good', 'Nothing high', '5% DV or less is low, 20% or more is high. Fiber is one to look for more of.']
        };
      },
      note: 'Label numbers are made-up but typical. Daily Values are the FDA\'s reference amounts for a 2,000-calorie diet, not personal targets.'
    });
  };
})();
