/* Day 40: load a 120-volt circuit and see when the breaker trips. */
(function () {
  'use strict';
  var HF = window.HF;
  var A = [['hd', 'Hair dryer', 1500], ['sh', 'Space heater', 1500], ['mw', 'Microwave', 1100], ['cm', 'Coffee maker', 1000], ['ts', 'Toaster', 900], ['vc', 'Vacuum', 1000], ['tv', 'TV', 120], ['lp', 'Laptop charger', 65], ['lt', 'Six LED bulbs', 60]];
  HF.play['circuit'] = function (root) {
    var inputs = [{ k: 'br', label: 'Breaker', opts: [['15', '15 amps (14-gauge wire)'], ['20', '20 amps (12-gauge wire)']], v: '15' }];
    A.forEach(function (a, i) { inputs.push({ k: a[0], label: a[1] + ' (' + a[2].toLocaleString() + ' W)', check: true, v: i === 6 || i === 8 }); });
    HF.bench(root, {
      inputs: inputs,
      presets: [['Morning bathroom', { br: '15', hd: true, sh: true, mw: false, cm: false, ts: false, vc: false, tv: false, lp: false, lt: true }], ['Kitchen breakfast', { br: '20', hd: false, sh: false, mw: true, cm: true, ts: false, vc: false, tv: false, lp: false, lt: true }], ['Living room', { br: '15', hd: false, sh: false, mw: false, cm: false, ts: false, vc: false, tv: true, lp: true, lt: true }]],
      calc: function (s) {
        var on = A.filter(function (a) { return s[a[0]]; }), w = on.reduce(function (t, a) { return t + a[2]; }, 0), amps = w / 120, br = +s.br;
        return {
          stats: [['Total load', w.toLocaleString() + ' W'], ['Current', amps.toFixed(1) + ' A', 'watts ÷ 120 volts'], ['Breaker', br + ' A', 'continuous loads should stay under ' + (br * 0.8) + ' A']],
          bars: { title: 'Amps drawn', rows: on.map(function (a) { return [a[1], a[2] / 120, 'c3', (a[2] / 120).toFixed(1) + ' A']; }).concat([['Total', amps, amps > br ? 'c6' : amps > br * 0.8 ? 'c5' : 'c1', amps.toFixed(1) + ' A of ' + br]]), max: Math.max(br, amps) },
          verdict: amps > br ? ['bad', 'Trips', 'The breaker opens to protect the wire from overheating. Move one appliance to another circuit.'] : amps > br * 0.8 ? ['warn', 'Near the limit', 'It may hold, but a heater or dryer running for hours should keep the circuit under 80% of its rating.'] : ['good', 'Fine', 'Plenty of headroom on this circuit.']
        };
      },
      note: 'Uses nameplate watts at 120 volts. Real appliances vary, motors draw a surge when they start, and breakers trip on heat over time, not at the exact amp figure.'
    });
  };
})();
