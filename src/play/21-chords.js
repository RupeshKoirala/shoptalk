/* Day 12: chord progressions by number. Pick four chords and hear how they pull toward home. */
(function () {
  'use strict';
  var HF = window.HF;
  var NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  var DEG = { I: [0, '', 'T'], ii: [2, 'm', 'S'], iii: [4, 'm', 'T'], IV: [5, '', 'S'], V: [7, '', 'D'], vi: [9, 'm', 'T'], 'vii°': [11, 'dim', 'D'], 'bVII': [10, '', 'S'] };
  var FN = { T: ['Home (tonic)', 'c1'], S: ['Away (subdominant)', 'c3'], D: ['Tension (dominant)', 'c5'] };
  var ctx = null, last = [];
  function play(chords) {
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    var t = ctx.currentTime + 0.05;
    chords.forEach(function (ch, i) { ch.forEach(function (f) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t + i * 0.8); g.gain.linearRampToValueAtTime(0.08, t + i * 0.8 + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.8 + 0.78); o.connect(g); g.connect(ctx.destination); o.start(t + i * 0.8); o.stop(t + i * 0.8 + 0.8); }); });
  }
  HF.play['chords'] = function (root) {
    var opts = Object.keys(DEG).map(function (k) { return [k, k]; });
    HF.bench(root, {
      inputs: [
        { k: 'key', label: 'Key', opts: NAMES.map(function (n, i) { return [String(i), n + ' major']; }), v: '0' },
        { k: 'c1', label: 'Chord 1', opts: opts, v: 'I' }, { k: 'c2', label: 'Chord 2', opts: opts, v: 'V' },
        { k: 'c3', label: 'Chord 3', opts: opts, v: 'vi' }, { k: 'c4', label: 'Chord 4', opts: opts, v: 'IV' }
      ],
      presets: [['I V vi IV (pop)', { c1: 'I', c2: 'V', c3: 'vi', c4: 'IV' }], ['I vi IV V (doo-wop)', { c1: 'I', c2: 'vi', c3: 'IV', c4: 'V' }], ['vi IV I V (sad pop)', { c1: 'vi', c2: 'IV', c3: 'I', c4: 'V' }], ['ii V I I (jazz)', { c1: 'ii', c2: 'V', c3: 'I', c4: 'I' }], ['I bVII IV I (rock)', { c1: 'I', c2: 'bVII', c3: 'IV', c4: 'I' }]],
      calc: function (s) {
        var k = +s.key, seq = [s.c1, s.c2, s.c3, s.c4];
        var name = function (d) { var x = DEG[d]; return NAMES[(k + x[0]) % 12] + (x[1] === 'm' ? 'm' : x[1] === 'dim' ? '°' : ''); };
        var triad = function (d) { var x = DEG[d], r = 48 + k + x[0], third = x[1] === '' ? 4 : 3, fifth = x[1] === 'dim' ? 6 : 7; return [r, r + third, r + fifth].map(function (m) { return 440 * Math.pow(2, (m - 69) / 12); }); };
        last = seq.map(triad);
        var W = 640, cw = 150, d = '<svg viewBox="0 0 ' + W + ' 110" class="sv" role="img"><title>The four chords, colored by their job: home, away or tension</title>';
        seq.forEach(function (c, i) { var f = DEG[c][2], col = f === 'T' ? 'var(--st1)' : f === 'S' ? 'var(--st3)' : 'var(--st5)'; d += '<rect x="' + (i * (cw + 13) + 2) + '" y="6" width="' + cw + '" height="96" rx="12" fill="' + col + '"/><text x="' + (i * (cw + 13) + 2 + cw / 2) + '" y="52" text-anchor="middle" class="sv-w" style="font-size:28px">' + name(c) + '</text><text x="' + (i * (cw + 13) + 2 + cw / 2) + '" y="84" text-anchor="middle" class="sv-w">' + c + '</text>'; });
        d += '</svg>';
        var end = DEG[s.c4][2], loop = DEG[s.c1][2];
        var v = end === 'D' && s.c1 === 'I' ? ['good', 'Loops forever', 'Ending on the tension chord pulls the ear straight back to chord 1. That is why these progressions repeat for a whole song.'] : s.c4 === 'I' ? ['good', 'Resolves', 'The last chord is home. It sounds finished, like the end of a verse or a song.'] : end === 'D' ? ['warn', 'Left hanging', 'It ends on tension without returning home: useful before a chorus.'] : ['good', 'Floats', 'No strong pull home. Many modern songs avoid resolving to keep the loop moving.'];
        return { draw: d, stats: [['Chords', seq.map(name).join(' · ')], ['Jobs', seq.map(function (c) { return FN[DEG[c][2]][0].split(' ')[0]; }).join(' → ')], ['Starts on', loop === 'T' ? 'a home chord' : 'an away chord']], verdict: v };
      },
      note: 'Chords are built from the major scale of the key, three notes each. Real songs add sevenths, inversions, borrowed chords and a bass line that changes the color, and genres differ in which pulls they use.'
    });
    root.appendChild(HF.h('div', { cls: 'pg-actions' }, [HF.btn('Play the progression', function () { play(last); }, 'btn')]));
  };
})();
