/* Day 24: dye and wash a pair of jeans. */
(function () {
  'use strict';
  var HF = window.HF;
  function shade(s) {
    var depth = 1 - Math.pow(0.78, s.dips), wear = Math.min(0.85, s.stone / 120 * 0.45 + s.enzyme / 90 * 0.25 + (s.bleach ? 0.35 : 0) + s.laser / 100 * 0.2);
    var d = depth * (1 - wear), base = [44, 62, 110], white = [226, 232, 238];
    return { rgb: base.map(function (v, i) { return Math.round(white[i] + (v - white[i]) * d); }), d: d, wear: wear };
  }
  HF.play['denim'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'dips', label: 'Dips in the indigo vat', min: 1, max: 16, step: 1, v: 8, fmt: function (v) { return v + ' dips'; } },
        { k: 'stone', label: 'Stonewash time', min: 0, max: 120, step: 5, v: 40, fmt: function (v) { return v + ' minutes'; } },
        { k: 'enzyme', label: 'Enzyme wash time', min: 0, max: 90, step: 5, v: 20, fmt: function (v) { return v + ' minutes'; } },
        { k: 'bleach', label: 'Bleach wash', check: true, v: false },
        { k: 'laser', label: 'Laser fading strength', min: 0, max: 100, step: 5, v: 0, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Raw selvedge', { dips: 12, stone: 0, enzyme: 0, bleach: false, laser: 0 }], ['Classic mid wash', { dips: 8, stone: 40, enzyme: 20, bleach: false, laser: 0 }], ['Acid wash 1980s', { dips: 6, stone: 90, enzyme: 0, bleach: true, laser: 0 }], ['Modern light wash', { dips: 8, stone: 0, enzyme: 30, bleach: false, laser: 70 }]],
      calc: function (s) {
        var r = shade(s), col = 'rgb(' + r.rgb.join(',') + ')', hi = 'rgb(' + r.rgb.map(function (v) { return Math.min(255, v + 40); }).join(',') + ')';
        var water = 7 + s.stone * 0.35 + s.enzyme * 0.25 + (s.bleach ? 25 : 0) + s.laser * 0.02, loss = Math.min(40, s.stone * 0.15 + s.enzyme * 0.08 + (s.bleach ? 12 : 0) + s.laser * 0.03);
        var d = '<svg viewBox="0 0 640 230" class="sv" role="img"><title>The finished jeans in the shade your dye and washes produce</title><defs><linearGradient id="dn" x1="0" x2="1"><stop offset="0" stop-color="' + col + '"/><stop offset=".5" stop-color="' + (s.laser || s.stone ? hi : col) + '"/><stop offset="1" stop-color="' + col + '"/></linearGradient></defs><rect width="640" height="230" rx="10" class="sv-bg"/>';
        d += '<path d="M250 14h140l14 200h-52l-12-140-12 140h-52z" fill="url(#dn)" stroke="#a87a2a" stroke-width="2"/><path d="M250 14h140v14H250z" fill="' + col + '" stroke="#a87a2a" stroke-width="2"/><circle cx="320" cy="21" r="4" fill="#c9a35a"/>';
        d += '<text x="420" y="60" class="sv-t">Indigo depth ' + Math.round(r.d * 100) + '%</text><text x="420" y="82" class="sv-s">dips give layers of color</text><text x="420" y="104" class="sv-s">on the outside of the yarn</text></svg>';
        return {
          draw: d,
          stats: [['Shade', r.d > 0.75 ? 'dark rinse' : r.d > 0.5 ? 'mid blue' : r.d > 0.3 ? 'light blue' : 'bleached'], ['Water used in finishing', Math.round(water) + ' liters a pair', 'dyeing and fabric add more'], ['Strength lost to washing', Math.round(loss) + '%']],
          verdict: !s.stone && !s.enzyme && !s.bleach && !s.laser ? ['good', 'Raw denim', 'Unwashed and stiff. It fades to the wearer\'s own creases over months.'] : loss > 20 ? ['warn', 'Distressed', 'Heavy abrasion and chemicals give the look of years of wear but weaken the cotton.'] : ['good', 'Washed', 'A laundry-finished look. Lasers and ozone now do much of what stones and chemicals did.']
        };
      },
      note: 'Rough numbers for teaching. Real laundries combine many steps, chemistry and hand work such as whiskering and sanding, and water use varies hugely between old and modern plants.'
    });
  };
})();
