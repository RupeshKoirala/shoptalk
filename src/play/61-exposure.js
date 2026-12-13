/* Day 52: aperture, shutter speed and ISO. The exposure triangle. */
(function () {
  'use strict';
  var HF = window.HF;
  var F = [1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22], T = ['1/4000', '1/2000', '1/1000', '1/500', '1/250', '1/125', '1/60', '1/30', '1/15', '1/8', '1/4', '1/2', '1'], I = [100, 200, 400, 800, 1600, 3200, 6400, 12800];
  function sec(t) { var p = t.split('/'); return p.length > 1 ? +p[0] / +p[1] : +t; }
  var SC = { sun: ['Bright sun', 15], shade: ['Open shade', 12], indoor: ['Indoors, lamps', 7], night: ['City street at night', 4] };
  HF.play['exposure'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'sc', label: 'Scene', opts: Object.keys(SC).map(function (k) { return [k, SC[k][0]]; }), v: 'shade' },
        { k: 'f', label: 'Aperture', min: 0, max: F.length - 1, step: 1, v: 2, fmt: function (v) { return 'f/' + F[v]; } },
        { k: 't', label: 'Shutter speed', min: 0, max: T.length - 1, step: 1, v: 5, fmt: function (v) { return T[v] + ' s'; } },
        { k: 'i', label: 'ISO', min: 0, max: I.length - 1, step: 1, v: 1, fmt: function (v) { return 'ISO ' + I[v]; } }
      ],
      presets: [['Portrait, blurred background', { sc: 'shade', f: 1, t: 7, i: 0 }], ['Freeze a runner', { sc: 'sun', f: 3, t: 1, i: 1 }], ['Landscape, all sharp', { sc: 'sun', f: 6, t: 5, i: 0 }], ['Night street, handheld', { sc: 'night', f: 0, t: 6, i: 6 }]],
      calc: function (s) {
        var ev100 = SC[s.sc][1], ev = Math.log2(F[s.f] * F[s.f] / sec(T[s.t])), evNeeded = ev100 + Math.log2(I[s.i] / 100), stops = evNeeded - ev;
        var bright = Math.max(0, Math.min(255, 128 + stops * 40)), blur = Math.max(0, (s.t - 6) * 1.6), dof = F[s.f], noise = s.i;
        var g = Math.round(bright), d = '<svg viewBox="0 0 640 200" class="sv" role="img"><title>A sample frame with this exposure</title><defs><filter id="expxb"><feGaussianBlur stdDeviation="' + blur + ' 0"/></filter><filter id="expdb"><feGaussianBlur stdDeviation="' + Math.max(0, (8 - dof) * 0.9) + '"/></filter></defs>';
        d += '<rect width="640" height="200" rx="10" fill="rgb(' + g + ',' + g + ',' + Math.min(255, g + 10) + ')"/>';
        d += '<g filter="url(#expdb)" opacity=".75"><rect x="40" y="40" width="70" height="120" fill="rgb(' + Math.round(g * 0.6) + ',' + Math.round(g * 0.7) + ',' + Math.round(g * 0.6) + ')"/><rect x="500" y="30" width="90" height="140" fill="rgb(' + Math.round(g * 0.55) + ',' + Math.round(g * 0.6) + ',' + Math.round(g * 0.75) + ')"/></g>';
        d += '<g filter="url(#expxb)"><circle cx="320" cy="70" r="22" fill="rgb(' + Math.round(g * 0.4) + ',' + Math.round(g * 0.3) + ',' + Math.round(g * 0.3) + ')"/><rect x="298" y="92" width="44" height="80" rx="10" fill="rgb(' + Math.round(g * 0.45) + ',' + Math.round(g * 0.3) + ',' + Math.round(g * 0.25) + ')"/></g>';
        for (var n = 0; n < noise * 40; n++) d += '<rect x="' + (n * 137 % 640) + '" y="' + (n * 53 % 200) + '" width="2" height="2" fill="#' + (n % 2 ? 'fff' : '000') + '" opacity=".35"/>';
        d += '</svg>';
        return {
          draw: d,
          stats: [['Exposure', Math.abs(stops) < 0.5 ? 'correct' : (stops > 0 ? '+' : '') + stops.toFixed(1) + ' stops', stops > 0 ? 'too bright' : stops < 0 ? 'too dark' : ''], ['Depth of field', F[s.f] <= 2.8 ? 'shallow: background blurred' : F[s.f] >= 11 ? 'deep: most things sharp' : 'moderate'], ['Motion', s.t <= 3 ? 'frozen' : s.t >= 8 ? 'blurred, needs a tripod' : 'mostly sharp'], ['Grain (noise)', I[s.i] >= 3200 ? 'visible' : 'low']],
          verdict: Math.abs(stops) < 0.5 ? ['good', 'Well exposed', 'Each setting trades something: a wider aperture blurs the background, a slower shutter blurs motion, a higher ISO adds noise. One stop doubles or halves the light.'] : ['warn', stops > 0 ? 'Overexposed' : 'Underexposed', 'Change any of the three by ' + Math.round(Math.abs(stops)) + ' stop' + (Math.round(Math.abs(stops)) === 1 ? '' : 's') + ' to fix it, and choose which trade-off you want.']
        };
      },
      note: 'Uses standard exposure values for each scene. Real light varies, cameras meter differently, and phones combine many quick frames in software to beat these limits.'
    });
  };
})();
