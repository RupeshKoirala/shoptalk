/* Day 3: build it on a stage or shoot it on location? */
(function () {
  'use strict';
  var HF = window.HF;
  var M = function (v) { return '$' + (v >= 1e6 ? (v / 1e6).toFixed(2) + ' million' : Math.round(v / 1000) + ' thousand'); };
  HF.play['setbuild'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'days', label: 'Days of scenes in this place', min: 1, max: 30, step: 1, v: 8, fmt: function (v) { return v + ' days'; } },
        { k: 'fee', label: 'Location fee and permits a day', min: 0, max: 60000, step: 1000, v: 12000, fmt: function (v) { return '$' + v.toLocaleString('en-US'); } },
        { k: 'away', label: 'Location is out of town', check: true, v: false },
        { k: 'night', label: 'Many scenes are at night or need rain', check: true, v: false },
        { k: 'build', label: 'Cost to build the set on a stage', min: 50000, max: 3000000, step: 50000, v: 600000, fmt: function (v) { return M(v); } },
        { k: 'reuse', label: 'Times the set returns later (sequels, a series)', min: 0, max: 10, step: 1, v: 0, fmt: function (v) { return v ? v + ' more times' : 'never'; } }
      ],
      presets: [['A kitchen for two days', { days: 2, fee: 5000, away: false, night: false, build: 250000, reuse: 0 }], ['A series living room', { days: 25, fee: 10000, away: false, night: false, build: 500000, reuse: 8 }], ['A spaceship', { days: 12, fee: 60000, away: true, night: true, build: 2500000, reuse: 1 }], ['A desert road', { days: 6, fee: 3000, away: true, night: false, build: 1800000, reuse: 0 }]],
      calc: function (s) {
        var crew = 120, dayCost = 220000, travel = s.away ? crew * 450 : 0, eff = s.night ? 0.7 : 0.92;
        var locDays = Math.ceil(s.days / eff), loc = locDays * (s.fee + travel + dayCost) + (s.away ? 2 * crew * 600 : 0);
        var stage = s.build + (s.days * 0.5 + 6) * 9000 + s.days * dayCost;
        var stageAll = stage + s.reuse * s.days * (dayCost + 9000), locAll = loc * (1 + s.reuse);
        var better = stageAll < locAll;
        return {
          stats: [['On location', M(locAll), locDays + ' shooting days after weather and darkness' + (s.reuse ? ', every time' : '')], ['On a stage', M(stageAll), 'build once, then ' + s.days + ' controlled days'], ['Difference', M(Math.abs(stageAll - locAll)), better ? 'in favor of the stage' : 'in favor of the location']],
          bars: { title: 'Total cost, including later returns', rows: [['Location', locAll, 'c2', M(locAll)], ['Stage', stageAll, 'c3', M(stageAll)]] },
          verdict: better ? ['good', 'Build it', 'A stage gives control: no weather, no neighbors, walls that move for the camera, and night whenever you like.'] : ['warn', 'Go there', 'A real place is cheaper here, and it brings texture that a set struggles to fake. Plan for weather days.']
        };
      },
      note: 'Made-up round numbers: $220,000 for a shooting day, $9,000 a day for stage rent, $450 a person a day for travel. The model leaves out what money cannot buy, such as the look of a real place, and what it can, such as an LED wall that brings the location to the stage.'
    });
  };
})();
