/* Day 39: frame a wall. Studs, plates and what framing does to insulation. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['frame'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'len', label: 'Wall length', min: 6, max: 40, step: 1, v: 16, fmt: function (v) { return v + ' ft'; } },
        { k: 'oc', label: 'Stud spacing', opts: [['16', '16 inches on center'], ['24', '24 inches on center']], v: '16' },
        { k: 'dep', label: 'Studs', opts: [['4', '2x4 (3½ in deep)'], ['6', '2x6 (5½ in deep)']], v: '4' },
        { k: 'win', label: 'Windows and doors in this wall', min: 0, max: 4, step: 1, v: 1 }
      ],
      presets: [['Classic 2x4 wall', { len: 16, oc: '16', dep: '4', win: 1 }], ['Advanced framing', { len: 16, oc: '24', dep: '6', win: 1 }], ['Long wall, many windows', { len: 32, oc: '16', dep: '4', win: 4 }]],
      calc: function (s) {
        var oc = +s.oc, dep = +s.dep, field = Math.ceil(s.len * 12 / oc) + 1, extra = s.win * 3 + 2, studs = field + extra;
        var depth = dep === 4 ? 3.5 : 5.5, Rins = dep === 4 ? 13 : 21, Rwood = depth * 1.25;
        var frac = Math.min(0.4, (oc === 16 ? 0.17 : 0.12) + s.win * 0.025 + 0.04);
        var Reff = 1 / (frac / (Rwood + 1.5) + (1 - frac) / (Rins + 1.5));
        var W = 640, sc = 560 / (s.len * 12), d = '<svg viewBox="0 0 640 200" class="sv" role="img"><title>The wall frame seen from inside</title><rect class="sv-bg" width="640" height="200" rx="10"/>';
        d += '<rect class="sv-stage" x="40" y="20" width="560" height="7"/><rect class="sv-stage" x="40" y="27" width="560" height="7"/><rect class="sv-stage" x="40" y="166" width="560" height="7"/>';
        for (var i = 0; i < field; i++) { var px = 40 + Math.min(560 - 4, i * oc * sc); d += '<rect class="sv-soft" x="' + px + '" y="34" width="4" height="132" stroke="currentColor" stroke-opacity=".3"/>'; }
        for (var j = 0; j < s.win; j++) { var cx = 40 + 560 * (j + 1) / (s.win + 1), ww = Math.min(70, 560 / (s.win + 1) - 20); d += '<rect class="sv-bg" x="' + (cx - ww / 2) + '" y="60" width="' + ww + '" height="60"/><rect class="sv-acc" x="' + (cx - ww / 2 - 4) + '" y="50" width="' + (ww + 8) + '" height="10"/><text class="sv-s" x="' + cx + '" y="94" text-anchor="middle">opening</text>'; }
        d += '<text class="sv-s" x="40" y="192">top plates (doubled)  ·  studs every ' + oc + ' in  ·  headers over openings  ·  bottom plate</text></svg>';
        return {
          draw: d,
          stats: [['Studs', studs, field + ' on spacing + ' + extra + ' at corners and openings'], ['Plates', Math.round(s.len * 3) + ' linear ft', 'one bottom, two top'], ['Insulation in the cavities', 'R-' + Rins], ['Whole-wall R-value', 'R-' + Reff.toFixed(1), Math.round(frac * 100) + '% of the wall is wood, which leaks heat']],
          bars: { title: 'R-value', rows: [['Label on the insulation', Rins, 'c1'], ['Wall as built', Reff, 'c5']], max: 22 },
          verdict: oc === 24 && dep === 6 ? ['good', 'Advanced framing', 'Fewer, deeper studs leave more room for insulation. It needs careful layout so sheathing and drywall still land on wood.'] : ['warn', 'Thermal bridging', 'Each stud is a gap in the insulation. That is why codes in cold climates push 2x6 walls or continuous foam outside the studs.']
        };
      },
      note: 'Counts are simplified: real crews add blocking, cripples, sill plates and extra studs for drywall backing. R-values are rough, and the share of wood is an estimate.'
    });
  };
})();
