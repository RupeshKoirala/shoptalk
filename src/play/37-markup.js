/* Day 28: from factory cost to the price you paid. Wholesale, retail and markdowns. */
(function () {
  'use strict';
  var HF = window.HF;
  var $ = function (v) { return '$' + v.toFixed(v < 100 ? 2 : 0); };
  HF.play['markup'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'cost', label: 'Landed cost to the brand', min: 2, max: 500, step: 1, v: 20, fmt: function (v) { return '$' + v; } },
        { k: 'model', label: 'How it is sold', opts: [['whole', 'Brand sells wholesale to a store'], ['dtc', 'Brand sells direct to consumers online']], v: 'whole' },
        { k: 'wm', label: 'Brand markup to wholesale', min: 1.5, max: 4, step: 0.1, v: 2.2, fmt: function (v) { return (+v).toFixed(1) + '×'; } },
        { k: 'rm', label: 'Retail markup on wholesale', min: 1.5, max: 3.5, step: 0.1, v: 2.2, fmt: function (v) { return (+v).toFixed(1) + '×'; } },
        { k: 'full', label: 'Share sold at full price', min: 20, max: 100, step: 5, v: 60, fmt: function (v) { return v + '%'; } },
        { k: 'off', label: 'Average discount on the rest', min: 10, max: 80, step: 5, v: 40, fmt: function (v) { return v + '% off'; } }
      ],
      presets: [['Department store brand', { cost: 20, model: 'whole', wm: 2.2, rm: 2.2, full: 55, off: 45 }], ['Fast fashion', { cost: 6, model: 'dtc', wm: 2.5, rm: 1.2, full: 80, off: 50 }], ['Luxury handbag', { cost: 300, model: 'whole', wm: 3.5, rm: 2.5, full: 95, off: 20 }], ['Online DTC startup', { cost: 20, model: 'dtc', wm: 2.2, rm: 1.6, full: 70, off: 30 }]],
      calc: function (s) {
        var whole = s.cost * s.wm, retail = s.model === 'dtc' ? s.cost * s.wm * s.rm : whole * s.rm;
        var avg = retail * (s.full / 100 + (1 - s.full / 100) * (1 - s.off / 100));
        var brandMargin = s.model === 'dtc' ? (avg - s.cost) / avg : (whole - s.cost) / whole, storeMargin = s.model === 'dtc' ? 0 : (avg - whole) / avg;
        return {
          stats: [['Tag price', $(retail), (retail / s.cost).toFixed(1) + ' times the cost'], ['Average price actually paid', $(avg), 'after markdowns'], ['Brand\'s gross margin', Math.round(brandMargin * 100) + '%'], [s.model === 'dtc' ? 'No store in the middle' : 'Store\'s gross margin', s.model === 'dtc' ? 'the brand keeps the retail margin and pays for ads and shipping' : Math.round(storeMargin * 100) + '%']],
          bars: { title: 'Price chain', rows: [['Landed cost', s.cost, 'c1', $(s.cost)], s.model === 'dtc' ? ['Brand price online', retail, 'c3', $(retail)] : ['Wholesale price', whole, 'c3', $(whole)], ['Tag price', retail, 'c2', $(retail)], ['Average paid', avg, 'c5', $(avg)]] },
          verdict: s.full < 50 ? ['warn', 'Trained to wait', 'When most stock sells on sale, customers learn never to pay full price, and brands raise tag prices to compensate.'] : ['good', 'Healthy sell-through', 'Selling most stock at full price is what keeps a fashion business profitable.']
        };
      },
      note: 'Rough round markups. A "keystone" markup doubles the price at each step. Real margins pay for design, samples, marketing, stores, staff, returns and unsold stock, and online brands also pay for advertising and shipping.'
    });
  };
})();
