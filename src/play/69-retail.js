/* Day 60: read any object. Build its shelf price from materials up. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['retail'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'mat', label: 'Materials', min: 0.5, max: 100, step: 0.5, v: 6, fmt: function (v) { return '$' + (+v).toFixed(2); } },
        { k: 'lab', label: 'Labor to make it', min: 0.25, max: 100, step: 0.25, v: 3, fmt: function (v) { return '$' + (+v).toFixed(2); } },
        { k: 'ovh', label: 'Factory overhead and profit', min: 0, max: 100, step: 5, v: 30, fmt: function (v) { return v + '% of materials and labor'; } },
        { k: 'ship', label: 'Packaging, freight and duty', min: 0, max: 60, step: 1, v: 15, fmt: function (v) { return v + '% of factory price'; } },
        { k: 'brand', label: 'Brand markup to wholesale', min: 1, max: 5, step: 0.1, v: 2, fmt: function (v) { return (+v).toFixed(1) + '×'; } },
        { k: 'store', label: 'Store markup to retail', min: 1, max: 3, step: 0.1, v: 2, fmt: function (v) { return (+v).toFixed(1) + '×'; } }
      ],
      presets: [['Basic T-shirt', { mat: 2, lab: 1, ovh: 25, ship: 15, brand: 2, store: 2.2 }], ['Designer handbag', { mat: 60, lab: 40, ovh: 40, ship: 10, brand: 4, store: 2.2 }], ['Kitchen knife', { mat: 6, lab: 8, ovh: 30, ship: 12, brand: 2.2, store: 1.8 }], ['Sold direct online', { mat: 6, lab: 3, ovh: 30, ship: 15, brand: 3, store: 1 }]],
      calc: function (s) {
        var make = s.mat + s.lab, fob = make * (1 + s.ovh / 100), landed = fob * (1 + s.ship / 100), whole = landed * s.brand, retail = whole * s.store;
        var m = function (v) { return '$' + (v < 100 ? v.toFixed(2) : Math.round(v).toLocaleString()); };
        return {
          stats: [['Factory price (FOB)', m(fob)], ['Landed cost', m(landed), 'delivered to the brand\'s warehouse'], ['Wholesale', m(whole), 'what the store pays'], ['Retail', m(retail), (retail / make).toFixed(1) + '× the cost of making it']],
          bars: { title: 'Where the shelf price goes', rows: [['Materials', s.mat, 'c1', m(s.mat)], ['Labor', s.lab, 'c2', m(s.lab)], ['Factory overhead and profit', fob - make, 'c3', m(fob - make)], ['Freight, duty, packaging', landed - fob, 'c4', m(landed - fob)], ['Brand: design, marketing, profit', whole - landed, 'c5', m(whole - landed)], ['Store: rent, staff, profit', retail - whole, 'c6', m(retail - whole)]] },
          verdict: retail / make > 8 ? ['warn', 'Mostly brand and retail', 'Most of the price pays for design, marketing, stores and profit. That can still be fair value: those are real costs. But materials and labor are a small slice.'] : ['good', 'Typical chain', 'A shelf price of four to six times the factory cost is common for consumer goods sold through stores.']
        };
      },
      note: 'Made-up round numbers to show the chain. Real costs vary by product, volume, country and channel, and markdowns cut the average price actually paid.'
    });
  };
})();
