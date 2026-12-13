/* Day 47: mix light and mix ink. Additive against subtractive color. */
(function () {
  'use strict';
  var HF = window.HF;
  function hex(r, g, b) { return '#' + [r, g, b].map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  HF.play['mix'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'mode', label: 'Mixing', opts: [['light', 'Light (screens, stage lights): red, green, blue'], ['ink', 'Ink or paint (printing): cyan, magenta, yellow']], v: 'light' },
        { k: 'a', label: 'Red or cyan', min: 0, max: 100, step: 5, v: 100, fmt: function (v) { return v + '%'; } },
        { k: 'b', label: 'Green or magenta', min: 0, max: 100, step: 5, v: 100, fmt: function (v) { return v + '%'; } },
        { k: 'c', label: 'Blue or yellow', min: 0, max: 100, step: 5, v: 0, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Yellow from light', { mode: 'light', a: 100, b: 100, c: 0 }], ['White from light', { mode: 'light', a: 100, b: 100, c: 100 }], ['Green from ink', { mode: 'ink', a: 100, b: 0, c: 100 }], ['Muddy brown from ink', { mode: 'ink', a: 50, b: 70, c: 90 }]],
      calc: function (s) {
        var L = s.mode === 'light', r, g, b;
        if (L) { r = s.a * 2.55; g = s.b * 2.55; b = s.c * 2.55; } else { r = 255 * (1 - s.a / 100); g = 255 * (1 - s.b / 100); b = 255 * (1 - s.c / 100); }
        var col = hex(r, g, b), d = '<svg viewBox="0 0 640 220" class="sv" role="img"><title>Three overlapping circles and the mixed color</title><rect width="640" height="220" rx="10" fill="' + (L ? '#000' : '#fff') + '"/>';
        var cs = L ? [['#ff0000', s.a], ['#00ff00', s.b], ['#0000ff', s.c]] : [['#00ffff', s.a], ['#ff00ff', s.b], ['#ffff00', s.c]], pos = [[150, 85], [210, 85], [180, 135]];
        d += '<g style="mix-blend-mode:normal">';
        cs.forEach(function (c, i) { d += '<circle cx="' + pos[i][0] + '" cy="' + pos[i][1] + '" r="58" fill="' + c[0] + '" fill-opacity="' + (c[1] / 100) + '" style="mix-blend-mode:' + (L ? 'screen' : 'multiply') + '"/>'; });
        d += '</g><rect x="380" y="40" width="200" height="140" rx="10" fill="' + col + '" stroke="#888"/><text x="480" y="205" text-anchor="middle" font-size="13" fill="#888">' + col.toUpperCase() + '</text></svg>';
        return {
          draw: d,
          stats: [['Mixed color', col.toUpperCase(), 'as a screen shows it'], ['Rule', L ? 'Each light adds wavelengths' : 'Each ink subtracts wavelengths'], ['All three at 100%', L ? 'white' : 'near black (printers add K)']],
          verdict: L ? ['good', 'Additive', 'Red plus green light make yellow, which surprises everyone used to paint. Your eye has three kinds of cone cells, and screens fool them with three colors of light.'] : ['good', 'Subtractive', 'Each ink absorbs part of white light. Cyan absorbs red, magenta absorbs green, yellow absorbs blue. Stack all three and little light escapes.']
        };
      },
      note: 'Idealized primaries. Real inks and phosphors are impure, so real cyan and magenta make a duller blue, and screens and prints cover different ranges of color (gamuts).'
    });
  };
})();
