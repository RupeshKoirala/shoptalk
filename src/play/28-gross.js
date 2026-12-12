/* Day 19: does a film make money? Box office splits, marketing and the later windows. */
(function () {
  'use strict';
  var HF = window.HF;
  var M = function (v) { return (v < 0 ? '-' : '') + '$' + Math.abs(v).toFixed(Math.abs(v) < 10 ? 1 : 0) + ' million'; };
  HF.play['gross'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'budget', label: 'Production budget', min: 5, max: 400, step: 5, v: 150, fmt: function (v) { return '$' + v + ' million'; } },
        { k: 'pa', label: 'Marketing and prints (P&A)', min: 2, max: 200, step: 2, v: 100, fmt: function (v) { return '$' + v + ' million'; } },
        { k: 'dom', label: 'Domestic box office (U.S. and Canada)', min: 1, max: 1000, step: 1, v: 200, fmt: function (v) { return '$' + v + ' million'; } },
        { k: 'intl', label: 'International box office, outside China', min: 0, max: 1500, step: 5, v: 250, fmt: function (v) { return '$' + v + ' million'; } },
        { k: 'china', label: 'China box office', min: 0, max: 500, step: 5, v: 20, fmt: function (v) { return '$' + v + ' million'; } },
        { k: 'later', label: 'Later windows: streaming, TV and home sales', min: 0, max: 300, step: 5, v: 80, fmt: function (v) { return '$' + v + ' million'; } }
      ],
      presets: [['Superhero hit', { budget: 250, pa: 150, dom: 600, intl: 700, china: 40, later: 200 }], ['Expensive flop', { budget: 200, pa: 120, dom: 90, intl: 130, china: 0, later: 60 }], ['Cheap horror hit', { budget: 15, pa: 30, dom: 90, intl: 80, china: 0, later: 30 }], ['Prestige drama', { budget: 40, pa: 35, dom: 45, intl: 50, china: 0, later: 40 }]],
      calc: function (s) {
        var rD = s.dom * 0.55, rI = s.intl * 0.4, rC = s.china * 0.25, fee = (rD + rI + rC) * 0.12;
        var rev = rD + rI + rC + s.later, cost = s.budget + s.pa + fee, net = rev - cost, ww = s.dom + s.intl + s.china;
        var be = (s.budget + s.pa - s.later) / (0.55 * 0.88);
        return {
          stats: [['Worldwide box office', M(ww), (ww / s.budget).toFixed(1) + ' times the budget'], ['Studio share of ticket sales', M(rD + rI + rC), Math.round((rD + rI + rC) / ww * 100) + '% of what audiences paid'], ['Profit or loss after everything', M(net)], ['Rough break-even box office', M(Math.max(0, be)), 'if it earned like a domestic release']],
          bars: { title: 'Money in and money out, in millions', rows: [['Domestic rentals (about 55%)', rD, 'c1', M(rD)], ['International rentals (about 40%)', rI, 'c3', M(rI)], ['China rentals (about 25%)', rC, 'c4', M(rC)], ['Later windows', s.later, 'c2', M(s.later)], ['Production budget', s.budget, 'c5', M(s.budget)], ['Marketing and distribution fee', s.pa + fee, 'c6', M(s.pa + fee)]] },
          verdict: net > s.budget * 0.5 ? ['good', 'A hit', 'Profitable at the box office alone or close to it, and a sequel is likely.'] : net > 0 ? ['good', 'Made money', 'Modest profit, often thanks to the later windows.'] : net > -s.budget * 0.25 ? ['warn', 'Roughly even', 'The headline gross sounded big, but after the theaters\' share and marketing it barely covered its costs.'] : ['bad', 'Lost money', 'Studios write the loss down and hope streaming and television recover some of it over years.']
        };
      },
      note: 'Typical round shares: studios keep about 55% of domestic ticket sales, about 40% abroad and about 25% in China, and charge a distribution fee. Real deals vary by film and week, and the "2.5 times budget" rule of thumb is only a rule of thumb.'
    });
  };
})();
