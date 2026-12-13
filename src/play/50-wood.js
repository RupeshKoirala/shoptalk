/* Day 41: wood moves with the seasons. How much does a tabletop grow? */
(function () {
  'use strict';
  var HF = window.HF;
  // dimensional change per 1% moisture content: [tangential (flatsawn), radial (quartersawn)] (USDA Wood Handbook)
  var W = { roak: ['Red oak', 0.00369, 0.00158], woak: ['White oak', 0.00365, 0.0018], maple: ['Hard maple', 0.00353, 0.00165], cherry: ['Black cherry', 0.00248, 0.00126], walnut: ['Black walnut', 0.00274, 0.0019], pine: ['Eastern white pine', 0.00212, 0.00071] };
  var EMC = [[20, 4.5], [30, 6], [40, 7.5], [50, 9], [60, 11], [70, 13], [80, 16], [90, 20]];
  function emc(rh) { for (var i = 1; i < EMC.length; i++) if (rh <= EMC[i][0]) { var a = EMC[i - 1], b = EMC[i]; return a[1] + (b[1] - a[1]) * (rh - a[0]) / (b[0] - a[0]); } return 20; }
  HF.play['wood'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'sp', label: 'Species', opts: Object.keys(W).map(function (k) { return [k, W[k][0]]; }), v: 'roak' },
        { k: 'cut', label: 'Cut', opts: [['flat', 'Flatsawn (plain sawn)'], ['quarter', 'Quartersawn']], v: 'flat' },
        { k: 'width', label: 'Tabletop width across the grain', min: 6, max: 48, step: 1, v: 36, fmt: function (v) { return v + ' in'; } },
        { k: 'lo', label: 'Winter indoor humidity', min: 20, max: 60, step: 5, v: 25, fmt: function (v) { return v + '%'; } },
        { k: 'hi', label: 'Summer indoor humidity', min: 40, max: 90, step: 5, v: 65, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Oak table, dry winters', { sp: 'roak', cut: 'flat', width: 36, lo: 25, hi: 65 }], ['Quartersawn oak', { sp: 'woak', cut: 'quarter', width: 36, lo: 25, hi: 65 }], ['Cherry, steady climate', { sp: 'cherry', cut: 'flat', width: 36, lo: 40, hi: 50 }], ['Pine shelf', { sp: 'pine', cut: 'flat', width: 11, lo: 30, hi: 70 }]],
      calc: function (s) {
        var w = W[s.sp], c = s.cut === 'flat' ? w[1] : w[2], dm = Math.max(0, emc(s.hi) - emc(Math.min(s.lo, s.hi))), mv = s.width * c * dm;
        var px = 460 * s.width / 48, grow = Math.min(120, mv * 460 / 48 * 8);
        var d = '<svg viewBox="0 0 640 140" class="sv" role="img"><title>The tabletop in winter and summer, movement exaggerated eight times</title><rect class="sv-bg" width="640" height="140" rx="10"/>';
        d += '<rect class="sv-soft" x="40" y="22" width="' + px + '" height="34"/><text class="sv-s" x="' + (50 + px) + '" y="44">winter</text>';
        d += '<rect class="sv-stage" x="40" y="78" width="' + (px + grow) + '" height="34"/><text class="sv-s" x="' + (50 + px + grow) + '" y="100">summer</text>';
        d += '<text class="sv-s" x="40" y="132">grain runs left to right in the board: it moves across its width, almost not at all along its length (movement drawn 8 times larger)</text></svg>';
        return {
          draw: d,
          stats: [['Wood moisture', emc(s.lo).toFixed(1) + '% to ' + emc(s.hi).toFixed(1) + '%'], ['Seasonal movement', mv.toFixed(2) + ' in', (mv * 25.4).toFixed(1) + ' mm across the width'], ['Movement along the length', 'about 0.1 to 0.2% of the change', 'small enough to ignore']],
          verdict: mv > 0.125 ? ['warn', 'Leave room to move', 'A top glued or screwed tight to its frame will crack or buckle. Makers fix tops with slotted screw holes, wooden buttons or figure-8 clips.'] : ['good', 'Small movement', 'Still enough to open a joint over years, which is why joinery allows for it.']
        };
      },
      note: 'Uses USDA Wood Handbook shrinkage coefficients and rough equilibrium moisture at room temperature. Finishes slow moisture change but do not stop it, and real boards are seldom purely flat or quartersawn.'
    });
  };
})();
