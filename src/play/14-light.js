/* Day 5: three-point lighting on a face. */
(function () {
  'use strict';
  var HF = window.HF;
  function tint(k, wb) { var t = Math.max(-1, Math.min(1, (wb - k) / 3000)); return t > 0 ? [255, Math.round(205 + 50 * (1 - t)), Math.round(150 + 105 * (1 - t))] : [Math.round(170 + 85 * (1 + t)), Math.round(205 + 50 * (1 + t)), 255]; }
  function mix(a, b, f) { return 'rgb(' + a.map(function (v, i) { return Math.round(v * (1 - f) + b[i] * f); }).join(',') + ')'; }
  HF.play['light'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'ang', label: 'Key light angle from the camera', min: 0, max: 90, step: 5, v: 45, fmt: function (v) { return v + '°'; } },
        { k: 'soft', label: 'Key light quality', opts: [['soft', 'Soft: big source, gradual shadow'], ['hard', 'Hard: small source, sharp shadow']], v: 'soft' },
        { k: 'ratio', label: 'Key to fill ratio', min: 1, max: 16, step: 1, v: 4, fmt: function (v) { return v + ':1'; } },
        { k: 'kelvin', label: 'Key light color', min: 2700, max: 6500, step: 100, v: 3200, fmt: function (v) { return v + ' K' + (v < 3600 ? ' (tungsten)' : v > 5000 ? ' (daylight)' : ''); } },
        { k: 'wb', label: 'Camera white balance', opts: [['3200', '3200 K, tungsten'], ['5600', '5600 K, daylight']], v: '3200' },
        { k: 'back', label: 'Back light (rim) on', check: true, v: true }
      ],
      presets: [['Interview', { ang: 35, soft: 'soft', ratio: 2, kelvin: 3200, wb: '3200', back: true }], ['Film noir', { ang: 75, soft: 'hard', ratio: 16, kelvin: 3200, wb: '3200', back: true }], ['Sitcom', { ang: 15, soft: 'soft', ratio: 1, kelvin: 5600, wb: '5600', back: true }], ['Candle at night', { ang: 60, soft: 'soft', ratio: 8, kelvin: 2700, wb: '5600', back: false }]],
      calc: function (s) {
        var skin = [201, 154, 122], c = tint(s.kelvin, +s.wb), lit = skin.map(function (v, i) { return Math.min(255, v * c[i] / 235); });
        var dark = lit.map(function (v) { return v / s.ratio * 0.95; }), a = s.ang * Math.PI / 180, hard = s.soft === 'hard';
        var x1 = 50 - 50 * Math.sin(a), x2 = 50 + 50 * Math.sin(a), mid = 50 + (s.ang / 90) * 18;
        var st = hard ? [[mid - 2, 0], [mid + 2, 1]] : [[Math.max(0, mid - 30), 0], [Math.min(100, mid + 32), 1]];
        var g = '<linearGradient id="lg" x1="0%" x2="100%" y1="0" y2="0"><stop offset="' + (s.ang ? st[0][0] : 0) + '%" stop-color="' + mix(lit, lit, 0) + '"/><stop offset="' + (s.ang ? st[1][0] : 100) + '%" stop-color="' + mix(lit, dark, s.ang ? 1 : 0.15) + '"/></linearGradient>';
        var d = '<svg viewBox="0 0 640 240" class="sv" role="img"><title>A face lit by the light you set up, with a plan of the lights from above</title><defs>' + g + '</defs><rect width="640" height="240" rx="10" fill="#15191e"/>';
        d += '<g transform="translate(110 20)"><ellipse cx="80" cy="110" rx="70" ry="92" fill="url(#lg)"' + (s.back ? ' stroke="#fff4dd" stroke-width="4"' : '') + '/><rect x="45" y="190" width="70" height="40" fill="url(#lg)"/>';
        d += '<ellipse cx="55" cy="95" rx="9" ry="5" fill="#2a1d16"/><ellipse cx="105" cy="95" rx="9" ry="5" fill="#2a1d16"/><path d="M80 100 q-6 26 4 30" stroke="#2a1d16" stroke-opacity=".5" fill="none" stroke-width="2"/><path d="M60 155 q20 10 40 0" stroke="#5a2f2a" fill="none" stroke-width="3"/></g>';
        var px = 480, py = 150, R = 80, kx = px - R * Math.sin(a), ky = py + R * Math.cos(a), fx = px + R * 0.7, fy = py + R * 0.7;
        d += '<circle cx="' + px + '" cy="' + py + '" r="14" fill="#c99a7a"/><rect x="' + (px - 12) + '" y="' + (py + 92) + '" width="24" height="12" fill="#9fb1b8"/><text x="' + px + '" y="' + (py + 86) + '" text-anchor="middle" class="sv-w">camera</text>';
        d += '<circle cx="' + kx + '" cy="' + ky + '" r="11" fill="#ffd27a"/><text x="' + kx + '" y="' + (ky - 15) + '" text-anchor="middle" class="sv-w">key</text>';
        d += '<circle cx="' + fx + '" cy="' + fy + '" r="' + (4 + 10 / Math.sqrt(s.ratio)) + '" fill="#cfe3ff"/><text x="' + (fx + 4) + '" y="' + (fy - 14) + '" text-anchor="middle" class="sv-w">fill</text>';
        if (s.back) d += '<circle cx="' + (px + 40) + '" cy="' + (py - 70) + '" r="9" fill="#fff4dd"/><text x="' + (px + 40) + '" y="' + (py - 84) + '" text-anchor="middle" class="sv-w">back</text>';
        d += '<text x="' + px + '" y="26" text-anchor="middle" class="sv-w">from above</text></svg>';
        var stops = Math.log(s.ratio) / Math.LN2, style = s.ratio <= 2 ? ['good', 'High key', 'Bright and even. Comedy, commercials, news, sitcoms.'] : s.ratio <= 4 ? ['good', 'Natural', 'The everyday look of drama: shape on the face without heavy shadow.'] : ['warn', 'Low key', 'Deep shadow on one side. Thrillers, noir and horror use it to hide and to worry.'];
        var cast = Math.abs(s.kelvin - +s.wb) < 400 ? 'neutral' : s.kelvin < +s.wb ? 'warm, orange' : 'cool, blue';
        return { draw: d, stats: [['Lighting ratio', s.ratio + ':1', stops.toFixed(1) + ' stops between the lit and shadow side'], ['Color on the skin', cast, 'light at ' + s.kelvin + ' K, camera set for ' + s.wb + ' K'], ['Shadow edge', hard ? 'sharp' : 'gradual']], verdict: style };
      },
      note: 'A drawing, not a renderer: real faces have a nose shadow, cheekbones and skin that reflects light. Real fill also comes from bounce boards and the room itself.'
    });
  };
})();
