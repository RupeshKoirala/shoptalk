/* Day 35: which metal for a pan? Conductivity, heat capacity and weight. */
(function () {
  'use strict';
  var HF = window.HF;
  // conductivity W/mK, density g/cm3, specific heat J/gK, reactive, label
  var P = { iron: [55, 7.2, 0.46, 'yes, bare iron reacts with acids', 'Cast iron'], carbon: [50, 7.85, 0.49, 'yes until well seasoned', 'Carbon steel'], ss: [16, 8.0, 0.5, 'no', 'Stainless steel (single layer)'], clad: [120, 4.5, 0.7, 'no, stainless cooking surface', 'Tri-ply clad (stainless, aluminum, stainless)'], al: [205, 2.7, 0.9, 'yes, unless anodized or coated', 'Aluminum'], cu: [390, 8.9, 0.39, 'yes, so it is lined with tin or steel', 'Copper (lined)'] };
  HF.play['pan'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'm', label: 'Pan material', opts: Object.keys(P).map(function (k) { return [k, P[k][4]]; }), v: 'clad' },
        { k: 'th', label: 'Thickness', min: 1, max: 6, step: 0.5, v: 3, fmt: function (v) { return (+v).toFixed(1) + ' mm'; } },
        { k: 'dia', label: 'Diameter', min: 20, max: 32, step: 1, v: 28, fmt: function (v) { return v + ' cm'; } },
        { k: 'burner', label: 'Burner', opts: [['small', 'Small, centered flame'], ['big', 'Large burner']], v: 'small' }
      ],
      presets: [['Thin aluminum', { m: 'al', th: 1.5, dia: 28, burner: 'small' }], ['Thin stainless', { m: 'ss', th: 1, dia: 28, burner: 'small' }], ['Cast iron skillet', { m: 'iron', th: 5, dia: 28, burner: 'small' }], ['Copper saucepan', { m: 'cu', th: 2.5, dia: 20, burner: 'small' }]],
      calc: function (s) {
        var p = P[s.m], area = Math.PI * Math.pow(s.dia / 2, 2), vol = area * s.th / 10, mass = vol * p[1] * 1.6, cap = mass * p[2];
        var spread = p[0] * s.th, hot = Math.max(3, 260 / Math.sqrt(spread) * (s.burner === 'small' ? 1 : 0.5) * (s.dia / 28));
        var W = 640, d = '<svg viewBox="0 0 640 150" class="sv" role="img"><title>Temperature across the pan from the edge to the center over the flame</title><defs><linearGradient id="pg" x1="0" x2="1">';
        [0, 0.25, 0.5, 0.75, 1].forEach(function (x) { var t = 1 - Math.min(1, Math.abs(x - 0.5) * 2 * hot / 60); var r = Math.round(120 + t * 135), g = Math.round(70 + t * 60); d += '<stop offset="' + x + '" stop-color="rgb(' + r + ',' + g + ',40)"/>'; });
        d += '</linearGradient></defs><rect width="640" height="150" rx="10" class="sv-bg"/><rect x="70" y="50" width="500" height="' + (8 + s.th * 4) + '" rx="4" fill="url(#pg)"/><text x="320" y="125" text-anchor="middle" class="sv-s">edge · center over the flame · edge</text></svg>';
        return {
          draw: d,
          stats: [['Center to edge difference', Math.round(hot) + ' °C', 'lower is more even'], ['Weight of the pan body', (mass / 1000).toFixed(1) + ' kg'], ['Heat it stores', Math.round(cap / 1000) + ' kJ per °C', 'keeps searing when cold food goes in'], ['Reacts with acidic food', p[3]]],
          verdict: hot > 45 ? ['warn', 'Hot spots', 'Food burns over the flame and stays pale at the edges. Thin stainless and thin pans are the usual culprits.'] : cap / 1000 > 1.6 ? ['good', 'Holds heat', 'Heavy pans recover quickly when food goes in, good for searing, but they heat up and respond slowly.'] : ['good', 'Even and responsive', 'Conductive metals spread heat fast and react quickly when you change the flame.']
        };
      },
      note: 'Rough physics: real pans have handles, rims, coatings and cladding layers, and flames and induction heat differently. Conductivity figures are typical values for each metal.'
    });
  };
})();
