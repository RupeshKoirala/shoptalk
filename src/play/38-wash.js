/* Day 29: Sinner's circle. Time, temperature, chemistry and agitation share the work of cleaning. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['wash'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'temp', label: 'Water temperature', min: 15, max: 90, step: 5, v: 40, fmt: function (v) { return v + ' °C (' + Math.round(v * 9 / 5 + 32) + ' °F)'; } },
        { k: 'time', label: 'Wash time', min: 15, max: 180, step: 5, v: 60, fmt: function (v) { return v + ' minutes'; } },
        { k: 'dose', label: 'Detergent dose', min: 0, max: 200, step: 10, v: 100, fmt: function (v) { return v + '% of the label'; } },
        { k: 'agit', label: 'Agitation (cycle)', opts: [['delicate', 'Delicate'], ['normal', 'Normal'], ['heavy', 'Heavy duty']], v: 'normal' },
        { k: 'fab', label: 'What is in the drum', opts: [['cotton', 'Cotton towels and sheets'], ['dark', 'Dark cotton T-shirts'], ['wool', 'Wool sweaters'], ['synth', 'Polyester sportswear']], v: 'cotton' }
      ],
      presets: [['Hot cotton wash', { temp: 60, time: 90, dose: 100, agit: 'heavy', fab: 'cotton' }], ['Eco 30 °C', { temp: 30, time: 150, dose: 100, agit: 'normal', fab: 'cotton' }], ['Wool by mistake', { temp: 60, time: 60, dose: 100, agit: 'heavy', fab: 'wool' }], ['Darks, cold and gentle', { temp: 20, time: 60, dose: 100, agit: 'delicate', fab: 'dark' }]],
      calc: function (s) {
        var T = (s.temp - 10) / 50, Ti = s.time / 60, C = Math.min(s.dose, 130) / 100, M = { delicate: 0.6, normal: 1, heavy: 1.3 }[s.agit];
        var parts = [T, Ti * 0.8, C, M * 0.9], tot = parts.reduce(function (a, b) { return a + b; }, 0), clean = Math.min(100, tot / 3.6 * 80);
        var fade = s.fab === 'dark' ? Math.min(100, s.temp * 0.9 + M * 15) : 10, shrink = s.fab === 'wool' ? Math.min(100, (s.temp - 20) * 1.3 + (M - 0.6) * 60) : s.fab === 'cotton' ? Math.max(0, s.temp - 50) * 0.8 : 0;
        var kwh = 0.15 + Math.max(0, s.temp - 15) * 0.03 * 1 + s.time * 0.002, labels = ['Temperature', 'Time', 'Chemistry', 'Agitation'], cols = ['#d1603d', '#4f86c6', '#3c9d6d', '#c9a227'];
        var d = '<svg viewBox="0 0 640 210" class="sv" role="img"><title>Sinner\'s circle: how much of the cleaning each factor does</title>', a0 = -Math.PI / 2, cx = 110, cy = 105, R = 92;
        parts.forEach(function (p, i) { var a1 = a0 + p / tot * Math.PI * 2, large = a1 - a0 > Math.PI ? 1 : 0; d += '<path d="M' + cx + ' ' + cy + 'L' + (cx + R * Math.cos(a0)).toFixed(1) + ' ' + (cy + R * Math.sin(a0)).toFixed(1) + 'A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + (cx + R * Math.cos(a1)).toFixed(1) + ' ' + (cy + R * Math.sin(a1)).toFixed(1) + 'z" fill="' + cols[i] + '"/>'; d += '<rect x="240" y="' + (30 + i * 36) + '" width="18" height="18" rx="3" fill="' + cols[i] + '"/><text x="268" y="' + (44 + i * 36) + '" class="sv-t">' + labels[i] + ': ' + Math.round(p / tot * 100) + '%</text>'; a0 = a1; });
        d += '</svg>';
        return {
          draw: d,
          stats: [['Cleaning power', Math.round(clean) + ' of 100'], ['Color fading risk', Math.round(fade) + ' of 100'], ['Shrinking risk', Math.round(Math.max(0, shrink)) + ' of 100', s.fab === 'wool' ? 'heat plus agitation felts wool' : ''], ['Energy', kwh.toFixed(2) + ' kWh', 'most of it heats water']],
          verdict: s.fab === 'wool' && shrink > 40 ? ['bad', 'Felted', 'Wool scales lock together under heat and rubbing. The sweater shrinks and thickens for good.'] : clean < 55 ? ['warn', 'Not very clean', 'Something has to do the work: if you lower the temperature, give it more time, chemistry or movement.'] : ['good', 'Clean', 'The four factors trade off: cold eco programs run longer to clean as well as short hot ones.']
        };
      },
      note: 'A teaching version of Sinner\'s circle, a model from the 1950s cleaning industry. Real results depend on soil, water hardness, enzymes and machine design. Overdosing detergent adds little and leaves residue.'
    });
  };
})();
