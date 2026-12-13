/* Day 56: where a household's water goes. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['water'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'ppl', label: 'People at home', min: 1, max: 6, step: 1, v: 3 },
        { k: 'shower', label: 'Shower length', min: 3, max: 20, step: 1, v: 8, fmt: function (v) { return v + ' min'; } },
        { k: 'head', label: 'Showerhead', opts: [['old', 'Old (2.5 gal/min)'], ['ws', 'WaterSense (2.0 gal/min or less)']], v: 'old' },
        { k: 'toilet', label: 'Toilet', opts: [['old', 'Pre-1994 (3.5 gal/flush)'], ['std', 'Standard (1.6 gal/flush)'], ['ws', 'WaterSense (1.28 gal/flush)']], v: 'std' },
        { k: 'leak', label: 'Running toilet or dripping leaks', check: true, v: false },
        { k: 'lawn', label: 'Lawn watering', opts: [['none', 'None'], ['some', 'Twice a week'], ['lots', 'Daily in summer']], v: 'some' }
      ],
      presets: [['Older house', { ppl: 3, shower: 10, head: 'old', toilet: 'old', leak: true, lawn: 'lots' }], ['Efficient apartment', { ppl: 2, shower: 7, head: 'ws', toilet: 'ws', leak: false, lawn: 'none' }], ['Family, standard fixtures', { ppl: 4, shower: 8, head: 'old', toilet: 'std', leak: false, lawn: 'some' }]],
      calc: function (s) {
        var flush = { old: 3.5, std: 1.6, ws: 1.28 }[s.toilet], rate = s.head === 'old' ? 2.5 : 1.8;
        var rows = [['Toilets', s.ppl * 5 * flush], ['Showers', s.ppl * s.shower * rate], ['Faucets', s.ppl * 9], ['Clothes washer', s.ppl * 6], ['Dishwasher and other', s.ppl * 2], ['Leaks', s.leak ? 60 : 8], ['Outdoor watering', { none: 0, some: 90, lots: 300 }[s.lawn]]];
        var tot = rows.reduce(function (t, r) { return t + r[1]; }, 0);
        return {
          stats: [['Gallons per day', Math.round(tot)], ['Per person', Math.round(tot / s.ppl) + ' gal'], ['Per year', Math.round(tot * 365 / 1000) + ',000 gal']],
          bars: { title: 'Gallons per day', rows: rows.map(function (r, i) { return [r[0], r[1], 'c' + (i % 6 + 1), Math.round(r[1]) + ' gal']; }) },
          verdict: s.leak ? ['warn', 'Fix the leak', 'A running toilet can waste more than everything else indoors. Put a few drops of food coloring in the tank: if color appears in the bowl without flushing, the flapper leaks.'] : s.lawn === 'lots' ? ['warn', 'The lawn drinks most', 'In dry, hot places, outdoor watering can be more than half a home\'s use, especially in summer.'] : ['good', 'Typical', 'Toilets and showers are the biggest indoor uses. Efficient fixtures cut them without changing habits.']
        };
      },
      note: 'Rough per-person figures in the range EPA WaterSense publishes. Real use varies with climate, habits, appliances and lot size.'
    });
  };
})();
