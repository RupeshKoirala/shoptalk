/* Day 7: the makeup chair. What prosthetics do to a shooting day. */
(function () {
  'use strict';
  var HF = window.HF;
  var hr = function (v) { var h = Math.floor(v), m = Math.round((v - h) * 60); return h + ':' + String(m).padStart(2, '0'); };
  HF.play['chair'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'look', label: 'The look', opts: [['beauty', 'Beauty makeup and hair'], ['age', 'Old-age makeup'], ['wound', 'Wounds and blood'], ['creature', 'Full creature prosthetic']], v: 'age' },
        { k: 'day', label: 'Actor\'s working day, door to door', min: 10, max: 14, step: 0.5, v: 12, fmt: function (v) { return (+v).toFixed(1) + ' hours'; } },
        { k: 'scenes', label: 'Camera hours needed in this look', min: 5, max: 120, step: 5, v: 40, fmt: function (v) { return v + ' hours'; } },
        { k: 'team', label: 'Artists working on the actor at once', min: 1, max: 4, step: 1, v: 2, fmt: function (v) { return v + (v === 1 ? ' artist' : ' artists'); } }
      ],
      presets: [['Romantic lead', { look: 'beauty', day: 12, scenes: 60, team: 2 }], ['Aged forty years', { look: 'age', day: 12, scenes: 40, team: 2 }], ['War film', { look: 'wound', day: 12, scenes: 30, team: 2 }], ['The monster', { look: 'creature', day: 12, scenes: 50, team: 3 }]],
      calc: function (s) {
        var L = { beauty: [1.2, 0.3, 0, 'none'], age: [3.5, 1, 600, 'silicone face and neck pieces, a wig, age spots'], wound: [1.6, 0.5, 150, 'gelatin or silicone wounds, blood'], creature: [7, 1.5, 3000, 'a full head, hands and a suit'] }[s.look];
        var on = L[0] * (1 + 0.7 / s.team) / 1.35, off = L[1], cam = Math.max(0.5, s.day - on - off - 1 - 0.75), days = Math.ceil(s.scenes / (cam * 0.75)), cost = days * L[2];
        var parts = [['In the chair', on, 'c4'], ['Lunch and breaks', 1, 'c1'], ['Waiting, rehearsals, moves', 0.75 + cam * 0.25, 'c2'], ['In front of the camera', cam * 0.75, 'c3'], ['Removal', off, 'c5']];
        return {
          stats: [['Time in the chair', hr(on) + ' hours', 'before the crew even starts'], ['Usable camera time a day', hr(cam * 0.75) + ' hours'], ['Shooting days in this look', days + ' days'], ['Single-use pieces', L[2] ? '$' + cost.toLocaleString('en-US') : 'none', L[3]]],
          bars: { title: 'The actor\'s day, in hours', rows: parts.map(function (p) { return [p[0], p[1], p[2], hr(p[1])]; }) },
          verdict: on > 4 ? ['bad', 'Call time in the middle of the night', 'The actor arrives hours before the crew. Directors cut scenes in heavy makeup, or use a double for wide shots.'] : on > 2 ? ['warn', 'Early start', 'The makeup team becomes part of the schedule. The first assistant director plans the day around the chair.'] : ['good', 'Ordinary prep', 'Hair and makeup run alongside the crew setting up the first shot.']
        };
      },
      note: 'Rough times based on published accounts of real productions. Prosthetic appliances are usually made fresh for each day and destroyed on removal. The model ignores touch-ups between takes, which in heat can be constant.'
    });
  };
})();
