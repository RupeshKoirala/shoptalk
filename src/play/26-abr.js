/* Day 17: adaptive bitrate. A player picks a rung of the ladder every few seconds from what the network delivers. */
(function () {
  'use strict';
  var HF = window.HF;
  var LADDER = [['240p', 0.3], ['360p', 0.7], ['480p', 1.2], ['720p', 2.5], ['1080p', 5], ['4K', 15]];
  var CODEC = { avc: [1, 'H.264 (AVC), the old standard'], hevc: [0.75, 'H.265 (HEVC)'], av1: [0.67, 'AV1']};
  HF.play['abr'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'bw', label: 'Average connection speed', min: 0.5, max: 60, step: 0.5, v: 12, fmt: function (v) { return (+v).toFixed(1) + ' Mbps'; } },
        { k: 'net', label: 'How steady the connection is', opts: [['fiber', 'Steady: home fiber'], ['wifi', 'Wobbly: busy Wi-Fi'], ['train', 'Rough: phone on a train']], v: 'wifi' },
        { k: 'codec', label: 'Codec', opts: Object.keys(CODEC).map(function (k) { return [k, CODEC[k][1]]; }), v: 'avc' },
        { k: 'screen', label: 'Screen', opts: [['phone', 'Phone (caps at 1080p)'], ['tv', '4K television']], v: 'tv' },
        { k: 'buf', label: 'Buffer the player tries to keep', min: 4, max: 60, step: 2, v: 20, fmt: function (v) { return v + ' seconds'; } }
      ],
      presets: [['Home fiber, 4K TV', { bw: 40, net: 'fiber', codec: 'av1', screen: 'tv', buf: 30 }], ['Evening Wi-Fi', { bw: 9, net: 'wifi', codec: 'avc', screen: 'tv', buf: 20 }], ['Same Wi-Fi, AV1', { bw: 9, net: 'wifi', codec: 'av1', screen: 'tv', buf: 20 }], ['Train ride', { bw: 3, net: 'train', codec: 'hevc', screen: 'phone', buf: 8 }]],
      calc: function (s) {
        var r = HF.rng(11), f = CODEC[s.codec][0], amp = { fiber: 0.08, wifi: 0.35, train: 0.75 }[s.net], N = 120, seg = 2;
        var top = s.screen === 'phone' ? 4 : 5, bw = [], x = 1;
        for (var i = 0; i < N; i++) { x = Math.max(0.05, x + (r() - 0.5) * amp * 0.9 + (1 - x) * 0.15); if (s.net === 'train' && i % 40 > 30) x *= 0.25; bw.push(s.bw * x); }
        var buf = 4, est = bw[0], pick = [], stalls = 0, stallSec = 0, sw = 0, prev = -1, mb = 0;
        for (var t = 0; t < N; t++) {
          est = 0.7 * est + 0.3 * bw[t];
          var safety = buf < s.buf * 0.3 ? 0.5 : 0.8, k = 0;
          for (var j = 0; j <= top; j++) if (LADDER[j][1] * f <= est * safety) k = j;
          if (prev >= 0 && k !== prev) sw++; prev = k; pick.push(k);
          var rate = LADDER[k][1] * f, dl = rate * seg / bw[t];
          buf -= dl; if (buf < 0) { stalls++; stallSec -= buf; buf = 0; }
          buf = Math.min(s.buf, buf + seg); mb += rate * seg / 8;
        }
        var avg = pick.reduce(function (a, b) { return a + b; }, 0) / N, W = 640, H = 170, mx = Math.max(16, s.bw * 1.6), X = function (i) { return 30 + (W - 40) * i / N; }, Y = function (v) { return H - 24 - (H - 40) * Math.min(v, mx) / mx; };
        var d = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sv" role="img"><title>Four minutes of playback: the network speed and the quality the player chose</title><rect width="' + W + '" height="' + H + '" rx="10" class="sv-bg"/>';
        var p = ''; bw.forEach(function (v, i) { p += (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }); d += '<path d="' + p + '" class="sv-thin"/>';
        var q = ''; pick.forEach(function (k, i) { var y = Y(LADDER[k][1] * f).toFixed(1); q += (i ? 'L' + X(i).toFixed(1) + ' ' + y : 'M' + X(0) + ' ' + y) + 'L' + X(i + 1).toFixed(1) + ' ' + y; }); d += '<path d="' + q + '" class="sv-accs"/>';
        var lastY = 1e9; LADDER.slice(0, top + 1).forEach(function (l) { var y = Y(l[1] * f); if (y > 12 && lastY - y >= 13) { lastY = y; d += '<text x="' + (W - 12) + '" y="' + (y - 3).toFixed(1) + '" text-anchor="end" class="sv-s">' + l[0] + '</text>'; } });
        d += '<text x="34" y="18" class="sv-s">gray: network speed · orange: the stream it chose</text><text x="34" y="' + (H - 6) + '" class="sv-s">0 min</text><text x="' + (W - 12) + '" y="' + (H - 6) + '" text-anchor="end" class="sv-s">4 min</text></svg>';
        return {
          draw: d,
          stats: [['Most common quality', LADDER[Math.round(avg)][0]], ['Quality switches', sw + ' in 4 minutes', 'most viewers never notice them'], ['Stalls (spinning wheel)', stalls ? stalls + ', ' + stallSec.toFixed(0) + ' s total' : 'none'], ['Data used per hour', (mb * 15 / 1000).toFixed(1) + ' GB']],
          verdict: stalls > 2 ? ['bad', 'Buffering', 'The network fell below even the lowest rungs. A bigger buffer or a more efficient codec helps a little; a better connection helps most.'] : avg >= top - 0.3 ? ['good', 'Top quality', 'The connection comfortably carries the best rung for this screen.'] : ['warn', 'Adapting', 'The player trades sharpness for smooth playback, which is what viewers prefer.']
        };
      },
      note: 'A simplified player with a made-up ladder and a seeded network. Real services encode each title with its own ladder, measure every download, and use smarter rules. A codec here simply scales the ladder: AV1 is about one-third more efficient than H.264.'
    });
  };
})();
