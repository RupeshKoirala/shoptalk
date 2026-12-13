/* Day 48: paint a room. Gallons, coats, sheen and what it costs. */
(function () {
  'use strict';
  var HF = window.HF;
  var SH = { flat: ['Flat or matte', 0, 'hides flaws, hard to scrub'], egg: ['Eggshell', 1, 'soft glow, wipes clean, living rooms'], satin: ['Satin', 2, 'easy to clean, kitchens, kids\' rooms'], semi: ['Semi-gloss', 3, 'trim, doors, bathrooms'], gloss: ['High gloss', 4, 'furniture, doors, very durable, shows every flaw'] };
  HF.play['sheen'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'L', label: 'Room length', min: 8, max: 30, step: 1, v: 14, fmt: function (v) { return v + ' ft'; } },
        { k: 'W', label: 'Room width', min: 8, max: 24, step: 1, v: 12, fmt: function (v) { return v + ' ft'; } },
        { k: 'H', label: 'Ceiling height', min: 8, max: 12, step: 1, v: 8, fmt: function (v) { return v + ' ft'; } },
        { k: 'open', label: 'Doors and windows', min: 0, max: 8, step: 1, v: 3 },
        { k: 'coats', label: 'Coats', min: 1, max: 3, step: 1, v: 2 },
        { k: 'sh', label: 'Sheen', opts: Object.keys(SH).map(function (k) { return [k, SH[k][0]]; }), v: 'egg' },
        { k: 'price', label: 'Price per gallon', min: 25, max: 110, step: 5, v: 55, fmt: function (v) { return '$' + v; } }
      ],
      presets: [['Bedroom, eggshell', { L: 12, W: 11, H: 8, open: 2, coats: 2, sh: 'egg', price: 55 }], ['Big living room', { L: 22, W: 16, H: 9, open: 5, coats: 2, sh: 'egg', price: 70 }], ['Bathroom, semi-gloss', { L: 8, W: 8, H: 8, open: 2, coats: 2, sh: 'semi', price: 60 }], ['Dark color over white', { L: 14, W: 12, H: 8, open: 3, coats: 3, sh: 'satin', price: 60 }]],
      calc: function (s) {
        var wall = 2 * (s.L + s.W) * s.H - s.open * 20, area = wall * s.coats, gal = area / 375, buy = Math.ceil(gal * 4) / 4, gl = SH[s.sh][1];
        var d = '<svg viewBox="0 0 640 120" class="sv" role="img"><title>How each sheen reflects light</title><rect class="sv-bg" width="640" height="120" rx="10"/>';
        Object.keys(SH).forEach(function (k, i) { var x = 20 + i * 124, on = k === s.sh; d += '<rect x="' + x + '" y="18" width="110" height="70" rx="6" fill="#9db4c0" stroke="' + (on ? 'var(--accent)' : 'none') + '" stroke-width="4"/><ellipse cx="' + (x + 40) + '" cy="40" rx="' + (30 - SH[k][1] * 5) + '" ry="' + (14 - SH[k][1] * 2.5) + '" fill="#fff" opacity="' + (0.05 + SH[k][1] * 0.2) + '"/><text class="sv-s" x="' + (x + 55) + '" y="106" text-anchor="middle">' + SH[k][0] + '</text>'; });
        d += '</svg>';
        return {
          draw: d,
          stats: [['Wall area', Math.round(wall) + ' sq ft', 'minus about 20 sq ft per opening'], ['Paint needed', gal.toFixed(1) + ' gallons', 'at about 375 sq ft per gallon per coat'], ['Buy', buy >= 5 ? Math.floor(buy / 5) + ' five-gallon bucket' + (buy >= 10 ? 's' : '') + ' + ' + (buy % 5).toFixed(2).replace(/\.?0+$/, '') + ' gal' : buy + ' gallons'], ['Paint cost', '$' + Math.round(buy * s.price)]],
          verdict: gl >= 3 ? ['warn', 'Shiny', 'Glossy paint is tough and wipes clean, but light skimming across it shows every dent and patch. Painters use it on trim and doors and keep walls flatter.'] : gl === 0 ? ['good', 'Flat', 'Flat paint hides wall flaws best and is the usual ceiling paint, but scuffs show and scrubbing can burnish it.'] : ['good', SH[s.sh][0], 'A middle sheen: ' + SH[s.sh][2] + '.']
        };
      },
      note: 'Coverage of 350 to 400 sq ft per gallon is the label figure on smooth, primed walls. Textured walls, dark colors over light, and fresh drywall need more. Prices are made-up round numbers.'
    });
  };
})();
