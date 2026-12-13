/* Day 36: package a drink. Weight, cost, emissions and recycling. */
(function () {
  'use strict';
  var HF = window.HF;
  // grams, cents, gCO2 per unit (virgin), recycling rate (US rough), max recycled-content effect
  var P = { glass: ['Glass bottle', 200, 9, 330, 0.31, 0.35], can: ['Aluminum can', 13, 7, 170, 0.43, 0.9], pet: ['PET plastic bottle', 18, 4, 110, 0.29, 0.6], carton: ['Paperboard carton', 22, 6, 90, 0.2, 0.2] };
  HF.play['pack'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'p', label: 'Container for 330 ml', opts: Object.keys(P).map(function (k) { return [k, P[k][0]]; }), v: 'can' },
        { k: 'rc', label: 'Recycled content', min: 0, max: 100, step: 5, v: 50, fmt: function (v) { return v + '%'; } },
        { k: 'km', label: 'Distance trucked to the store', min: 50, max: 3000, step: 50, v: 800, fmt: function (v) { return v + ' km'; } },
        { k: 'reuse', label: 'Refilled and reused (glass only)', min: 1, max: 30, step: 1, v: 1, fmt: function (v) { return v === 1 ? 'single use' : v + ' trips'; } }
      ],
      presets: [['Can, 70% recycled', { p: 'can', rc: 70, km: 800, reuse: 1 }], ['One-way glass', { p: 'glass', rc: 30, km: 800, reuse: 1 }], ['Refillable glass, local', { p: 'glass', rc: 30, km: 150, reuse: 25 }], ['PET bottle', { p: 'pet', rc: 25, km: 800, reuse: 1 }]],
      calc: function (s) {
        var p = P[s.p], reuse = s.p === 'glass' ? s.reuse : 1, make = p[3] * (1 - p[5] * s.rc / 100) / reuse + (reuse > 1 ? 20 : 0), truck = (p[1] + 340) / 1e6 * s.km * 100;
        var tot = make + truck;
        return {
          stats: [['Container weight', p[1] + ' g', 'the drink weighs about 340 g'], ['Container cost', p[2] + ' cents', 'often more than the drink inside'], ['Emissions per drink', Math.round(tot) + ' g CO₂e', 'making the container plus trucking'], ['U.S. recycling rate', Math.round(p[4] * 100) + '%', 'rough national figure']],
          bars: { title: 'Grams of CO₂e per drink', rows: [['Making the container', make, 'c5', Math.round(make)], ['Trucking it', truck, 'c4', Math.round(truck)]] },
          verdict: s.p === 'glass' && reuse < 5 ? ['warn', 'Heavy', 'One-way glass is heavy to make and to ship. Its strength is reuse: refillable bottles in deposit systems make dozens of trips.'] : s.p === 'can' && s.rc >= 60 ? ['good', 'Light and loop-friendly', 'Recycled aluminum needs about 5% of the energy of new metal, which is why cans are the most recycled drink container.'] : ['good', 'Trade-offs', 'Every material wins on some measure and loses on another.']
        };
      },
      note: 'Rough round figures for teaching from published life-cycle ranges. Real results depend on the electricity used, the recycling system, transport mode and how many times a bottle is really reused.'
    });
  };
})();
