/* Day 59: brew a cup. Ratio, grind and time set strength and extraction. */
(function () {
  'use strict';
  var HF = window.HF;
  var M = { pour: ['Pour-over', 3.5, 0.06], press: ['French press', 4, 0.05], drip: ['Drip machine', 5, 0.055], esp: ['Espresso', 0.5, 0.35] };
  HF.play['brew'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'm', label: 'Method', opts: Object.keys(M).map(function (k) { return [k, M[k][0]]; }), v: 'pour' },
        { k: 'dose', label: 'Coffee', min: 7, max: 40, step: 1, v: 20, fmt: function (v) { return v + ' g'; } },
        { k: 'ratio', label: 'Water to coffee ratio', min: 2, max: 20, step: 0.5, v: 16, fmt: function (v) { return '1:' + v; } },
        { k: 'grind', label: 'Grind', min: 1, max: 10, step: 1, v: 5, fmt: function (v) { return v <= 2 ? 'fine (espresso)' : v <= 4 ? 'medium-fine' : v <= 6 ? 'medium' : v <= 8 ? 'medium-coarse' : 'coarse'; } },
        { k: 'time', label: 'Contact time', min: 0.25, max: 8, step: 0.25, v: 3.5, fmt: function (v) { return v < 1 ? Math.round(v * 60) + ' s' : (+v).toFixed(2).replace(/\.?0+$/, '') + ' min'; } }
      ],
      presets: [['Balanced pour-over', { m: 'pour', dose: 20, ratio: 16, grind: 5, time: 3.5 }], ['Weak and sour', { m: 'pour', dose: 15, ratio: 19, grind: 9, time: 2 }], ['Over-extracted press', { m: 'press', dose: 30, ratio: 15, grind: 2, time: 8 }], ['Espresso shot', { m: 'esp', dose: 18, ratio: 2, grind: 1, time: 0.5 }]],
      calc: function (s) {
        var m = M[s.m], water = s.dose * s.ratio, fine = (11 - s.grind) / 10, ideal = m[1];
        var ey = 20 * (1 - Math.exp(-(s.time / ideal) * (0.5 + fine * 1.2))) / (1 - Math.exp(-1.1)) * (s.m === 'esp' ? 1 : 1);
        ey = Math.max(8, Math.min(28, ey));
        var beverage = water * (s.m === 'esp' ? 0.95 : s.m === 'press' ? 0.9 : 0.88) + s.dose * ey / 100;
        var tds = s.dose * ey / 100 / beverage * 100;
        var str = s.m === 'esp' ? (tds < 7 ? 'thin' : tds > 12 ? 'very strong' : 'espresso strength') : tds < 1.15 ? 'weak' : tds > 1.45 ? 'strong' : 'ideal range';
        var d = '<svg viewBox="0 0 640 220" class="sv" role="img"><title>Brewing control chart: strength against extraction</title><rect class="sv-bg" width="640" height="220" rx="10"/>';
        var X = function (e) { return 60 + (e - 14) / 12 * 540; }, Y = function (t) { return 190 - (t - 0.9) / 0.8 * 170; };
        if (s.m !== 'esp') d += '<rect class="sv-soft" x="' + X(18) + '" y="' + Y(1.45) + '" width="' + (X(22) - X(18)) + '" height="' + (Y(1.15) - Y(1.45)) + '"/><text class="sv-s" x="' + (X(18) + 6) + '" y="' + (Y(1.45) + 14) + '">the "gold cup" box</text>';
        d += '<line class="sv-thin" x1="60" y1="190" x2="600" y2="190"/><line class="sv-thin" x1="60" y1="20" x2="60" y2="190"/><text class="sv-s" x="330" y="212" text-anchor="middle">extraction yield: 14% to 26% (under → over)</text><text class="sv-s" x="66" y="30">stronger</text>';
        var px = X(ey), py = s.m === 'esp' ? 30 : Y(Math.max(0.9, Math.min(1.7, tds)));
        d += '<circle class="sv-acc" cx="' + Math.max(62, Math.min(598, px)) + '" cy="' + py + '" r="9"/></svg>';
        return {
          draw: d,
          stats: [['Water', Math.round(water) + ' g', s.m === 'esp' ? 'out as about ' + Math.round(beverage) + ' g of espresso' : 'about ' + Math.round(beverage) + ' g in the cup'], ['Extraction yield', ey.toFixed(1) + '%', 'share of the coffee dissolved'], ['Strength (TDS)', tds.toFixed(2) + '%', str]],
          verdict: ey < 18 ? ['warn', 'Under-extracted', 'Sour, thin and salty: grind finer, brew longer or use hotter water.'] : ey > 22 ? ['warn', 'Over-extracted', 'Bitter, dry and harsh: grind coarser or shorten the brew.'] : ['good', 'Well extracted', 'Sweet and balanced. Change the ratio to adjust strength without changing extraction.']
        };
      },
      note: 'A simplified model of the Specialty Coffee Association\'s brewing chart. Real extraction depends on the beans, roast, water temperature and chemistry, and technique.'
    });
  };
})();
