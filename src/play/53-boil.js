/* Day 44: boil water on gas, a coil, induction or a kettle. */
(function () {
  'use strict';
  var HF = window.HF;
  // [label, power kW (heat released), efficiency into the water, fuel]
  var C = { gas: ['Gas burner (12,000 BTU/h)', 3.5, 0.4, 'gas'], coil: ['Electric coil', 2.0, 0.74, 'el'], ind: ['Induction', 3.0, 0.85, 'el'], ket: ['Electric kettle (120 V)', 1.5, 0.9, 'el'] };
  HF.play['boil'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'c', label: 'Cooktop', opts: Object.keys(C).map(function (k) { return [k, C[k][0]]; }), v: 'gas' },
        { k: 'l', label: 'Water', min: 0.5, max: 4, step: 0.5, v: 2, fmt: function (v) { return (+v).toFixed(1) + ' liters'; } },
        { k: 'kwh', label: 'Electricity price', min: 8, max: 40, step: 1, v: 18, fmt: function (v) { return v + '¢ per kWh'; } },
        { k: 'th', label: 'Gas price', min: 0.8, max: 3, step: 0.1, v: 1.6, fmt: function (v) { return '$' + (+v).toFixed(2) + ' per therm'; } }
      ],
      presets: [['Pasta pot on gas', { c: 'gas', l: 4, kwh: 18, th: 1.6 }], ['Pasta pot on induction', { c: 'ind', l: 4, kwh: 18, th: 1.6 }], ['Tea in a kettle', { c: 'ket', l: 1, kwh: 18, th: 1.6 }]],
      calc: function (s) {
        var need = s.l * 4.186 * 85 / 3600, rows = [];
        Object.keys(C).forEach(function (k) { var c = C[k]; rows.push([c[0].split(' (')[0], need / (c[1] * c[2]) * 60, k === s.c ? 'c1' : 'c4']); });
        var c = C[s.c], used = need / c[2], min = need / (c[1] * c[2]) * 60, cost = c[3] === 'gas' ? used / 29.3 * s.th * 100 : used * s.kwh;
        return {
          stats: [['Heat the water needs', (need * 1000).toFixed(0) + ' Wh', 'from 15 °C to 100 °C'], ['Time to boil', min.toFixed(1) + ' min'], ['Energy used', (used * 1000).toFixed(0) + ' Wh', Math.round(c[2] * 100) + '% reaches the water'], ['Cost', cost.toFixed(1) + '¢']],
          bars: { title: 'Minutes to boil this much water', rows: rows.map(function (r) { return [r[0], r[1], r[2], r[1].toFixed(1) + ' min']; }) },
          verdict: s.c === 'gas' ? ['warn', 'Most heat goes around the pot', 'A flame heats the air around the pan as much as the pan. Cooks love its visible, instant control; gas also releases combustion gases into the kitchen, so use the hood.'] : s.c === 'ind' ? ['good', 'Heat made in the pan', 'Induction makes the magnetic pan itself the heater, so little is lost and the glass stays cooler.'] : ['good', 'Electric', 'The coil or element must heat up first and then pass heat to the pan.']
        };
      },
      note: 'Efficiencies are rough lab figures (about 40% for gas, 74% coil, 85% induction, 90% kettle). Pot size, lids, flame size and the starting temperature all change real results. Prices are made-up round numbers to adjust.'
    });
  };
})();
