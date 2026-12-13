/* Day 45: the designer's rules of thumb for a living room. */
(function () {
  'use strict';
  var HF = window.HF;
  var RUGS = [[5, 8], [6, 9], [8, 10], [9, 12], [10, 14], [12, 15]];
  HF.play['room'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'L', label: 'Room length', min: 10, max: 30, step: 1, v: 16, fmt: function (v) { return v + ' ft'; } },
        { k: 'W', label: 'Room width', min: 9, max: 24, step: 1, v: 13, fmt: function (v) { return v + ' ft'; } },
        { k: 'sofa', label: 'Sofa length', min: 5, max: 10, step: 0.5, v: 7, fmt: function (v) { return (+v).toFixed(1) + ' ft'; } },
        { k: 'ceil', label: 'Ceiling height', min: 8, max: 12, step: 1, v: 8, fmt: function (v) { return v + ' ft'; } }
      ],
      presets: [['Small apartment', { L: 12, W: 10, sofa: 6, ceil: 8 }], ['Family room', { L: 18, W: 15, sofa: 8, ceil: 9 }], ['Big open space', { L: 26, W: 20, sofa: 9.5, ceil: 11 }]],
      calc: function (s) {
        var maxL = s.L - 3, maxW = s.W - 3, rug = RUGS.filter(function (r) { return r[1] <= maxL && r[0] <= maxW; }).pop() || RUGS[0];
        var chand = s.L + s.W, lumens = Math.round(s.L * s.W * 20 / 100) * 100, table = s.sofa * 2 / 3;
        var k = Math.min(600 / s.L, 186 / s.W), ox = (640 - s.L * k) / 2, oy = 12, d = '<svg viewBox="0 0 640 210" class="sv" role="img"><title>Floor plan of the room with rug, sofa and coffee table</title><rect class="sv-bg" width="640" height="210" rx="10"/>';
        d += '<rect x="' + ox + '" y="' + oy + '" width="' + s.L * k + '" height="' + s.W * k + '" class="sv-line"/>';
        var rx = ox + (s.L - rug[1]) / 2 * k, ry = oy + (s.W - rug[0]) / 2 * k;
        d += '<rect class="sv-soft" x="' + rx + '" y="' + ry + '" width="' + rug[1] * k + '" height="' + rug[0] * k + '"/>';
        var sx = ox + (s.L - s.sofa) / 2 * k, sy = ry + rug[0] * k - 1.5 * k;
        d += '<rect class="sv-stage" x="' + sx + '" y="' + sy + '" width="' + s.sofa * k + '" height="' + 3 * k + '" rx="4"/>';
        d += '<rect class="sv-acc" x="' + (ox + (s.L - table) / 2 * k) + '" y="' + (sy - 1.25 * k - 2 * k) + '" width="' + table * k + '" height="' + 2 * k + '" rx="3"/>';
        d += '<circle cx="' + (ox + s.L * k / 2) + '" cy="' + (oy + s.W * k / 2) + '" r="' + chand / 24 * k / 2 + '" class="sv-dash"/>';
        d += '<text class="sv-s" x="' + (rx + 6) + '" y="' + (ry + 14) + '">rug ' + rug[0] + ' × ' + rug[1] + '</text></svg>';
        return {
          draw: d,
          stats: [['Rug', rug[0] + ' × ' + rug[1] + ' ft', 'leave about 12 to 18 in of floor showing'], ['Coffee table', 'about ' + table.toFixed(1) + ' ft long', 'two-thirds of the sofa, 14 to 18 in away'], ['Chandelier diameter', 'about ' + chand + ' in', 'room length + width in feet, read as inches'], ['Light needed', 'about ' + lumens.toLocaleString() + ' lumens', 'roughly 20 per sq ft, split across layers']],
          verdict: s.ceil >= 10 ? ['good', 'Tall ceiling', 'Hang fixtures lower than the ceiling so they relate to the furniture, and add about 2 to 3 inches of chandelier height per foot of ceiling.'] : ['good', 'Standard ceiling', 'In a room with an 8 ft ceiling, a flush or semi-flush fixture keeps 7 ft of clearance where people walk.']
        };
      },
      note: 'These are designers\' rules of thumb, not laws. Walkways of about 36 in, sight lines and how the room is used come first.'
    });
  };
})();
