/* Day 25: what a garment costs to make, and where the retail price goes. */
(function () {
  'use strict';
  var HF = window.HF;
  var $ = function (v) { return '$' + v.toFixed(2); };
  var C = { bd: [0.04, 'Bangladesh'], vn: [0.08, 'Vietnam'], cn: [0.12, 'China'], us: [0.35, 'United States (Los Angeles)'] };
  HF.play['cmt'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'item', label: 'Garment', opts: [['tee', 'T-shirt'], ['jeans', 'Jeans'], ['shirt', 'Dress shirt'], ['coat', 'Wool coat']], v: 'jeans' },
        { k: 'where', label: 'Where it is sewn', opts: Object.keys(C).map(function (k) { return [k, C[k][1]]; }), v: 'bd' },
        { k: 'fab', label: 'Fabric price per meter', min: 1, max: 40, step: 0.5, v: 4, fmt: function (v) { return '$' + (+v).toFixed(2); } },
        { k: 'duty', label: 'Import duty and tariffs', min: 0, max: 60, step: 1, v: 20, fmt: function (v) { return v + '%'; } },
        { k: 'mult', label: 'Retail price as a multiple of landed cost', min: 2, max: 10, step: 0.5, v: 4, fmt: function (v) { return (+v).toFixed(1) + '×'; } }
      ],
      presets: [['Fast-fashion tee', { item: 'tee', where: 'bd', fab: 2.5, duty: 20, mult: 3 }], ['Mall jeans', { item: 'jeans', where: 'bd', fab: 4, duty: 20, mult: 4 }], ['Made in USA jeans', { item: 'jeans', where: 'us', fab: 9, duty: 0, mult: 3 }], ['Designer coat', { item: 'coat', where: 'cn', fab: 35, duty: 25, mult: 8 }]],
      calc: function (s) {
        var I = { tee: [1.2, 12, 0.6], jeans: [1.5, 35, 2.2], shirt: [1.8, 30, 1.5], coat: [2.8, 120, 8] }[s.item];
        var fabric = I[0] * s.fab, wage = I[1] * C[s.where][0], labor = wage * 2.2, trims = I[2], fob = (fabric + labor + trims) * 1.12;
        var freight = s.where === 'us' ? 0.2 : 0.8, duty = fob * s.duty / 100, landed = fob + freight + duty, retail = landed * s.mult;
        return {
          stats: [['Factory price (FOB)', $(fob), 'what the brand pays the factory'], ['Landed cost', $(landed), 'after shipping and duty'], ['Retail price', $(retail)], ['Paid to sewing workers', $(wage), (wage / retail * 100).toFixed(1) + '% of the retail price']],
          bars: { title: 'Where the retail price goes', rows: [['Fabric', fabric, 'c3', $(fabric)], ['Sewing workers\' wages', wage, 'c1', $(wage)], ['Factory overhead and profit', labor - wage + (fob - fabric - labor - trims), 'c4', $(labor - wage + (fob - fabric - labor - trims))], ['Trims: buttons, zips, labels', trims, 'c6', $(trims)], ['Freight and duty', freight + duty, 'c5', $(freight + duty)], ['Brand and retailer', retail - landed, 'c2', $(retail - landed)]] },
          verdict: wage / retail < 0.02 ? ['warn', 'Labor is a rounding error', 'Workers\' pay is a tiny share of the price, which is why campaigners argue wages could rise with little effect on what shoppers pay.'] : ['good', 'Labor shows up in the price', 'Higher-wage sewing makes labor a visible part of the cost, which is why domestic production is rare and premium.']
        };
      },
      note: 'Made-up round numbers. Sewing minutes, wages per minute, overhead and markups differ by factory and brand. The multiple covers the brand\'s design, marketing, the retailer\'s rent and staff, and the markdowns of unsold stock.'
    });
  };
})();
