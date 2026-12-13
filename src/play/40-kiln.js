/* Day 31: fire a clay body. Temperature decides how dense and waterproof it becomes. */
(function () {
  'use strict';
  var HF = window.HF;
  var C = { earth: ['Earthenware clay', 1000, 1150], stone: ['Stoneware clay', 1200, 1300], porc: ['Porcelain clay', 1260, 1350] };
  HF.play['kiln'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'clay', label: 'Clay body', opts: Object.keys(C).map(function (k) { return [k, C[k][0]]; }), v: 'stone' },
        { k: 't', label: 'Peak kiln temperature', min: 900, max: 1400, step: 10, v: 1240, fmt: function (v) { return v + ' °C (' + Math.round(v * 9 / 5 + 32) + ' °F)'; } },
        { k: 'glaze', label: 'Glazed', check: true, v: true }
      ],
      presets: [['Terracotta flowerpot', { clay: 'earth', t: 1000, glaze: false }], ['Stoneware mug', { clay: 'stone', t: 1250, glaze: true }], ['Porcelain cup', { clay: 'porc', t: 1300, glaze: true }], ['Overfired earthenware', { clay: 'earth', t: 1250, glaze: true }]],
      calc: function (s) {
        var c = C[s.clay], lo = c[1], hi = c[2], f = (s.t - (lo - 250)) / (hi - lo + 250);
        var vit = Math.max(0, Math.min(1, f)), abs = Math.max(0.3, (1 - vit) * (s.clay === 'earth' ? 15 : 10)), shrink = 4 + vit * (s.clay === 'porc' ? 11 : 8);
        var over = s.t > hi + 20, under = s.t < lo - 50;
        var W = 640, d = '<svg viewBox="0 0 640 170" class="sv" role="img"><title>The clay body on a temperature scale, with its ideal firing range marked</title><rect width="640" height="170" rx="10" class="sv-bg"/>';
        var X = function (t) { return 30 + (t - 900) / 500 * (W - 60); };
        d += '<rect x="' + X(lo) + '" y="50" width="' + (X(hi) - X(lo)) + '" height="40" rx="6" class="sv-soft"/><text x="' + ((X(lo) + X(hi)) / 2) + '" y="75" text-anchor="middle" class="sv-t">best range</text>';
        d += '<line x1="30" x2="' + (W - 30) + '" y1="110" y2="110" class="sv-line"/>';
        [900, 1000, 1100, 1200, 1300, 1400].forEach(function (t) { d += '<text x="' + X(t) + '" y="130" text-anchor="middle" class="sv-s">' + t + ' °C</text>'; });
        d += '<path d="M' + X(s.t) + ' 40l-9 -16h18z" class="sv-acc"/><line x1="' + X(s.t) + '" x2="' + X(s.t) + '" y1="40" y2="110" class="sv-accs"/></svg>';
        return {
          draw: d,
          stats: [['Vitrification', Math.round(vit * 100) + '%', 'how much of the body has fused into glass'], ['Water absorption', abs.toFixed(1) + '%', abs < 1 ? 'practically waterproof' : abs > 5 ? 'porous: seeps unless glazed' : 'slightly porous'], ['Shrinkage from wet clay', shrink.toFixed(0) + '%']],
          verdict: over ? ['bad', 'Overfired', 'Past its range the clay slumps, bloats or melts onto the kiln shelf.'] : under ? ['warn', 'Underfired', 'Soft, weak and porous. It will chip and may leak.'] : s.clay === 'earth' && !s.glaze ? ['good', 'Porous by design', 'Unglazed earthenware breathes, which is why terracotta pots let plant roots get air.'] : ['good', 'Well fired', 'Dense and strong for its type. ' + (s.glaze ? 'The glaze adds a glassy, waterproof skin.' : 'Glaze would add a waterproof skin.')]
        };
      },
      note: 'Temperatures are typical ranges. Potters measure heat-work, the combined effect of temperature and time, with pyrometric cones, and every clay recipe and kiln behaves a little differently.'
    });
  };
})();
