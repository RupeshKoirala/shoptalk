/* Day 58: what the gold in a piece of jewelry is worth. */
(function () {
  'use strict';
  var HF = window.HF;
  var K = { 10: 0.417, 14: 0.585, 18: 0.75, 22: 0.916, 24: 0.999 };
  HF.play['gold'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'k', label: 'Karat', opts: [['10', '10k (41.7% gold)'], ['14', '14k (58.5%)'], ['18', '18k (75%)'], ['22', '22k (91.6%)'], ['24', '24k (99.9%)']], v: '14' },
        { k: 'g', label: 'Weight', min: 1, max: 60, step: 0.5, v: 5, fmt: function (v) { return (+v).toFixed(1) + ' g'; } },
        { k: 'px', label: 'Gold price per troy ounce', min: 1500, max: 6000, step: 50, v: 3700, fmt: function (v) { return '$' + (+v).toLocaleString(); } },
        { k: 'retail', label: 'Retail price of the piece', min: 50, max: 10000, step: 50, v: 900, fmt: function (v) { return '$' + (+v).toLocaleString(); } }
      ],
      presets: [['14k wedding band', { k: '14', g: 5, px: 3700, retail: 900 }], ['22k bridal set', { k: '22', g: 40, px: 3700, retail: 5200 }], ['10k chain', { k: '10', g: 8, px: 3700, retail: 600 }], ['Gold at its January 2026 peak', { k: '18', g: 10, px: 5450, retail: 2400 }]],
      calc: function (s) {
        var pure = s.g * K[s.k], oz = pure / 31.1035, melt = oz * s.px, buyer = melt * 0.75;
        return {
          stats: [['Pure gold inside', pure.toFixed(2) + ' g', Math.round(K[s.k] * 1000) + ' fineness'], ['Melt value', '$' + Math.round(melt).toLocaleString(), 'gold content at spot price'], ['Typical cash-for-gold offer', '$' + Math.round(buyer).toLocaleString(), 'often 60 to 80% of melt'], ['Retail over melt', (s.retail / melt).toFixed(1) + '×', 'design, labor, stones, brand, margin']],
          bars: { title: 'The same piece valued three ways', rows: [['Retail price', s.retail, 'c5', '$' + s.retail.toLocaleString()], ['Melt value', melt, 'c1', '$' + Math.round(melt).toLocaleString()], ['Cash-for-gold offer', buyer, 'c4', '$' + Math.round(buyer).toLocaleString()]] },
          verdict: +s.k >= 22 ? ['good', 'High karat', 'Common in South Asian and Middle Eastern jewelry, where gold is bought partly as savings and resold by weight. It is soft and scratches easily.'] : ['good', 'Alloyed for strength', 'Lower karats mix gold with copper, silver, zinc or nickel. That makes them harder and gives rose, yellow or white color.']
        };
      },
      note: 'Spot price changes daily (about $3,700 per troy ounce in mid-December 2026, after a record above $5,400 in January 2026). Buyer percentages and retail prices are made-up round numbers.'
    });
  };
})();
