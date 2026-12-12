/* Day 22: blend fibers and see how the cloth behaves. */
(function () {
  'use strict';
  var HF = window.HF;
  // warmth, breathability, wrinkle resistance, durability, softness, cheapness, sheds microplastics
  var F = { cotton: [4, 8, 3, 6, 7, 7, 0], wool: [9, 8, 8, 6, 6, 3, 0], linen: [2, 10, 1, 8, 5, 4, 0], silk: [6, 7, 4, 4, 10, 1, 0], poly: [5, 2, 9, 9, 5, 10, 10], nylon: [4, 2, 8, 10, 5, 8, 8], visc: [3, 7, 2, 3, 9, 7, 0], elast: [3, 3, 9, 4, 6, 6, 6] };
  var NAMES = { cotton: 'Cotton', wool: 'Wool', linen: 'Linen', silk: 'Silk', poly: 'Polyester', nylon: 'Nylon', visc: 'Viscose (rayon)', elast: 'Elastane (spandex)' };
  var PROPS = ['Warmth', 'Breathability', 'Wrinkle resistance', 'Durability', 'Softness', 'Low cost', 'Sheds microfibers'];
  HF.play['fiber'] = function (root) {
    var opts = Object.keys(F).map(function (k) { return [k, NAMES[k]]; });
    HF.bench(root, {
      inputs: [
        { k: 'a', label: 'Main fiber', opts: opts, v: 'cotton' },
        { k: 'pa', label: 'Share of main fiber', min: 0, max: 100, step: 5, v: 60, fmt: function (v) { return v + '%'; } },
        { k: 'b', label: 'Second fiber', opts: opts, v: 'poly' },
        { k: 'stretch', label: 'Elastane added for stretch', min: 0, max: 10, step: 1, v: 0, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Classic T-shirt', { a: 'cotton', pa: 100, b: 'poly', stretch: 0 }], ['Cheap blend tee', { a: 'cotton', pa: 60, b: 'poly', stretch: 0 }], ['Merino sweater', { a: 'wool', pa: 100, b: 'nylon', stretch: 0 }], ['Stretch jeans', { a: 'cotton', pa: 98, b: 'poly', stretch: 2 }], ['Gym leggings', { a: 'nylon', pa: 80, b: 'poly', stretch: 10 }]],
      calc: function (s) {
        var e = s.stretch / 100, wa = (s.pa / 100) * (1 - e), wb = (1 - s.pa / 100) * (1 - e);
        var sc = PROPS.map(function (_, i) { return F[s.a][i] * wa + F[s.b][i] * wb + F.elast[i] * e; });
        var label = [[s.pa * (1 - e), NAMES[s.a]], [(100 - s.pa) * (1 - e), NAMES[s.b]], [s.stretch, 'Elastane']].filter(function (x) { return x[0] > 0.4; }).sort(function (x, y) { return y[0] - x[0]; }).map(function (x) { return Math.round(x[0]) + '% ' + x[1]; }).join(', ');
        var synth = (['poly', 'nylon'].indexOf(s.a) >= 0 ? wa : 0) + (['poly', 'nylon'].indexOf(s.b) >= 0 ? wb : 0) + e;
        return {
          stats: [['The care label would say', label], ['Synthetic share', Math.round(synth * 100) + '%', synth > 0.5 ? 'made from oil, sheds microfibers in the wash' : 'mostly natural or plant-based fibers'], ['Stretch', s.stretch ? 'yes, ' + s.stretch + '% elastane' : 'only what the knit or weave gives']],
          bars: { title: 'How the cloth behaves, 0 to 10', rows: PROPS.map(function (p, i) { return [p, sc[i], i === 6 ? 'c5' : 'c' + (1 + i % 4), sc[i].toFixed(1)]; }), max: 10 },
          verdict: sc[1] < 4 ? ['warn', 'Sweaty in summer', 'Synthetic fibers absorb little water, so moisture sits on the skin unless the fabric is engineered to wick it.'] : sc[2] < 3 ? ['warn', 'Wrinkles easily', 'Natural plant fibers crease. Blending in some polyester is how shirts become "easy care."'] : ['good', 'A balanced cloth', 'Blends exist to borrow strengths: comfort from one fiber, durability or shape from another.']
        };
      },
      note: 'Scores are rough teaching ratings, not lab measurements. Real behavior depends as much on yarn, weave or knit and finishing as on fiber, and "viscose" covers several processes with very different environmental records.'
    });
  };
})();
