/* Day 6: from pages to shooting days, and what long days cost. */
(function () {
  'use strict';
  var HF = window.HF;
  var M = function (v) { return '$' + (v >= 1e6 ? (v / 1e6).toFixed(1) + ' million' : Math.round(v / 1000) + ' thousand'); };
  HF.play['schedule'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'pages', label: 'Script length', min: 40, max: 140, step: 1, v: 105, fmt: function (v) { return v + ' pages'; } },
        { k: 'ppd', label: 'Pages shot a day', min: 1, max: 10, step: 0.5, v: 3, fmt: function (v) { return (+v).toFixed(1) + ' pages'; } },
        { k: 'moves', label: 'Company moves a week', min: 0, max: 5, step: 1, v: 2, fmt: function (v) { return v + (v === 1 ? ' move' : ' moves'); } },
        { k: 'hours', label: 'Length of a shooting day', min: 10, max: 16, step: 0.5, v: 12, fmt: function (v) { return (+v).toFixed(1) + ' hours'; } },
        { k: 'crew', label: 'Crew size', min: 20, max: 300, step: 10, v: 120, fmt: function (v) { return v + ' people'; } }
      ],
      presets: [['Studio feature', { pages: 115, ppd: 2.5, moves: 2, hours: 12, crew: 220 }], ['Indie in a hurry', { pages: 95, ppd: 6, moves: 3, hours: 13, crew: 30 }], ['Network TV episode', { pages: 55, ppd: 7, moves: 3, hours: 12.5, crew: 110 }], ['Pushing into triple time', { pages: 105, ppd: 4, moves: 4, hours: 16, crew: 120 }]],
      calc: function (s) {
        var ppd = s.ppd * Math.max(0.6, 1 - s.moves * 0.06), days = Math.ceil(s.pages / ppd), weeks = days / 5;
        var rate = 55, base = s.crew * rate * Math.min(s.hours, 8), ot1 = s.crew * rate * 1.5 * Math.max(0, Math.min(s.hours, 15) - 8), ot3 = s.crew * rate * 3 * Math.max(0, s.hours - 15);
        var labor = base + ot1 + ot3, perDay = labor + 60000, total = perDay * days;
        var home = 24 - s.hours - 1.5;
        return {
          stats: [['Shooting days', days + ' days', (weeks).toFixed(1) + ' five-day weeks'], ['Pages a day after moves', ppd.toFixed(1)], ['Cost of a shooting day', M(perDay), Math.round((ot1 + ot3) / labor * 100) + '% of labor is overtime'], ['Total for the shoot', M(total), M(total / s.pages) + ' a page']],
          bars: { title: 'Crew labor for one day', rows: [['First 8 hours', base, 'c1', M(base)], ['Hours 9 to 15 at time and a half', ot1, 'c2', M(ot1)], ['Past hour 15 at triple time', ot3, 'c5', M(ot3)]] },
          verdict: home < 9 ? ['bad', 'Unsafe turnaround', 'Leaves about ' + home.toFixed(1) + ' hours for travel home, sleep and the drive back. Union contracts require rest periods, and tired crews crash cars.'] : s.hours > 12 ? ['warn', 'Long days', 'Every hour past twelve costs more and buys less. Most productions plan twelve.'] : ['good', 'A sustainable pace', 'A twelve-hour day is the industry norm, including lunch.']
        };
      },
      note: 'A teaching model with a made-up average wage of $55 an hour and $60,000 a day for equipment, locations and catering. Real union rules vary by contract and department. Overtime above 15 hours is paid at triple time under the 2024 IATSE agreement (checked December 2026).'
    });
  };
})();
