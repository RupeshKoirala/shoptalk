/* Day 1: where the money goes. A rough model of a film budget, split above and below the line. */
(function () {
  'use strict';
  var HF = window.HF;
  var M = function (v) { return v >= 1 ? '$' + (v >= 100 ? v.toFixed(0) : v.toFixed(1)) + ' million' : '$' + Math.round(v * 1000) + ' thousand'; };
  HF.play['budget'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'days', label: 'Shooting days', min: 12, max: 140, step: 2, v: 50, fmt: function (v) { return v + ' days'; } },
        { k: 'crew', label: 'Crew on a typical day', min: 15, max: 450, step: 5, v: 150, fmt: function (v) { return v + ' people'; } },
        { k: 'cast', label: 'Lead cast fees, all together', min: 0, max: 60, step: 0.5, v: 8, fmt: function (v) { return v ? M(v) : 'unknown actors at scale'; } },
        { k: 'vfx', label: 'Visual effects shots', min: 0, max: 2500, step: 25, v: 200, fmt: function (v) { return v + ' shots'; } },
        { k: 'post', label: 'Weeks of editing and finishing', min: 8, max: 60, step: 2, v: 30, fmt: function (v) { return v + ' weeks'; } }
      ],
      presets: [['Micro-budget indie', { days: 18, crew: 20, cast: 0, vfx: 0, post: 14 }], ['Mid-budget drama', { days: 40, crew: 120, cast: 6, vfx: 120, post: 30 }], ['Studio tentpole', { days: 110, crew: 400, cast: 45, vfx: 2200, post: 56 }], ['Horror on one house', { days: 24, crew: 60, cast: 1, vfx: 60, post: 20 }]],
      calc: function (s) {
        var crewRate = s.crew < 40 ? 450 : 900;
        var dev = 0.4 + s.days * 0.02 + s.cast * 0.15;
        var atl = s.cast + 0.3 + s.days * 0.035 + dev * 0.5;
        var shoot = s.days * (s.crew * crewRate + s.crew * 700) / 1e6;
        var post = s.post * (s.crew < 40 ? 0.012 : 0.06) + s.vfx * 0.045 + 0.05;
        var other = (atl + shoot + post) * 0.12;
        var total = atl + shoot + post + other;
        var band = total < 1 ? ['good', 'Micro-budget', 'Under a million dollars. Friends, favors, few locations and a tiny crew.'] : total < 15 ? ['good', 'Independent', 'The range of most festival films. Every shooting day is counted.'] : total < 60 ? ['warn', 'Mid-budget', 'The hardest range to finance today: too costly to be a gamble, too small to be an event.'] : total < 150 ? ['warn', 'Big studio film', 'A studio needs a wide release and a large marketing campaign to earn this back.'] : ['bad', 'Tentpole', 'One of the year\'s biggest bets. Marketing often adds half the budget again.'];
        var credits = Math.round(s.crew * 1.6 + s.vfx * 0.35 + 30);
        return {
          stats: [['Estimated budget', M(total)], ['Above the line', M(atl), Math.round(atl / total * 100) + '% of the total'], ['Below the line', M(shoot + post + other), 'crew, gear, sets, post, insurance'], ['Names in the end credits', '~' + credits.toLocaleString('en-US')]],
          bars: { title: 'Where the money goes, in millions', rows: [['Above the line: writers, director, producers, cast', atl, 'c1', M(atl)], ['Production: the shoot itself', shoot, 'c2', M(shoot)], ['Post-production and effects', post, 'c3', M(post)], ['Insurance, legal, fees, contingency', other, 'c4', M(other)]] },
          verdict: band
        };
      },
      note: 'A teaching model with made-up rates: about $1,600 a crew member a day with equipment, catering and locations, about $45,000 an effects shot. It leaves out development costs, union fringes, tax incentives (often 20 to 40% back), music rights and marketing, which is paid separately.'
    });
  };
})();
