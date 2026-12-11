/* Day 15: a vibrating string. Length, tension and weight set the pitch; harmonics set the color. */
(function () {
  'use strict';
  var HF = window.HF;
  var NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  var ctx = null, lastF = 220, lastH = [1, 0.5, 0.33, 0.25];
  function play() {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    var t = ctx.currentTime + 0.05, g = ctx.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.8); g.connect(ctx.destination);
    lastH.forEach(function (a, i) { if (!a || lastF * (i + 1) > 16000) return; var o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = lastF * (i + 1); og.gain.value = a * 0.3; o.connect(og); og.connect(g); o.start(t); o.stop(t + 1.8); });
  }
  HF.play['string'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'L', label: 'Vibrating length (nut to bridge)', min: 0.2, max: 1.4, step: 0.005, v: 0.648, fmt: function (v) { return (v * 100).toFixed(1) + ' cm'; } },
        { k: 'T', label: 'Tension', min: 20, max: 900, step: 1, v: 73, fmt: function (v) { return v + ' newtons (about ' + Math.round(v / 9.81) + ' kg)'; } },
        { k: 'mu', label: 'String weight', min: 0.3, max: 40, step: 0.1, v: 0.4, fmt: function (v) { return (+v).toFixed(1) + ' grams a meter'; } },
        { k: 'pluck', label: 'Where it is struck or plucked', opts: [['0.5', 'In the middle (soft, round)'], ['0.25', 'A quarter of the way (balanced)'], ['0.1', 'Near the bridge (bright, twangy)']], v: '0.25' }
      ],
      presets: [['Guitar high E', { L: 0.648, T: 73, mu: 0.4, pluck: '0.1' }], ['Guitar low E', { L: 0.648, T: 75, mu: 6.6, pluck: '0.25' }], ['Violin A', { L: 0.328, T: 50, mu: 0.6, pluck: '0.25' }], ['Piano A4', { L: 0.38, T: 690, mu: 6.2, pluck: '0.1' }], ['Bass guitar low E', { L: 0.864, T: 180, mu: 35, pluck: '0.25' }]],
      calc: function (s) {
        var mu = s.mu / 1000, f = 1 / (2 * s.L) * Math.sqrt(s.T / mu), midi = 69 + 12 * Math.log2(f / 440), nearest = Math.round(midi), cents = Math.round((midi - nearest) * 100);
        var p = +s.pluck, amps = [1, 2, 3, 4, 5, 6].map(function (n) { return Math.abs(Math.sin(n * Math.PI * p)) / n; });
        lastF = f; lastH = amps;
        var W = 640, rowH = 34, d = '<svg viewBox="0 0 ' + W + ' ' + (rowH * 4 + 30) + '" class="sv" role="img"><title>The first four ways the string vibrates, and how strongly each sounds for this pluck</title>';
        for (var n = 1; n <= 4; n++) {
          var y = 18 + (n - 1) * rowH, a = amps[n - 1], path = '', path2 = '';
          for (var i = 0; i <= 80; i++) { var x = 95 + (W - 245) * i / 80, yy = Math.sin(n * Math.PI * i / 80) * 12 * Math.max(a, 0.05); path += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y - yy).toFixed(1); path2 += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + yy).toFixed(1); }
          d += '<text x="4" y="' + (y + 4) + '" class="sv-s">' + (n === 1 ? 'Fundamental' : 'Harmonic ' + n) + '</text><path d="' + path + '" class="sv-accs" opacity="' + (0.3 + a * 0.7).toFixed(2) + '"/><path d="' + path2 + '" class="sv-thin"/>';
          d += '<rect x="' + (W - 70) + '" y="' + (y - 7) + '" width="' + (60 * a).toFixed(1) + '" height="14" rx="3" class="sv-stage"/><text x="' + (W - 72) + '" y="' + (y + 4) + '" text-anchor="end" class="sv-s">' + Math.round(f * n) + ' Hz</text>';
        }
        d += '<line x1="' + (95 + (W - 245) * p) + '" x2="' + (95 + (W - 245) * p) + '" y1="4" y2="' + (rowH * 4 + 8) + '" class="sv-dash"/><text x="' + (99 + (W - 245) * p) + '" y="' + (rowH * 4 + 24) + '" class="sv-s">pluck point</text></svg>';
        return {
          draw: d,
          stats: [['Pitch', Math.round(f) + ' Hz'], ['Nearest note', NAMES[((nearest % 12) + 12) % 12] + (Math.floor(nearest / 12) - 1), cents === 0 ? 'in tune' : (cents > 0 ? '+' : '') + cents + ' cents ' + (cents > 0 ? 'sharp' : 'flat')], ['Halve the length', Math.round(f * 2) + ' Hz', 'one octave up: the 12th fret']],
          verdict: Math.abs(cents) <= 5 ? ['good', 'In tune', 'Within five cents of a note, about as close as most ears can tell.'] : ['warn', 'Out of tune', 'Turn the tuning peg: tension is the easy way to move pitch a little.']
        };
      },
      note: 'The ideal string formula: frequency equals one over twice the length, times the square root of tension over weight per meter. Real strings are stiff, so their upper harmonics run slightly sharp, most noticeably on pianos.'
    });
    root.appendChild(HF.h('div', { cls: 'pg-actions' }, [HF.btn('Pluck it', play, 'btn')]));
  };
})();
