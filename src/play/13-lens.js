/* Day 4: a lens on a camera. Field of view, shot size and depth of field from real optics. */
(function () {
  'use strict';
  var HF = window.HF;
  var SENSORS = { s35: [24.9, 14.0, 'Super 35 (most cinema cameras)'], ff: [36, 24, 'Full frame'], lf: [36.7, 25.5, 'Large format (Alexa LF)'], phone: [9.8, 7.3, 'Phone main camera'] };
  var SIZES = [[0.3, 'extreme close-up', 'eyes or a mouth'], [0.6, 'close-up', 'the face fills the frame'], [1.0, 'medium close-up', 'head and shoulders'], [1.5, 'medium shot', 'from the waist up'], [2.3, 'medium full (cowboy)', 'from mid-thigh up'], [3.6, 'full shot', 'the whole body, head to toe'], [1e9, 'wide shot', 'the person small in a place']];
  var m = function (v) { return v >= 100 ? 'infinity' : v >= 10 ? v.toFixed(0) + ' m' : v >= 1 ? v.toFixed(1) + ' m' : Math.round(v * 100) + ' cm'; };
  HF.play['lens'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'sensor', label: 'Camera sensor', opts: Object.keys(SENSORS).map(function (k) { return [k, SENSORS[k][2]]; }), v: 's35' },
        { k: 'f', label: 'Focal length', min: 8, max: 300, step: 1, v: 35, fmt: function (v) { return v + ' mm'; } },
        { k: 'N', label: 'Aperture (f-stop)', min: 1.4, max: 22, step: 0.1, v: 2.8, fmt: function (v) { return 'f/' + (+v).toFixed(1); } },
        { k: 'd', label: 'Focus distance to the actor', min: 0.5, max: 30, step: 0.1, v: 3, fmt: function (v) { return (+v).toFixed(1) + ' m'; } }
      ],
      presets: [['Portrait close-up', { sensor: 's35', f: 85, N: 1.8, d: 1.6 }], ['Wide establishing shot', { sensor: 's35', f: 18, N: 8, d: 12 }], ['Phone at arm\'s length', { sensor: 'phone', f: 7, N: 1.8, d: 0.6 }], ['Long lens, far away', { sensor: 'ff', f: 300, N: 4, d: 25 }]],
      calc: function (s) {
        var S = SENSORS[s.sensor], w = S[0], hgt = S[1], f = s.f, N = +s.N, d = s.d * 1000;
        var hfov = 2 * Math.atan(w / (2 * f)) * 180 / Math.PI, c = Math.sqrt(w * w + hgt * hgt) / 1500;
        var H = f * f / (N * c) + f, near = d * (H - f) / (H + d - 2 * f), far = d < H ? d * (H - f) / (H - d) : Infinity;
        var frameH = d * hgt / f / 1000, sz = SIZES.find(function (x) { return frameH < x[0]; }), ffEq = f * 43.3 / Math.sqrt(w * w + hgt * hgt);
        var dof = isFinite(far) ? (far - near) / 1000 : Infinity;
        var W = 640, Hh = 190, x0 = 40, sc = (W - x0 - 20) / 32, X = function (mm) { return x0 + Math.min(mm / 1000, 32) * sc; }, cy = 95;
        var half = Math.min(Math.tan(hfov * Math.PI / 360) * (W - x0), 2000);
        var dd = '<svg viewBox="0 0 ' + W + ' ' + Hh + '" class="sv" role="img"><title>Top view: the camera on the left, its field of view as a wedge, and the band that is in focus</title><rect width="' + W + '" height="' + Hh + '" rx="10" class="sv-bg"/>';
        dd += '<rect x="' + X(near) + '" y="10" width="' + Math.max(2, (isFinite(far) ? X(far) : W - 10) - X(near)) + '" height="' + (Hh - 40) + '" class="sv-soft"/>';
        dd += '<path d="M' + x0 + ' ' + cy + 'L' + W + ' ' + (cy - half) + 'L' + W + ' ' + (cy + half) + 'z" class="sv-dash" fill="none"/>';
        dd += '<rect x="' + (x0 - 26) + '" y="' + (cy - 12) + '" width="26" height="24" rx="4" class="sv-stage"/>';
        dd += '<circle cx="' + X(d) + '" cy="' + cy + '" r="9" class="sv-acc"/><line x1="' + X(d) + '" x2="' + X(d) + '" y1="10" y2="' + (Hh - 30) + '" class="sv-accs"/>';
        for (var k = 0; k <= 30; k += 5) dd += '<text x="' + X(k * 1000) + '" y="' + (Hh - 10) + '" text-anchor="middle" class="sv-s">' + k + ' m</text>';
        dd += '<text x="' + (X(near) + 4) + '" y="24" class="sv-s">in focus</text></svg>';
        return {
          draw: dd,
          stats: [['Shot size', sz[1], sz[2]], ['Horizontal angle of view', hfov.toFixed(0) + '°', f < ffEq * 0.75 || f > ffEq * 1.3 ? 'looks like ' + ffEq.toFixed(0) + ' mm on full frame' : ''], ['Sharp from', m(near / 1000) + ' to ' + m(far / 1000)], ['Depth of field', isFinite(dof) && dof < 100 ? (dof < 1 ? Math.round(dof * 100) + ' cm' : dof.toFixed(1) + ' m') : 'to infinity']],
          verdict: dof < 0.15 ? ['warn', 'Razor thin', 'A focus puller has to track the actor to the centimeter. The background melts away.'] : dof < 2 ? ['good', 'Shallow', 'The subject stands out from a soft background: the classic cinema look.'] : ['good', 'Deep', 'Most of the scene is sharp. Good for wide shots and for showing a place.']
        };
      },
      note: 'Real thin-lens formulas, with a circle of confusion of the sensor diagonal divided by 1,500. Real lenses breathe, vignette and soften at the edges, and the cinema uses T-stops, which measure the light that reaches the sensor, not the opening.'
    });
  };
})();
