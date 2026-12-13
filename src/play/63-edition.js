/* Day 54: a print edition. How many to pull, at what price. */
(function () {
  'use strict';
  var HF = window.HF;
  var M = { wood: ['Woodcut or linocut', 4, 1.0, 'blocks wear slowly'], etch: ['Etching (intaglio)', 9, 1.0, 'plates wear and may be steel-faced'], litho: ['Lithograph', 6, 1.0, 'stones are ground off after the edition'], screen: ['Screen print', 3, 1.0, 'screens can print hundreds'], giclee: ['Giclée (inkjet)', 1, 0.6, 'can be printed on demand, so scarcity is a promise, not a limit'] };
  HF.play['edition'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'm', label: 'Medium', opts: Object.keys(M).map(function (k) { return [k, M[k][0]]; }), v: 'screen' },
        { k: 'n', label: 'Edition size', min: 5, max: 500, step: 5, v: 50 },
        { k: 'rep', label: 'Artist\'s reputation (demand)', min: 1, max: 10, step: 1, v: 5 },
        { k: 'setup', label: 'Studio setup cost', min: 0, max: 20000, step: 500, v: 3000, fmt: function (v) { return '$' + v.toLocaleString(); } }
      ],
      presets: [['Small etching edition', { m: 'etch', n: 25, rep: 6, setup: 5000 }], ['Big screen print run', { m: 'screen', n: 300, rep: 6, setup: 3000 }], ['Open-ish giclée', { m: 'giclee', n: 500, rep: 6, setup: 500 }], ['Famous artist, tiny edition', { m: 'litho', n: 15, rep: 10, setup: 12000 }]],
      calc: function (s) {
        var m = M[s.m], demand = 20 * Math.pow(2, s.rep - 1), price = Math.round(Math.max(60, 4000 * Math.pow(s.rep / 10, 2.2) * m[2] * Math.pow(50 / s.n, 0.35)) / 10) * 10;
        var sold = Math.min(s.n, Math.round(demand * Math.pow(800 / price, 0.6))), unit = m[1] * 12 + 15, rev = sold * price, gal = rev * 0.5, net = rev - gal - s.setup - unit * s.n;
        return {
          stats: [['Price per print', '$' + price.toLocaleString()], ['Prints sold', sold + ' of ' + s.n], ['Gallery share', '$' + Math.round(gal).toLocaleString(), 'about half is common'], ['Artist nets', '$' + Math.round(net).toLocaleString()]],
          bars: { title: 'Money from the edition', rows: [['Sales', rev, 'c1', '$' + Math.round(rev).toLocaleString()], ['Gallery', gal, 'c4', '$' + Math.round(gal).toLocaleString()], ['Printing and setup', s.setup + unit * s.n, 'c5', '$' + Math.round(s.setup + unit * s.n).toLocaleString()]] },
          verdict: sold < s.n * 0.5 ? ['warn', 'Too many prints', 'An edition that does not sell out signals weak demand. Collectors prefer small, sold-out editions, which is why artists keep them small.'] : ['good', 'Sells through', 'Each print is marked like "12/50": the twelfth of fifty. After the edition, plates or screens are often cancelled so no more can be made. ' + m[0] + ': ' + m[3] + '.']
        };
      },
      note: 'Prices, demand and costs are made-up round numbers to show the trade-offs. Real prices depend on the artist, the printer, the gallery and the market.'
    });
  };
})();
