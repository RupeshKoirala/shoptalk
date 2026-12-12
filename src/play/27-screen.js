/* Day 18: can you see the pixels? Resolution, screen size and viewing distance. */
(function () {
  'use strict';
  var HF = window.HF;
  var RES = { hd: [1280, 720, '720p (HD)'], fhd: [1920, 1080, '1080p (Full HD)'], uhd: [3840, 2160, '4K (Ultra HD)'], u8k: [7680, 4320, '8K'] };
  var TECH = { lcd: ['Edge-lit LCD', '~1,000:1 to 5,000:1', 'grayish blacks in a dark room'], mini: ['Mini-LED LCD', '~20,000:1 and up', 'deep blacks, slight glow around bright objects'], oled: ['OLED', 'effectively infinite', 'each pixel turns fully off'] };
  HF.play['screen'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'size', label: 'Screen size (diagonal)', min: 13, max: 100, step: 1, v: 55, fmt: function (v) { return v + ' inches'; } },
        { k: 'dist', label: 'Viewing distance', min: 1, max: 16, step: 0.5, v: 8, fmt: function (v) { return (+v).toFixed(1) + ' feet'; } },
        { k: 'res', label: 'Resolution', opts: Object.keys(RES).map(function (k) { return [k, RES[k][2]]; }), v: 'uhd' },
        { k: 'tech', label: 'Panel type', opts: Object.keys(TECH).map(function (k) { return [k, TECH[k][0]]; }), v: 'oled' }
      ],
      presets: [['Living room 55"', { size: 55, dist: 8, res: 'uhd', tech: 'oled' }], ['Same, but 1080p', { size: 55, dist: 8, res: 'fhd', tech: 'mini' }], ['Laptop on a desk', { size: 14, dist: 1.8, res: 'fhd', tech: 'lcd' }], ['Huge 8K showroom TV', { size: 85, dist: 9, res: 'u8k', tech: 'mini' }]],
      calc: function (s) {
        var R = RES[s.res], wIn = s.size * 16 / Math.sqrt(337), dIn = s.dist * 12;
        var ang = 2 * Math.atan(wIn / 2 / dIn) * 180 / Math.PI, ppd = R[0] / ang, ppi = R[0] / wIn;
        var best = ['hd', 'fhd', 'uhd', 'u8k'].find(function (k) { return RES[k][0] / ang >= 60; }) || 'u8k';
        var W = 640, H = 170, cx = 70, sw = Math.min(480, wIn * 4.2), sx = W - 60, d = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="sv" role="img"><title>A viewer and the screen seen from above, with the angle the screen fills</title><rect width="' + W + '" height="' + H + '" rx="10" class="sv-bg"/>';
        var half = Math.min(75, (H - 30) / 2 * Math.min(1, ang / 60)), vy = H / 2;
        d += '<line x1="' + sx + '" x2="' + sx + '" y1="' + (vy - half) + '" y2="' + (vy + half) + '" stroke="var(--ink)" stroke-width="6"/>';
        d += '<path d="M' + cx + ' ' + vy + 'L' + sx + ' ' + (vy - half) + 'M' + cx + ' ' + vy + 'L' + sx + ' ' + (vy + half) + '" class="sv-dash"/><circle cx="' + cx + '" cy="' + vy + '" r="14" class="sv-stage"/>';
        d += '<text x="' + (cx - 20) + '" y="26" class="sv-t">' + ang.toFixed(0) + '° of your view</text><text x="' + (cx - 20) + '" y="' + (H - 12) + '" class="sv-s">' + s.dist + ' ft away</text><text x="' + (sx - 8) + '" y="' + (vy + half + 18) + '" text-anchor="end" class="sv-s">' + s.size + '" screen</text></svg>';
        var T = TECH[s.tech];
        return {
          draw: d,
          stats: [['Pixels per degree of your view', Math.round(ppd), '20/20 vision resolves about 60'], ['Pixel density', Math.round(ppi) + ' per inch'], ['Lowest resolution that looks fully sharp here', RES[best][2]], ['Contrast', T[1], T[2]]],
          verdict: ppd < 45 ? ['bad', 'Visible pixels', 'At this size and distance your eyes can pick out the pixel grid. Sit back, or use more pixels.'] : ppd < 60 ? ['warn', 'Close to the limit', 'Most people will not see pixels, but sharp-eyed viewers may on fine text.'] : ppd > 120 ? ['warn', 'More pixels than you can see', 'Your eyes cannot resolve this much detail from here. The extra resolution is wasted unless you sit closer.'] : ['good', 'Pixels disappear', 'The pixel grid is finer than 20/20 vision can resolve from this seat.']
        };
      },
      note: 'Uses the common rule that 20/20 vision resolves about one arcminute, 60 pixels per degree. Real perception depends on content, contrast, motion and eyesight, and good HDR and contrast often matter more than resolution.'
    });
  };
})();
