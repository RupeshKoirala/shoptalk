/* Day 14: a compressor and limiter on a short piece of music, then what streaming normalization does to it. */
(function () {
  'use strict';
  var HF = window.HF;
  var SIG = []; (function () { var r = HF.rng(7); for (var i = 0; i < 96; i++) { var beat = i % 8 === 0 ? 0 : i % 8 === 4 ? -3 : -16, verse = i < 48 ? -6 : 0; SIG.push(Math.max(-38, Math.min(-0.5, -14 + verse + (beat > -10 ? beat + 8 : beat) * 0.6 + (r() - 0.5) * 6))); } })();
  var pw = function (a) { return 10 * Math.log10(a.reduce(function (s, x) { return s + Math.pow(10, x / 10); }, 0) / a.length); };
  HF.play['comp'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'thr', label: 'Threshold', min: -40, max: 0, step: 1, v: -12, fmt: function (v) { return v + ' dB'; } },
        { k: 'ratio', label: 'Ratio', min: 1, max: 20, step: 0.5, v: 4, fmt: function (v) { return (+v).toFixed(1) + ':1'; } },
        { k: 'gain', label: 'Makeup gain', min: 0, max: 24, step: 0.5, v: 6, fmt: function (v) { return '+' + (+v).toFixed(1) + ' dB'; } },
        { k: 'lim', label: 'Brickwall limiter at -1 dB', check: true, v: true }
      ],
      presets: [['Untouched', { thr: 0, ratio: 1, gain: 0, lim: false }], ['Gentle glue', { thr: -16, ratio: 2, gain: 4, lim: true }], ['Radio ready', { thr: -20, ratio: 6, gain: 12, lim: true }], ['Loudness war', { thr: -30, ratio: 20, gain: 22, lim: true }]],
      calc: function (s) {
        var out = SIG.map(function (x) { var y = x > s.thr ? s.thr + (x - s.thr) / s.ratio : x; y += s.gain; if (s.lim) y = Math.min(y, -1); return y; });
        var clip = !s.lim && out.some(function (y) { return y > 0; }); out = out.map(function (y) { return Math.min(y, 0); });
        var L = pw(out) + 2, peak = Math.max.apply(null, out), crest = peak - pw(out), adj = -14 - L, inL = pw(SIG) + 2, inCrest = Math.max.apply(null, SIG) - pw(SIG);
        var W = 640, H = 170, bw = (W - 20) / SIG.length, Y = function (db) { return Math.max(0, (db + 40) / 40) * 70; };
        var d = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sv" role="img"><title>The waveform before and after compression, drawn as bars around a center line</title><rect width="' + W + '" height="' + H + '" rx="10" class="sv-bg"/>';
        SIG.forEach(function (x, i) { var h = Y(x), h2 = Y(out[i]), cx = 10 + i * bw; d += '<rect x="' + cx.toFixed(1) + '" y="' + (85 - h2).toFixed(1) + '" width="' + (bw - 1).toFixed(1) + '" height="' + (2 * h2).toFixed(1) + '" class="sv-stage" opacity=".55"/><rect x="' + cx.toFixed(1) + '" y="' + (85 - h).toFixed(1) + '" width="' + (bw - 1).toFixed(1) + '" height="' + (2 * h).toFixed(1) + '" fill="none" stroke="var(--muted)" stroke-width=".8"/>'; });
        d += '<line x1="10" x2="' + (W - 10) + '" y1="' + (85 - Y(s.thr)) + '" y2="' + (85 - Y(s.thr)) + '" class="sv-dash"/><text x="14" y="' + (80 - Y(s.thr)) + '" class="sv-s">threshold</text><text x="14" y="' + (H - 6) + '" class="sv-s">outline: before · filled: after</text></svg>';
        return {
          draw: d,
          stats: [['Loudness', L.toFixed(1) + ' LUFS', 'it was ' + inL.toFixed(1) + ' before'], ['Peak', peak.toFixed(1) + ' dB', clip ? 'clipped at 0' : 'below the ceiling'], ['Peak to average', crest.toFixed(1) + ' dB', 'it was ' + inCrest.toFixed(1) + ': the punch'], ['Spotify plays it at', (adj >= 0 ? '+' : '') + adj.toFixed(1) + ' dB', 'to reach its -14 LUFS target']],
          verdict: clip ? ['bad', 'Clipping', 'Without a limiter the loud hits go past 0 dB and distort. Turn on the limiter or lower the gain.'] : crest < 5 ? (adj < 0 ? ['bad', 'Crushed', 'Very loud and flat. On a streaming service it gets turned down to the same level as everything else, and it now sounds smaller than a dynamic master.'] : ['warn', 'Flattened, not louder', 'The dynamics are squashed but the level is still low. Add makeup gain, or compress less.']) : crest < 9 ? ['warn', 'Loud and controlled', 'Typical of modern pop. Some punch is gone, but it stays even on a phone speaker.'] : ['good', 'Dynamic', 'Plenty of difference between soft and loud. After normalization this keeps its punch.']
        };
      },
      note: 'A teaching model with no attack or release times, one band and a rough loudness measure. Real compressors react over milliseconds, and real loudness (LUFS) weights frequencies the way ears do.'
    });
  };
})();
