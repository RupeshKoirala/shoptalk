/* Day 26: find a suit size from body measurements, and what a tailor would change. */
(function () {
  'use strict';
  var HF = window.HF;
  HF.play['fit'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'chest', label: 'Chest, measured around', min: 32, max: 56, step: 0.5, v: 40, fmt: function (v) { return (+v).toFixed(1) + ' in'; } },
        { k: 'waist', label: 'Waist, at the navel', min: 26, max: 54, step: 0.5, v: 34, fmt: function (v) { return (+v).toFixed(1) + ' in'; } },
        { k: 'height', label: 'Height', min: 60, max: 78, step: 1, v: 70, fmt: function (v) { return Math.floor(v / 12) + ' ft ' + (v % 12) + ' in'; } },
        { k: 'arm', label: 'Arm, shoulder point to wrist bone', min: 21, max: 29, step: 0.25, v: 25, fmt: function (v) { return (+v).toFixed(2) + ' in'; } },
        { k: 'cut', label: 'Cut of the jacket', opts: [['6', 'Classic (6-inch drop)'], ['7', 'Slim (7-inch drop)'], ['8', 'Athletic (8-inch drop)']], v: '6' }
      ],
      presets: [['Average build', { chest: 40, waist: 34, height: 70, arm: 25, cut: '6' }], ['Tall and slim', { chest: 38, waist: 30, height: 76, arm: 27, cut: '7' }], ['Athletic', { chest: 44, waist: 33, height: 69, arm: 25, cut: '8' }], ['Shorter, fuller', { chest: 44, waist: 42, height: 65, arm: 23.5, cut: '6' }]],
      calc: function (s) {
        var size = Math.round(s.chest); if (size % 2) size += 1;
        var len = s.height < 67 ? ['S', 'Short'] : s.height <= 72 ? ['R', 'Regular'] : ['L', 'Long'];
        var drop = +s.cut, trouser = size - drop, take = s.waist - trouser;
        var sleeveStd = { S: 24, R: 25, L: 26 }[len[0]], sleeveFix = s.arm - 0.5 - sleeveStd;
        var notes = [];
        if (Math.abs(take) >= 1) notes.push((take > 0 ? 'let out' : 'take in') + ' the trouser waist ' + Math.abs(take).toFixed(1) + ' in');
        if (Math.abs(sleeveFix) >= 0.25) notes.push((sleeveFix > 0 ? 'lengthen' : 'shorten') + ' sleeves ' + Math.abs(sleeveFix).toFixed(2) + ' in');
        notes.push('hem the trousers to your shoes');
        var hard = Math.abs(take) > 2;
        return {
          stats: [['Jacket size', size + len[0], len[1] + ' length'], ['Trousers in the suit', trouser + ' in waist', drop + '-inch drop: chest minus waist'], ['Your waist versus the suit', (take >= 0 ? '+' : '') + take.toFixed(1) + ' in'], ['Tailor\'s list', notes.join('; ')]],
          verdict: hard ? ['warn', 'Buy separates', 'Trouser waists can usually be changed about two inches either way. Beyond that, buy the jacket and trousers separately, or a different cut.'] : ['good', 'An easy fit', 'Sleeves, waist and hem are routine, cheap alterations. Shoulders are not: buy the jacket that fits your shoulders.']
        };
      },
      note: 'American off-the-rack sizing: jacket size is roughly the chest measurement, rounded to an even number, and the drop is the difference to the trouser waist. Brands differ, and a mirror and a tailor beat any chart.'
    });
  };
})();
