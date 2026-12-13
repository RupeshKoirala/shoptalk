/* Day 37: blend the oils in a bar of soap and see how it behaves. */
(function () {
  'use strict';
  var HF = window.HF;
  // hardness, cleansing, conditioning, lather, label
  var O = { olive: [17, 0, 82, 0, 'Olive oil'], coconut: [79, 67, 10, 67, 'Coconut oil'], palm: [50, 1, 49, 1, 'Palm oil'], shea: [45, 0, 54, 0, 'Shea butter'], castor: [0, 0, 98, 90, 'Castor oil'], tallow: [58, 2, 40, 2, 'Tallow (beef fat)'] };
  HF.play['soap'] = function (root) {
    var opts = Object.keys(O).map(function (k) { return [k, O[k][4]]; });
    HF.bench(root, {
      inputs: [
        { k: 'a', label: 'Main oil', opts: opts, v: 'olive' },
        { k: 'pa', label: 'Share of main oil', min: 0, max: 100, step: 5, v: 60, fmt: function (v) { return v + '%'; } },
        { k: 'b', label: 'Second oil', opts: opts, v: 'coconut' },
        { k: 'sf', label: 'Superfat (oil left unreacted)', min: 0, max: 20, step: 1, v: 5, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Castile (all olive)', { a: 'olive', pa: 100, b: 'coconut', sf: 5 }], ['Classic bar', { a: 'olive', pa: 60, b: 'coconut', sf: 5 }], ['Coconut laundry bar', { a: 'coconut', pa: 100, b: 'olive', sf: 0 }], ['Old-fashioned tallow', { a: 'tallow', pa: 80, b: 'coconut', sf: 5 }]],
      calc: function (s) {
        var wa = s.pa / 100, wb = 1 - wa, sc = [0, 1, 2, 3].map(function (i) { return O[s.a][i] * wa + O[s.b][i] * wb; });
        sc[1] *= 1 - s.sf / 40; sc[2] += s.sf * 0.8;
        var names = ['Hardness', 'Cleansing (strips oil)', 'Conditioning (mildness)', 'Bubbly lather'];
        return {
          stats: [['Oils', Math.round(s.pa) + '% ' + O[s.a][4] + (s.pa < 100 ? ', ' + Math.round(100 - s.pa) + '% ' + O[s.b][4] : '')], ['Superfat', s.sf + '%', s.sf === 0 ? 'harsh: no spare oil' : 'spare oil makes it milder']],
          bars: { title: 'Bar qualities, 0 to 100', rows: names.map(function (n, i) { return [n, Math.min(100, sc[i]), 'c' + (i + 1), Math.round(Math.min(100, sc[i]))]; }), max: 100 },
          verdict: sc[1] > 50 ? ['warn', 'Strong cleaner', 'High coconut soap strips oil well, good for laundry and greasy hands, harsh on skin unless superfatted.'] : sc[0] < 30 ? ['warn', 'Soft bar', 'Mostly liquid oils make a gentle bar that is soft and slow to harden, like traditional Castile soap.'] : ['good', 'Balanced bar', 'Hard enough to last, gentle enough for skin, with decent lather.']
        };
      },
      note: 'Quality scores are rough, based on the fatty acids in each oil. This playground shows what oils contribute. It is not a recipe: real soap making uses lye, which is caustic, and precise calculations and safety equipment.'
    });
  };
})();
