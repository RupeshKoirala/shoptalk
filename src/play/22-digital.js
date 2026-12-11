/* Day 13: turning sound into numbers. Sample rate, bit depth and what a session weighs. */
(function () {
  'use strict';
  var HF = window.HF;
  var MB = function (b) { return b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : (b / 1e6).toFixed(b < 1e7 ? 1 : 0) + ' MB'; };
  HF.play['digital'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'rate', label: 'Sample rate', opts: [['22050', '22.05 kHz (old web audio)'], ['44100', '44.1 kHz (CD)'], ['48000', '48 kHz (film and video)'], ['96000', '96 kHz (high resolution)']], v: '44100' },
        { k: 'bits', label: 'Bit depth', opts: [['8', '8-bit (old games)'], ['16', '16-bit (CD)'], ['24', '24-bit (studio standard)']], v: '24' },
        { k: 'tone', label: 'A test tone to record', min: 100, max: 30000, step: 100, v: 5000, fmt: function (v) { return (v / 1000).toFixed(1) + ' kHz'; } },
        { k: 'tracks', label: 'Tracks in the session', min: 1, max: 128, step: 1, v: 32, fmt: function (v) { return v + ' mono tracks'; } },
        { k: 'mins', label: 'Song length', min: 1, max: 10, step: 0.5, v: 3.5, fmt: function (v) { return (+v).toFixed(1) + ' minutes'; } }
      ],
      presets: [['Home demo', { rate: '44100', bits: '24', tone: 5000, tracks: 12, mins: 3.5 }], ['Big pop session', { rate: '48000', bits: '24', tone: 5000, tracks: 120, mins: 3.5 }], ['Aliasing', { rate: '22050', bits: '16', tone: 15000, tracks: 1, mins: 3 }], ['Bat call', { rate: '44100', bits: '16', tone: 28000, tracks: 1, mins: 1 }]],
      calc: function (s) {
        var fs = +s.rate, ny = fs / 2, bits = +s.bits, f = s.tone, alias = f <= ny ? f : Math.abs(f - Math.round(f / fs) * fs);
        var dr = 6.02 * bits, bytes = fs * bits / 8 * s.mins * 60, session = bytes * s.tracks, mp3 = 256000 / 8 * s.mins * 60, stereo = bytes * 2;
        var W = 640, H = 150, ms = 2 / Math.max(f, 500) * 1000, X = function (t) { return 10 + (W - 20) * t / ms; }, Y = function (v) { return H / 2 - v * 55; };
        var d = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sv" role="img"><title>The test tone as a smooth wave, the samples taken from it, and the wave those samples describe</title><rect width="' + W + '" height="' + H + '" rx="10" class="sv-bg"/>';
        var p = '', q = '', n = 240;
        for (var i = 0; i <= n; i++) { var t = ms * i / n; p += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.sin(2 * Math.PI * f * t / 1000)).toFixed(1); q += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.sin(2 * Math.PI * alias * t / 1000)).toFixed(1); }
        d += '<path d="' + p + '" class="sv-thin"/>';
        if (alias !== f) d += '<path d="' + q + '" class="sv-accs"/>';
        var step = 1000 / fs, lev = Math.pow(2, Math.min(bits, 5) - 1);
        for (var t2 = 0; t2 <= ms && t2 / step < 400; t2 += step) { var v = Math.round(Math.sin(2 * Math.PI * f * t2 / 1000) * lev) / lev; d += '<circle cx="' + X(t2).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="3.2" class="sv-stage"/>'; }
        d += '<text x="16" y="20" class="sv-s">gray: the real tone · dots: the samples' + (alias !== f ? ' · orange: what plays back' : '') + '</text></svg>';
        return {
          draw: d,
          stats: [['Highest frequency it can hold', (ny / 1000).toFixed(2) + ' kHz', 'half the sample rate (Nyquist)'], ['Dynamic range', Math.round(dr) + ' dB', 'about 6 dB for every bit'], ['One mono track', MB(bytes), 'a stereo master: ' + MB(stereo)], ['The whole session', MB(session), 'the same song as a 256 kbps stream: ' + MB(mp3)]],
          verdict: alias !== f ? ['bad', 'Aliasing', 'The tone is above half the sample rate, so the samples describe a different, lower tone of ' + (alias / 1000).toFixed(1) + ' kHz. Converters filter out such tones before sampling to prevent this.'] : f > 20000 ? ['warn', 'Recorded but inaudible', 'Human hearing stops around 20 kHz, lower with age.'] : ['good', 'Captured', 'The samples are enough to rebuild this tone exactly.']
        };
      },
      note: 'The drawing uses a few levels per sample so the steps are visible; real 16- and 24-bit audio has 65,536 and about 16.8 million levels. Real converters filter, oversample and add dither, which this leaves out.'
    });
  };
})();
