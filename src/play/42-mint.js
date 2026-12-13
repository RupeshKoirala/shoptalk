/* Day 33: what it costs to make money. */
(function () {
  'use strict';
  var HF = window.HF;
  // [label, face value $, cost $ each, lifespan years]
  var I = { n1: ['$1 note', 1, 0.041, 6.6], n5: ['$5 note', 5, 0.071, 4.7], n20: ['$20 note', 20, 0.073, 7.8], n100: ['$100 note', 100, 0.113, 22.9], c1: ['Penny (2024)', 0.01, 0.0369, 25], c5: ['Nickel (2024)', 0.05, 0.1378, 25], c25: ['Quarter', 0.25, 0.12, 30] };
  HF.play['mint'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'item', label: 'What to make', opts: Object.keys(I).map(function (k) { return [k, I[k][0]]; }), v: 'n20' },
        { k: 'qty', label: 'How many a year', min: 10, max: 5000, step: 10, v: 1000, fmt: function (v) { return v.toLocaleString('en-US') + ' million'; } }
      ],
      presets: [['$20 notes', { item: 'n20', qty: 2000 }], ['$100 notes', { item: 'n100', qty: 1500 }], ['Pennies, before 2026', { item: 'c1', qty: 3200 }], ['Nickels', { item: 'c5', qty: 1200 }]],
      calc: function (s) {
        var it = I[s.item], n = s.qty * 1e6, cost = n * it[2], face = n * it[1], gain = face - cost, perYear = it[2] / it[3];
        var M = function (v) { return (v < 0 ? '-' : '') + '$' + (Math.abs(v) >= 1e9 ? (Math.abs(v) / 1e9).toFixed(2) + ' billion' : (Math.abs(v) / 1e6).toFixed(1) + ' million'); };
        return {
          stats: [['Cost to make one', it[2] < 0.1 ? (it[2] * 100).toFixed(1) + ' cents' : '$' + it[2].toFixed(3)], ['Face value', it[1] < 1 ? (it[1] * 100) + ' cents' : '$' + it[1]], ['Lasts in circulation', 'about ' + it[3] + ' years'], ['Cost of this year\'s run', M(cost), 'against ' + M(face) + ' of face value']],
          bars: { title: 'One unit', rows: [['Cost to make', it[2], 'c5', it[2] < 1 ? (it[2] * 100).toFixed(1) + '¢' : '$' + it[2].toFixed(2)], ['Face value', it[1], 'c3', it[1] < 1 ? (it[1] * 100) + '¢' : '$' + it[1]]] },
          verdict: gain < 0 ? ['bad', 'Costs more than it is worth', 'Every one made loses money for the government. That is why the United States stopped making pennies in November 2025.'] : it[2] / it[1] > 0.05 ? ['warn', 'Cheap but not free', 'Small notes wear out fast, so they cost the most to keep in circulation.'] : ['good', 'Nearly free to make', 'A $100 note costs about eleven cents and lasts over twenty years.']
        };
      },
      note: 'Note costs are the Federal Reserve\'s variable printing costs for 2025, and coin costs are the U.S. Mint\'s 2024 figures. Lifespans are rough Federal Reserve estimates. The quarter cost is a rough figure. The model ignores fixed costs and the value of cash to the economy.'
    });
  };
})();
