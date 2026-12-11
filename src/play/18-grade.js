/* Day 9: grade a shot. Every color in the picture goes through the same few controls a colorist uses. */
(function () {
  'use strict';
  var HF = window.HF;
  var BASE = { sky: [150, 185, 215], sun: [255, 236, 190], far: [120, 140, 120], hill: [86, 120, 70], road: [120, 112, 100], skin: [205, 158, 126], coat: [70, 80, 110], shadow: [40, 44, 40] };
  function grade(c, s) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    r += s.temp / 300; b -= s.temp / 300; g += s.tint / 400;
    var y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    var sat = s.sat / 100; r = y + (r - y) * sat; g = y + (g - y) * sat; b = y + (b - y) * sat;
    var con = s.con / 100; r = 0.5 + (r - 0.5) * con; g = 0.5 + (g - 0.5) * con; b = 0.5 + (b - 0.5) * con;
    if (s.teal) { var w = Math.max(0, 1 - y * 1.8); r -= 0.08 * w; b += 0.1 * w; g += 0.03 * w; var hi = Math.max(0, y - 0.45); r += 0.15 * hi; b -= 0.12 * hi; }
    var lift = s.lift / 100, gain = s.gain / 100;
    return [r, g, b].map(function (v) { v = lift + v * (gain - lift); return Math.round(Math.max(0, Math.min(1, v)) * 255); });
  }
  var hex = function (c) { return 'rgb(' + c.join(',') + ')'; };
  function scene(s, label) {
    var C = {}; for (var k in BASE) C[k] = hex(s ? grade(BASE[k], s) : BASE[k]);
    return '<g><rect width="300" height="200" fill="' + C.sky + '"/><circle cx="235" cy="55" r="24" fill="' + C.sun + '"/><path d="M0 120 Q80 80 160 110 T300 95 V200 H0z" fill="' + C.far + '"/><path d="M0 150 Q100 120 200 140 T300 135 V200 H0z" fill="' + C.hill + '"/><path d="M130 200 L150 140 L160 140 L200 200z" fill="' + C.road + '"/><ellipse cx="96" cy="196" rx="34" ry="5" fill="' + C.shadow + '"/><rect x="82" y="130" width="28" height="64" rx="8" fill="' + C.coat + '"/><circle cx="96" cy="118" r="13" fill="' + C.skin + '"/><rect x="8" y="8" width="' + (label.length * 7.4 + 14) + '" height="22" rx="5" fill="rgba(0,0,0,.55)"/><text x="15" y="24" class="sv-w">' + label + '</text></g>';
  }
  HF.play['grade'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'temp', label: 'Temperature (cool to warm)', min: -50, max: 50, step: 1, v: 0, fmt: function (v) { return v > 0 ? '+' + v + ' warmer' : v < 0 ? v + ' cooler' : 'neutral'; } },
        { k: 'tint', label: 'Tint (magenta to green)', min: -40, max: 40, step: 1, v: 0, fmt: function (v) { return v > 0 ? '+' + v + ' green' : v < 0 ? v + ' magenta' : 'neutral'; } },
        { k: 'sat', label: 'Saturation', min: 0, max: 200, step: 5, v: 100, fmt: function (v) { return v + '%'; } },
        { k: 'con', label: 'Contrast', min: 50, max: 180, step: 5, v: 100, fmt: function (v) { return v + '%'; } },
        { k: 'lift', label: 'Lift (the blacks)', min: -10, max: 30, step: 1, v: 0, fmt: function (v) { return (v > 0 ? '+' : '') + v; } },
        { k: 'gain', label: 'Gain (the whites)', min: 70, max: 130, step: 1, v: 100, fmt: function (v) { return v + '%'; } },
        { k: 'teal', label: 'Teal shadows, orange highlights', check: true, v: false }
      ],
      presets: [['Ungraded', { temp: 0, tint: 0, sat: 100, con: 100, lift: 0, gain: 100, teal: false }], ['Blockbuster', { temp: 6, tint: 0, sat: 115, con: 125, lift: 0, gain: 104, teal: true }], ['Bleach bypass', { temp: -4, tint: 0, sat: 40, con: 160, lift: 0, gain: 100, teal: false }], ['Faded memory', { temp: 28, tint: -6, sat: 70, con: 80, lift: 14, gain: 94, teal: false }], ['Day for night', { temp: -50, tint: 4, sat: 45, con: 120, lift: -6, gain: 72, teal: false }]],
      calc: function (s) {
        var d = '<svg viewBox="0 0 620 200" class="sv" role="img"><title>The same picture before and after your grade</title>' + scene(null, 'Before') + '<g transform="translate(320 0)">' + scene(s, 'After') + '</g></svg>';
        var words = [];
        if (s.temp > 12) words.push('warm'); else if (s.temp < -12) words.push('cold');
        if (s.sat < 60) words.push('desaturated'); else if (s.sat > 130) words.push('vivid');
        if (s.con > 135) words.push('hard contrast'); else if (s.con < 85) words.push('soft, flat contrast');
        if (s.lift > 8) words.push('milky blacks'); if (s.gain < 85) words.push('dark overall');
        if (s.teal) words.push('teal and orange');
        var skin = grade(BASE.skin, s), ok = skin[0] > skin[2] + 25 && skin[0] < 252 && skin[1] > 60;
        return {
          draw: d,
          stats: [['The look', words.length ? words.join(', ') : 'natural'], ['Skin tone', ok ? 'still believable' : 'off', 'colorists check skin first']],
          verdict: ok ? ['good', 'Graded', 'Every color moved together. A colorist would now isolate the face or sky with a window and adjust them separately.'] : ['warn', 'Skin has gone strange', 'Audiences forgive odd skies but not odd faces. Most grades protect skin tones.']
        };
      },
      note: 'Simple arithmetic on eight colors. Real grading works in a wide color space on every pixel, with curves, secondary keys that pick out one color, and windows that follow a face.'
    });
  };
})();
