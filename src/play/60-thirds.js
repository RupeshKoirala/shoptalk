/* Day 51: where to put the subject. Thirds, center and the eye's path. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['thirds'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'x', label: 'Subject left to right', min: 5, max: 95, step: 1, v: 33, fmt: function (v) { return v + '%'; } },
        { k: 'hz', label: 'Horizon height', min: 10, max: 90, step: 1, v: 67, fmt: function (v) { return v + '% from top'; } },
        { k: 'face', label: 'Subject faces', opts: [['in', 'Into the frame'], ['out', 'Out of the frame']], v: 'in' },
        { k: 'grid', label: 'Show the thirds grid', check: true, v: true }
      ],
      presets: [['Rule of thirds', { x: 33, hz: 67, face: 'in', grid: true }], ['Dead center', { x: 50, hz: 50, face: 'in', grid: true }], ['Big sky', { x: 67, hz: 80, face: 'in', grid: true }], ['Facing out', { x: 85, hz: 67, face: 'out', grid: true }]],
      calc: function (s) {
        var W = 640, H = 320, sx = W * s.x / 100, hy = H * s.hz / 100, dir = (s.face === 'in') === (s.x < 50) ? 1 : -1;
        var d = '<svg viewBox="0 0 640 320" class="sv" role="img"><title>A landscape with a figure, and the thirds grid</title><rect width="640" height="' + hy + '" fill="#bcd6e6"/><rect y="' + hy + '" width="640" height="' + (H - hy) + '" fill="#8fae7a"/>';
        d += '<circle cx="' + (W * 0.82) + '" cy="' + Math.max(30, hy * 0.35) + '" r="22" fill="#f4d27a"/>';
        d += '<g transform="translate(' + sx + ',' + (hy + (H - hy) * 0.35) + ') scale(' + dir + ',1)"><circle cx="0" cy="-70" r="12" fill="#3b3b3b"/><rect x="-10" y="-58" width="20" height="44" rx="6" fill="#3b3b3b"/><line x1="-6" y1="-14" x2="-8" y2="18" stroke="#3b3b3b" stroke-width="7"/><line x1="6" y1="-14" x2="8" y2="18" stroke="#3b3b3b" stroke-width="7"/><polygon points="10,-74 26,-70 10,-66" fill="#3b3b3b"/></g>';
        if (s.grid) [1, 2].forEach(function (i) { d += '<line x1="' + W * i / 3 + '" y1="0" x2="' + W * i / 3 + '" y2="' + H + '" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 5"/><line x1="0" y1="' + H * i / 3 + '" x2="' + W + '" y2="' + H * i / 3 + '" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 5"/>'; });
        d += '</svg>';
        var offX = Math.min(Math.abs(s.x - 33.3), Math.abs(s.x - 66.7)), offH = Math.min(Math.abs(s.hz - 33.3), Math.abs(s.hz - 66.7)), cen = Math.abs(s.x - 50) < 5;
        var v = s.face === 'out' ? ['warn', 'Looking out', 'A figure facing the edge leads the eye out of the picture. Photographers call the space in front of a subject "lead room" or "nose room."'] : cen && Math.abs(s.hz - 50) < 6 ? ['warn', 'Static', 'A centered subject and a centered horizon split the picture in half. Symmetry can be powerful for formal or frontal subjects, but here it feels still.'] : offX < 6 && offH < 8 ? ['good', 'On the thirds', 'Subject and horizon near the thirds lines give a balanced but lively frame. It is a guideline painters used long before cameras, not a law.'] : ['good', 'Your choice', 'Off the guidelines can work: a low horizon stresses sky, a subject near the edge suggests movement or isolation.'];
        return { draw: d, stats: [['Distance from a thirds line', Math.round(offX) + '%', 'subject, horizontally'], ['Horizon', s.hz < 40 ? 'high: the land dominates' : s.hz > 60 ? 'low: the sky dominates' : 'middle']], verdict: v };
      },
      note: 'Composition rules describe habits that often work. Great paintings and photographs break them all the time on purpose.'
    });
  };
})();
