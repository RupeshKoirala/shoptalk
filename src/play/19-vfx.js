/* Day 10: what the effects in a film cost, and how many artists they take. */
(function () {
  'use strict';
  var HF = window.HF;
  var M = function (v) { return '$' + (v >= 1e6 ? (v / 1e6).toFixed(1) + ' million' : Math.round(v / 1000) + ' thousand'); };
  HF.play['vfx'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'shots', label: 'Effects shots in the film', min: 10, max: 3000, step: 10, v: 600, fmt: function (v) { return v + ' shots'; } },
        { k: 'hero', label: 'Share that are hero shots (creatures, destruction)', min: 0, max: 50, step: 1, v: 10, fmt: function (v) { return v + '%'; } },
        { k: 'mid', label: 'Share that are medium (set extensions, crowds, screen inserts)', min: 0, max: 80, step: 1, v: 35, fmt: function (v) { return v + '%'; } },
        { k: 'method', label: 'How the backgrounds were shot', opts: [['green', 'Green screen'], ['led', 'LED volume (in camera)'], ['real', 'Real locations']], v: 'green' },
        { k: 'ml', label: 'Machine-learning tools for roto, cleanup and de-aging', check: true, v: false },
        { k: 'weeks', label: 'Weeks until the film must be finished', min: 12, max: 80, step: 2, v: 40, fmt: function (v) { return v + ' weeks'; } }
      ],
      presets: [['Drama with invisible effects', { shots: 150, hero: 0, mid: 20, method: 'real', ml: true, weeks: 30 }], ['Superhero film', { shots: 2400, hero: 18, mid: 45, method: 'green', ml: true, weeks: 52 }], ['Series shot on a volume', { shots: 900, hero: 6, mid: 30, method: 'led', ml: false, weeks: 40 }], ['Crunch', { shots: 2400, hero: 18, mid: 45, method: 'green', ml: false, weeks: 20 }]],
      calc: function (s) {
        var h = s.hero / 100, m = Math.min(s.mid / 100, 1 - h), e = 1 - h - m;
        var ad = { hero: 70, mid: 16, easy: 4 }, rate = 900;
        var bgEasy = s.method === 'led' ? 0.55 : s.method === 'green' ? 1.15 : 1, mlCut = s.ml ? 0.78 : 1;
        var days = s.shots * (h * ad.hero + m * ad.mid * bgEasy + e * ad.easy * bgEasy * mlCut);
        var cost = days * rate * 1.35 + (s.method === 'led' ? 3e6 : 0);
        var artists = Math.ceil(days / (s.weeks * 5 * 0.85));
        return {
          stats: [['Artist-days of work', Math.round(days).toLocaleString('en-US')], ['Effects budget', M(cost), M(cost / s.shots) + ' a shot on average'], ['Artists needed at once', artists.toLocaleString('en-US'), 'across all the vendors'], ['Hero shots', Math.round(s.shots * h) + ' shots', 'about ' + Math.round(s.shots * h * ad.hero / Math.max(1, days) * 100) + '% of the work']],
          bars: { title: 'Artist-days by kind of shot', rows: [['Hero', s.shots * h * ad.hero, 'c5', Math.round(s.shots * h * ad.hero).toLocaleString('en-US')], ['Medium', s.shots * m * ad.mid * bgEasy, 'c3', Math.round(s.shots * m * ad.mid * bgEasy).toLocaleString('en-US')], ['Simple: paint-outs, screens, cleanup', s.shots * e * ad.easy * bgEasy * mlCut, 'c1', Math.round(s.shots * e * ad.easy * bgEasy * mlCut).toLocaleString('en-US')]] },
          verdict: artists > 1500 ? ['bad', 'Crunch', 'More artists than the vendors can hire. Expect overtime, shots split across many companies and late changes.'] : artists > 500 ? ['warn', 'A big show', 'Several vendors share the work, each taking sequences it is good at.'] : ['good', 'Manageable', 'One or two vendors can deliver this on schedule.']
        };
      },
      note: 'A rough model: a hero shot takes about 70 artist-days, a simple cleanup about 4, at about $900 a day plus overhead. The LED option adds a made-up $3 million for the stage and its content. Real bids also include supervision, rendering and the cost of changes, which on big films are constant.'
    });
  };
})();
