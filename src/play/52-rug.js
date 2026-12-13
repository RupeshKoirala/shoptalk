/* Day 43: how long does a rug take to make? Knots, tufts and machines. */
(function () {
  'use strict';
  var HF = window.HF;
  var SZ = { s58: ['5 × 8 ft', 5, 8], s810: ['8 × 10 ft', 8, 10], s912: ['9 × 12 ft', 9, 12] };
  HF.play['rug'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'how', label: 'Construction', opts: [['knot', 'Hand-knotted'], ['tuft', 'Hand-tufted (tufting gun)'], ['loom', 'Machine-woven (power loom)']], v: 'knot' },
        { k: 'kpsi', label: 'Knots per square inch (hand-knotted)', min: 40, max: 500, step: 10, v: 120 },
        { k: 'size', label: 'Size', opts: Object.keys(SZ).map(function (k) { return [k, SZ[k][0]]; }), v: 's810' },
        { k: 'day', label: 'Knots one weaver ties per day', min: 4000, max: 14000, step: 500, v: 9000, fmt: function (v) { return v.toLocaleString(); } }
      ],
      presets: [['Village rug, coarse', { how: 'knot', kpsi: 60, size: 's58', day: 9000 }], ['Fine city rug', { how: 'knot', kpsi: 300, size: 's912', day: 10000 }], ['Hand-tufted', { how: 'tuft', kpsi: 120, size: 's810', day: 9000 }], ['Machine-made', { how: 'loom', kpsi: 120, size: 's810', day: 9000 }]],
      calc: function (s) {
        var z = SZ[s.size], sqin = z[1] * z[2] * 144, weavers = Math.max(1, Math.round(z[1] / 3));
        if (s.how !== 'knot') {
          var t = s.how === 'tuft';
          return { stats: [['Making time', t ? 'about 1 to 2 days of gun work, plus backing and drying' : 'about an hour on the loom'], ['What holds the pile', t ? 'latex glue and a cloth backing' : 'interwoven machine yarns'], ['Typical life', t ? 'about 5 to 15 years' : 'about 5 to 20 years']], verdict: ['warn', t ? 'Looks hand-made, is not knotted' : 'Fast and consistent', t ? 'Turn it over: a canvas or felt backing hides the glue. Tufted rugs can shed and the latex can break down over time.' : 'Fringe is often sewn on. The back shows a perfectly regular grid.'] };
        }
        var knots = s.kpsi * sqin, days = knots / s.day / weavers;
        return {
          stats: [['Knots in the rug', (knots / 1e6).toFixed(1) + ' million'], ['Weavers at the loom', weavers, 'about one per 3 ft of width'], ['Time on the loom', Math.round(days) + ' working days', 'about ' + (days / 22).toFixed(1) + ' months'], ['Typical life', '50 years or more', 'with care']],
          bars: { title: 'Person-days of knotting', rows: [['This rug', days * weavers, 'c1', Math.round(days * weavers).toLocaleString()]] },
          verdict: s.kpsi >= 250 ? ['good', 'Fine weave', 'High knot counts allow curved, detailed patterns. On the back, every knot shows as a tiny dot that mirrors the front.'] : ['good', 'Coarser weave', 'Lower counts mean bolder, more geometric designs, typical of tribal and village rugs. Knot count is not the only measure of quality: wool and dyes matter as much.']
        };
      },
      note: 'Knotting speed varies widely with skill, design and knot type, and the figure ignores spinning, dyeing, washing and finishing, which add weeks.'
    });
  };
})();
