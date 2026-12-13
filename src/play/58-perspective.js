/* Day 49: one-point perspective, the Renaissance trick. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['perspective'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'hx', label: 'Vanishing point, left to right', min: 10, max: 90, step: 5, v: 50, fmt: function (v) { return v + '%'; } },
        { k: 'hy', label: 'Horizon (eye level) height', min: 15, max: 85, step: 5, v: 45, fmt: function (v) { return v + '% from top'; } },
        { k: 'n', label: 'Floor tiles across', min: 4, max: 12, step: 1, v: 8 },
        { k: 'cols', label: 'Columns on each side', min: 0, max: 6, step: 1, v: 4 },
        { k: 'lines', label: 'Show construction lines', check: true, v: true }
      ],
      presets: [['Centered, like Leonardo\'s Last Supper', { hx: 50, hy: 40, n: 8, cols: 4, lines: true }], ['Low horizon: monumental', { hx: 50, hy: 75, n: 8, cols: 5, lines: true }], ['High horizon: looking down', { hx: 50, hy: 20, n: 10, cols: 3, lines: true }], ['Off-center', { hx: 25, hy: 45, n: 8, cols: 4, lines: false }]],
      calc: function (s) {
        var W = 640, H = 300, vx = W * s.hx / 100, vy = H * s.hy / 100, d = '<svg viewBox="0 0 640 300" class="sv" role="img"><title>A room drawn in one-point perspective</title><rect class="sv-bg" width="640" height="300" rx="10"/>';
        d += '<line class="sv-dash" x1="0" y1="' + vy + '" x2="640" y2="' + vy + '"/><text class="sv-s" x="8" y="' + (vy - 6) + '">horizon = eye level</text>';
        var base = H - 4;
        for (var i = 0; i <= s.n; i++) { var x = i * W / s.n; d += '<line class="' + (s.lines ? 'sv-thin' : 'sv-line') + '" x1="' + x + '" y1="' + base + '" x2="' + (x + (vx - x) * 0.82) + '" y2="' + (base + (vy - base) * 0.82) + '"/>'; if (s.lines) d += '<line class="sv-dash" x1="' + (x + (vx - x) * 0.82) + '" y1="' + (base + (vy - base) * 0.82) + '" x2="' + vx + '" y2="' + vy + '" opacity=".4"/>'; }
        var t = 0;
        for (var j = 0; j < 9; j++) { t = 1 - Math.pow(0.78, j); var y = base + (vy - base) * t * 0.82 / (1 - Math.pow(0.78, 9)) * (1 - Math.pow(0.78, 9)); var xl = 0 + (vx - 0) * t * 0.82 / 1, xr = W + (vx - W) * t * 0.82; y = base + (vy - base) * t * 0.82; d += '<line class="sv-thin" x1="' + xl + '" y1="' + y + '" x2="' + xr + '" y2="' + y + '"/>'; }
        for (var c = 0; c < s.cols; c++) {
          var tt = 0.1 + c * 0.7 / Math.max(1, s.cols), sc = 1 - tt;
          [[60, 1], [W - 60, -1]].forEach(function (p) { var x0 = p[0] + (vx - p[0]) * tt, yb = base + (vy - base) * tt, h = 230 * sc; d += '<rect class="sv-stage" x="' + (x0 - 9 * sc) + '" y="' + (yb - h) + '" width="' + 18 * sc + '" height="' + h + '"/>'; });
        }
        d += '<circle class="sv-acc" cx="' + vx + '" cy="' + vy + '" r="6"/><text class="sv-t" x="' + (vx + 10) + '" y="' + (vy + 18) + '">vanishing point</text></svg>';
        return {
          draw: d,
          stats: [['Viewer\'s eye', s.hy < 35 ? 'high, looking down' : s.hy > 65 ? 'low, looking up' : 'standing height'], ['Parallel lines that recede', 'all meet at one point on the horizon']],
          verdict: ['good', 'Linear perspective', 'Brunelleschi demonstrated the method in Florence around 1415, and Alberti wrote it down in 1435. Renaissance painters put the vanishing point on the most important figure, so every line in the room leads the eye there.']
        };
      },
      note: 'One-point perspective treats the scene as a box seen straight on. Real scenes need two or three vanishing points, and painters often bent the rules on purpose.'
    });
  };
})();
