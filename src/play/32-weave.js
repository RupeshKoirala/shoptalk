/* Day 23: weave a cloth. Plain, twill and satin on a grid, with thread count and weight. */
(function () {
  'use strict';
  var HF = window.HF;
  var WEAVES = { plain: ['Plain weave (poplin, muslin, canvas)', 1], twill: ['2/1 twill (chino, drill)', 3], twill3: ['3/1 twill (denim, gabardine)', 4], satin: ['5-harness satin (sateen, satin)', 5] };
  function up(w, x, y) { if (w === 'plain') return (x + y) % 2 === 0; if (w === 'twill') return ((x - y) % 3 + 3) % 3 !== 0; if (w === 'twill3') return ((x - y) % 4 + 4) % 4 !== 0; return ((x * 2 - y) % 5 + 5) % 5 === 0; }
  HF.play['weave'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'w', label: 'Weave', opts: Object.keys(WEAVES).map(function (k) { return [k, WEAVES[k][0]]; }), v: 'twill3' },
        { k: 'epi', label: 'Warp threads per inch (ends)', min: 40, max: 300, step: 5, v: 80, fmt: function (v) { return v; } },
        { k: 'ppi', label: 'Weft threads per inch (picks)', min: 40, max: 300, step: 5, v: 50, fmt: function (v) { return v; } },
        { k: 'tex', label: 'Yarn thickness', min: 5, max: 120, step: 1, v: 70, fmt: function (v) { return v + ' tex (grams per km)'; } }
      ],
      presets: [['Shirt poplin', { w: 'plain', epi: 140, ppi: 80, tex: 12 }], ['Bedsheet sateen', { w: 'satin', epi: 200, ppi: 100, tex: 9 }], ['Denim', { w: 'twill3', epi: 70, ppi: 45, tex: 80 }], ['Canvas', { w: 'plain', epi: 60, ppi: 40, tex: 110 }]],
      calc: function (s) {
        var n = 16, c = 26, W = 640, H = 16 * c + 10, d = '<svg viewBox="0 0 ' + W + ' ' + (H) + '" class="sv" role="img"><title>A close-up of the weave: dark squares show the warp thread on top, light ones the weft</title>';
        for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var u = up(s.w, x, y); d += '<rect x="' + (5 + x * c) + '" y="' + (5 + y * c) + '" width="' + (c - 2) + '" height="' + (c - 2) + '" rx="3" fill="' + (u ? '#2f4f86' : '#e8dcc0') + '"/>'; }
        var lx = 5 + n * c + 20;
        d += '<rect x="' + lx + '" y="20" width="18" height="18" rx="3" fill="#2f4f86"/><text x="' + (lx + 26) + '" y="34" class="sv-t">warp on top</text><rect x="' + lx + '" y="50" width="18" height="18" rx="3" fill="#e8dcc0"/><text x="' + (lx + 26) + '" y="64" class="sv-t">weft on top</text>';
        d += '<text x="' + lx + '" y="110" class="sv-s">Warp runs down the roll,</text><text x="' + lx + '" y="126" class="sv-s">weft runs across it.</text></svg>';
        var tc = s.epi + s.ppi, gsm = (s.epi * 39.37 * s.tex / 1000 + s.ppi * 39.37 * s.tex / 1000) * 1.08, oz = gsm / 33.9, float = WEAVES[s.w][1];
        return {
          draw: d,
          stats: [['Thread count', tc, 'warp plus weft per square inch'], ['Fabric weight', Math.round(gsm) + ' g/m²', oz.toFixed(1) + ' oz per square yard'], ['Longest float', float === 1 ? 'none, every crossing' : float - 1 + ' threads', float >= 4 ? 'smooth and lustrous, snags more' : 'tight and hard-wearing']],
          verdict: gsm > 400 ? ['good', 'Heavyweight', 'Workwear, upholstery and heavy denim territory.'] : gsm < 90 ? ['good', 'Lightweight', 'Shirting, sheets and summer dresses.'] : ['good', 'Midweight', 'Trousers, jackets and everyday denim.']
        };
      },
      note: 'Weight is estimated from yarn thickness and density with a small allowance for crimp. Thread counts above about 400 usually count each strand of plied yarn separately, a marketing practice the U.S. Federal Trade Commission has warned against.'
    });
  };
})();
