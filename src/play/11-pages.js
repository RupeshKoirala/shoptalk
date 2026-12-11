/* Day 2: one page is about one minute. From page count to runtime, and where the turning points land. */
(function () {
  'use strict';
  var HF = window.HF;
  var GEN = { drama: [1.0, 'Drama'], comedy: [0.9, 'Comedy (fast dialogue)'], action: [1.25, 'Action (short description, long scenes)'], horror: [1.1, 'Horror or thriller'] };
  HF.play['pages'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'pages', label: 'Script length', min: 60, max: 180, step: 1, v: 110, fmt: function (v) { return v + ' pages'; } },
        { k: 'genre', label: 'Kind of script', opts: Object.keys(GEN).map(function (k) { return [k, GEN[k][1]]; }), v: 'drama' },
        { k: 'act1', label: 'Where act one ends', min: 15, max: 35, step: 1, v: 25, fmt: function (v) { return v + '% of the way in'; } },
        { k: 'act3', label: 'Where act three begins', min: 65, max: 90, step: 1, v: 75, fmt: function (v) { return v + '% of the way in'; } }
      ],
      presets: [['Classic three acts', { pages: 110, genre: 'drama', act1: 25, act3: 75 }], ['Tight comedy', { pages: 95, genre: 'comedy', act1: 22, act3: 78 }], ['Overlong first draft', { pages: 165, genre: 'action', act1: 34, act3: 86 }], ['Slow-burn horror', { pages: 100, genre: 'horror', act1: 32, act3: 80 }]],
      calc: function (s) {
        var mpp = GEN[s.genre][0], run = Math.round(s.pages * mpp), W = 640, x0 = 20, x1 = 620, X = function (f) { return x0 + (x1 - x0) * f; };
        var beats = [[0.1, 'Inciting incident'], [s.act1 / 100, 'End of act one'], [0.5, 'Midpoint'], [s.act3 / 100, 'Low point, act three'], [0.92, 'Climax']];
        var d = '<svg viewBox="0 0 ' + W + ' 150" class="sv" role="img"><title>A timeline of the script with its three acts and five turning points</title>';
        d += '<rect x="' + x0 + '" y="54" width="' + (X(s.act1 / 100) - x0) + '" height="26" class="sv-soft"/><rect x="' + X(s.act1 / 100) + '" y="54" width="' + (X(s.act3 / 100) - X(s.act1 / 100)) + '" height="26" class="sv-bg"/><rect x="' + X(s.act3 / 100) + '" y="54" width="' + (x1 - X(s.act3 / 100)) + '" height="26" class="sv-soft"/>';
        d += '<rect x="' + x0 + '" y="54" width="' + (x1 - x0) + '" height="26" class="sv-thin"/>';
        d += '<text x="' + ((x0 + X(s.act1 / 100)) / 2) + '" y="72" text-anchor="middle" class="sv-t">Act 1</text><text x="' + ((X(s.act1 / 100) + X(s.act3 / 100)) / 2) + '" y="72" text-anchor="middle" class="sv-t">Act 2</text><text x="' + ((X(s.act3 / 100) + x1) / 2) + '" y="72" text-anchor="middle" class="sv-t">Act 3</text>';
        beats.forEach(function (b, i) { var x = X(b[0]), up = i % 2 === 0; d += '<line x1="' + x + '" x2="' + x + '" y1="' + (up ? 30 : 80) + '" y2="' + (up ? 54 : 104) + '" class="sv-accs"/><text x="' + x + '" y="' + (up ? 24 : 120) + '" text-anchor="middle" class="sv-s">' + b[1] + '</text><text x="' + x + '" y="' + (up ? 10 : 136) + '" text-anchor="middle" class="sv-s">p. ' + Math.round(s.pages * b[0]) + ', ' + Math.round(run * b[0]) + ' min</text>'; });
        d += '</svg>';
        var verdict = run < 80 ? ['warn', 'Short', 'Under 80 minutes is short for a feature. Buyers may ask for more story.'] : run <= 125 ? ['good', 'Feature length', 'Most studio and independent films land between 90 and 125 minutes.'] : run <= 150 ? ['warn', 'Long', 'Possible for an epic or a director with clout. Expect notes asking for cuts.'] : ['bad', 'Too long to shoot as written', 'Every extra page is roughly another minute and another part of a shooting day. Cut before you schedule.'];
        var mid = s.act3 - s.act1;
        return {
          draw: d,
          stats: [['Estimated running time', run + ' minutes', mpp.toFixed(2) + ' minutes a page'], ['Act one', Math.round(s.pages * s.act1 / 100) + ' pages'], ['Act two', Math.round(s.pages * mid / 100) + ' pages', mid > 55 ? 'a long middle: watch for sag' : 'about half the script'], ['Act three', Math.round(s.pages * (100 - s.act3) / 100) + ' pages']],
          verdict: verdict
        };
      },
      note: 'The page-a-minute rule only works because scripts use one standard format: 12-point Courier, set margins. It is an average. A page of fight description can take three minutes on screen, and a page of fast banter thirty seconds. The beat positions are conventions, not rules.'
    });
  };
})();
