/* Day 11: notes, scales and frequencies on a keyboard. */
(function () {
  'use strict';
  var HF = window.HF;
  var NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  var SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'], FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var MINORISH = { minor: 1, blues: 1, dorian: 1 };
  function speller(k, mode) { var maj = MINORISH[mode] ? (k + 3) % 12 : k; return [7, 2, 9, 4, 11].indexOf(maj) >= 0 ? SHARP : FLAT; }
  var MODES = { major: [[0, 2, 4, 5, 7, 9, 11], 'Major'], minor: [[0, 2, 3, 5, 7, 8, 10], 'Natural minor'], penta: [[0, 2, 4, 7, 9], 'Major pentatonic'], blues: [[0, 3, 5, 6, 7, 10], 'Blues scale'], dorian: [[0, 2, 3, 5, 7, 9, 10], 'Dorian mode'], chrom: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'Chromatic (all twelve)'] };
  var ctx = null;
  function play(freqs) {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    var t = ctx.currentTime + 0.05;
    freqs.forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t + i * 0.32); g.gain.linearRampToValueAtTime(0.18, t + i * 0.32 + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.32 + 0.3);
      o.connect(g); g.connect(ctx.destination); o.start(t + i * 0.32); o.stop(t + i * 0.32 + 0.32);
    });
  }
  HF.play['scale'] = function (root) {
    var last = [];
    var b = HF.bench(root, {
      inputs: [
        { k: 'key', label: 'Key (the home note)', opts: NAMES.map(function (n, i) { return [String(i), n]; }), v: '0' },
        { k: 'mode', label: 'Scale', opts: Object.keys(MODES).map(function (k) { return [k, MODES[k][1]]; }), v: 'major' },
        { k: 'tune', label: 'Tuning: the A above middle C', min: 415, max: 446, step: 1, v: 440, fmt: function (v) { return v + ' Hz'; } }
      ],
      presets: [['C major', { key: 0, mode: 'major', tune: 440 }], ['A minor', { key: 9, mode: 'minor', tune: 440 }], ['E blues', { key: 4, mode: 'blues', tune: 440 }], ['Baroque pitch', { key: 9, mode: 'major', tune: 415 }]],
      calc: function (s) {
        var k = +s.key, N = speller(k, s.mode), steps = MODES[s.mode][0], set = steps.map(function (x) { return (k + x) % 12; });
        var midi0 = 60 + k, notes = steps.concat([12]).map(function (x) { return midi0 + x; });
        var fr = function (m) { return s.tune * Math.pow(2, (m - 69) / 12); };
        last = notes.map(fr);
        var gaps = steps.concat([12]).slice(1).map(function (x, i) { return x - steps[i]; }), word = gaps.map(function (g) { return g === 1 ? 'H' : g === 2 ? 'W' : g === 3 ? 'W+H' : g + ''; }).join(' ');
        var white = [0, 2, 4, 5, 7, 9, 11], W = 640, wk = W / 15, d = '<svg viewBox="0 0 ' + W + ' 170" class="sv" role="img"><title>A keyboard from middle C, with the notes of the scale marked</title>';
        var x = 0, pos = {};
        for (var m = 60; m <= 84; m++) { var pc = m % 12; if (white.indexOf(pc) >= 0) { pos[m] = [x, 1]; x += wk; } else pos[m] = [x - wk * 0.3, 0]; }
        [1, 0].forEach(function (pass) {
          for (var m2 = 60; m2 <= 84; m2++) {
            var p = pos[m2], isW = p[1] === 1; if (isW !== !!pass) continue;
            var on = m2 >= midi0 && m2 <= midi0 + 12 && set.indexOf(m2 % 12) >= 0, isRoot = (m2 - midi0) % 12 === 0 && on;
            var w = isW ? wk : wk * 0.6, h = isW ? 140 : 88;
            d += '<rect x="' + (p[0] + 1).toFixed(1) + '" y="4" width="' + (w - 2).toFixed(1) + '" height="' + h + '" rx="4" fill="' + (on ? (isRoot ? 'var(--accent)' : 'var(--stage)') : isW ? '#f7f7f4' : '#1a1d21') + '" stroke="#555" stroke-width="1"/>';
            if (on) d += '<text x="' + (p[0] + w / 2).toFixed(1) + '" y="' + (isW ? 132 : 80) + '" text-anchor="middle" class="sv-w">' + N[m2 % 12] + '</text>';
          }
        });
        d += '<text x="2" y="164" class="sv-s">Middle C</text></svg>';
        return {
          draw: d,
          stats: [['Notes', set.map(function (n) { return N[n]; }).join(' ')], ['Steps between notes', word, 'W = whole step, H = half step'], ['Home note frequency', fr(midi0).toFixed(1) + ' Hz', 'one octave up: ' + fr(midi0 + 12).toFixed(1) + ' Hz, exactly double'], ['Each half step', 'times ' + Math.pow(2, 1 / 12).toFixed(4), 'about 6% higher']],
          verdict: s.mode === 'major' ? ['good', 'Bright', 'The major scale: the do-re-mi of most folk, pop and anthems.'] : s.mode === 'minor' || s.mode === 'dorian' ? ['warn', 'Darker', 'The third note is a half step lower than in major, and the whole mood changes.'] : s.mode === 'chrom' ? ['warn', 'Every note', 'Western music has only these twelve. Scales choose a handful of them.'] : ['good', 'Few notes, hard to play wrong', 'Pentatonic and blues scales leave out the notes that clash, which is why beginners improvise with them.']
        };
      },
      note: 'Equal temperament: every half step is the twelfth root of two. Real instruments drift, singers bend notes, and many traditions, including Indian classical music, use intervals this keyboard cannot play.'
    });
    root.appendChild(HF.h('div', { cls: 'pg-actions' }, [HF.btn('Play the scale', function () { play(last); }, 'btn')]));
  };
})();
