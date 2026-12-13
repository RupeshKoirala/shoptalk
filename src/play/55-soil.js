/* Day 46: find a soil's texture on the USDA triangle. */
(function () {
  'use strict';
  var HF = window.HF;
  function cls(sa, si, cl) {
    if (si + 1.5 * cl < 15) return 'Sand';
    if (si + 2 * cl < 30) return 'Loamy sand';
    if ((cl >= 7 && cl < 20 && sa > 52) || (cl < 7 && si < 50)) return 'Sandy loam';
    if (cl >= 7 && cl < 27 && si >= 28 && si < 50 && sa <= 52) return 'Loam';
    if (si >= 80 && cl < 12) return 'Silt';
    if ((si >= 50 && cl >= 12 && cl < 27) || (si >= 50 && si < 80 && cl < 12)) return 'Silt loam';
    if (cl >= 20 && cl < 35 && si < 28 && sa > 45) return 'Sandy clay loam';
    if (cl >= 27 && cl < 40 && sa > 20 && sa <= 45) return 'Clay loam';
    if (cl >= 27 && cl < 40 && sa <= 20) return 'Silty clay loam';
    if (cl >= 35 && sa > 45) return 'Sandy clay';
    if (cl >= 40 && si >= 40) return 'Silty clay';
    return 'Clay';
  }
  var NOTE = { 'Sand': 'Drains fast, dries out, holds few nutrients.', 'Loamy sand': 'Drains fast, warms early in spring, needs frequent watering.', 'Sandy loam': 'Easy to dig, drains well, a favorite for vegetables.', 'Loam': 'The gardener\'s ideal: drains well yet holds water and nutrients.', 'Silt loam': 'Fertile and smooth, but can crust on the surface.', 'Silt': 'Silky, fertile, compacts and crusts easily.', 'Sandy clay loam': 'Sticky when wet, but drains better than clay.', 'Clay loam': 'Fertile, holds water, works best with added organic matter.', 'Silty clay loam': 'Holds water and nutrients, slow to drain.', 'Sandy clay': 'Hard when dry, sticky when wet.', 'Silty clay': 'Rich but heavy, drains slowly.', 'Clay': 'Holds water and nutrients, drains poorly, sets hard when dry. Add compost, not sand.' };
  HF.play['soil'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'sa', label: 'Sand (gritty, 0.05 to 2 mm)', min: 0, max: 100, step: 5, v: 40, fmt: function (v) { return v + '%'; } },
        { k: 'cl', label: 'Clay (sticky, under 0.002 mm)', min: 0, max: 100, step: 5, v: 20, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Garden loam', { sa: 40, cl: 20 }], ['Beach sand', { sa: 95, cl: 0 }], ['Heavy clay', { sa: 20, cl: 55 }], ['River silt', { sa: 10, cl: 10 }]],
      calc: function (s) {
        var sa = s.sa, cl = Math.min(s.cl, 100 - sa), si = 100 - sa - cl, c = cls(sa, si, cl);
        var Ax = 90, Ay = 190, Bx = 330, By = 190, Tx = 210, Ty = 22;
        var px = Ax + (Bx - Ax) * (si + cl / 2) / 100, py = Ay - (Ay - Ty) * cl / 100;
        var d = '<svg viewBox="0 0 640 210" class="sv" role="img"><title>The soil texture triangle with this soil marked</title><rect class="sv-bg" width="640" height="210" rx="10"/>';
        d += '<polygon class="sv-soft" points="' + Ax + ',' + Ay + ' ' + Bx + ',' + By + ' ' + Tx + ',' + Ty + '"/><polygon class="sv-line" points="' + Ax + ',' + Ay + ' ' + Bx + ',' + By + ' ' + Tx + ',' + Ty + '"/>';
        d += '<text class="sv-s" x="' + (Ax - 10) + '" y="' + (Ay + 16) + '">100% sand</text><text class="sv-s" x="' + (Bx - 50) + '" y="' + (By + 16) + '">100% silt</text><text class="sv-s" x="' + (Tx + 10) + '" y="' + (Ty + 4) + '">100% clay</text>';
        d += '<circle class="sv-acc" cx="' + px + '" cy="' + py + '" r="8"/>';
        d += '<text class="sv-t" x="380" y="80">' + c + '</text><text class="sv-s" x="380" y="104">' + sa + '% sand · ' + si + '% silt · ' + cl + '% clay</text><text class="sv-s" x="380" y="128">Squeeze test: ' + (cl >= 27 ? 'forms a long ribbon' : cl >= 15 ? 'forms a short ribbon' : 'crumbles') + '</text></svg>';
        return {
          draw: d,
          stats: [['Texture class', c], ['Silt', si + '%', 'whatever is not sand or clay']],
          bars: { title: 'Rough behavior (out of 10)', rows: [['Drainage', Math.max(1, Math.round(sa / 10 - cl / 20 + 1)), 'c3'], ['Water holding', Math.max(1, Math.min(10, Math.round(cl / 6 + si / 15))), 'c1'], ['Nutrient holding', Math.max(1, Math.min(10, Math.round(cl / 5 + si / 25))), 'c5']], max: 10 },
          verdict: c === 'Loam' || c === 'Sandy loam' || c === 'Silt loam' ? ['good', c, NOTE[c]] : ['warn', c, NOTE[c]]
        };
      },
      note: 'Texture is only the mineral part. Organic matter, structure, pH and compaction matter as much for plants. A lab test or a jar test gives the real shares.'
    });
  };
})();
