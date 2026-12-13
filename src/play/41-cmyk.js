/* Day 32: mix the four process inks and check total ink coverage. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['cmyk'] = function (root) {
    var pct = function (v) { return v + '%'; };
    HF.bench(root, {
      inputs: [
        { k: 'c', label: 'Cyan', min: 0, max: 100, step: 5, v: 60, fmt: pct },
        { k: 'm', label: 'Magenta', min: 0, max: 100, step: 5, v: 0, fmt: pct },
        { k: 'y', label: 'Yellow', min: 0, max: 100, step: 5, v: 100, fmt: pct },
        { k: 'k', label: 'Black (K)', min: 0, max: 100, step: 5, v: 0, fmt: pct },
        { k: 'paper', label: 'Paper', opts: [['coated', 'Coated (glossy magazine)'], ['uncoated', 'Uncoated (office, book)'], ['news', 'Newsprint']], v: 'coated' }
      ],
      presets: [['Leaf green', { c: 60, m: 0, y: 100, k: 0, paper: 'coated' }], ['Rich black', { c: 60, m: 40, y: 40, k: 100, paper: 'coated' }], ['Too much ink', { c: 100, m: 100, y: 100, k: 100, paper: 'uncoated' }], ['Skin tone', { c: 10, m: 35, y: 45, k: 0, paper: 'coated' }]],
      calc: function (s) {
        var dull = { coated: 1, uncoated: 0.88, news: 0.75 }[s.paper], paperW = { coated: [250, 250, 250], uncoated: [244, 242, 236], news: [228, 224, 214] }[s.paper];
        var C = s.c / 100, M = s.m / 100, Y = s.y / 100, K = s.k / 100;
        var rgb = [255 * (1 - C) * (1 - K), 255 * (1 - M) * (1 - K), 255 * (1 - Y) * (1 - K)].map(function (v, i) { return Math.round((v / 255 * paperW[i]) * dull + (1 - dull) * 128 * (1 - K)); });
        var tac = s.c + s.m + s.y + s.k, limit = { coated: 320, uncoated: 280, news: 240 }[s.paper];
        var hex = '#' + rgb.map(function (v) { return ('0' + Math.max(0, Math.min(255, v)).toString(16)).slice(-2); }).join('');
        var d = '<svg viewBox="0 0 640 170" class="sv" role="img"><title>The printed color, and the four inks as overlapping dots</title><rect width="640" height="170" rx="10" fill="rgb(' + paperW.join(',') + ')"/><rect x="20" y="20" width="200" height="130" rx="8" fill="' + hex + '"/>';
        var inks = [['#00a3e0', C], ['#e6007e', M], ['#ffe600', Y], ['#1a1a1a', K]], names = ['C', 'M', 'Y', 'K'];
        inks.forEach(function (ink, i) { for (var r = 0; r < 3; r++) for (var q = 0; q < 4; q++) { var cx = 270 + i * 90 + q * 18, cy = 45 + r * 30, rad = 8 * Math.sqrt(ink[1]); if (rad > 0.3) d += '<circle cx="' + cx + '" cy="' + cy + '" r="' + rad.toFixed(1) + '" fill="' + ink[0] + '" opacity=".9"/>'; } d += '<text x="' + (270 + i * 90 + 27) + '" y="150" text-anchor="middle" fill="#333" font-size="13" font-weight="700">' + names[i] + ' ' + Math.round(ink[1] * 100) + '%</text>'; });
        d += '</svg>';
        return {
          draw: d,
          stats: [['Printed color, roughly', hex.toUpperCase()], ['Total ink coverage', tac + '%', 'the printer\'s limit on this paper is about ' + limit + '%']],
          verdict: tac > limit ? ['bad', 'Too much ink', 'Above the limit the ink will not dry, smears onto the next sheet and soaks through. Printers rebuild dark colors with more black and less color ink.'] : s.paper === 'news' ? ['warn', 'Muted', 'Newsprint is gray and absorbent, so colors spread and look duller.'] : ['good', 'Prints well', 'Within the ink limit for this paper.']
        };
      },
      note: 'A simple conversion for the screen. Real presses use color profiles for each paper and press, dot gain makes dots spread as ink soaks in, and some colors on a screen cannot be printed with four inks at all.'
    });
  };
})();
