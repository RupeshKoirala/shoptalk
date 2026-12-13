/* Day 30: follow 100 plastic items from the bin to their end. */
(function () {
  'use strict';
  var HF = window.HF;
  var R = { 1: ['PET (water bottles)', 0.85, 0.75], 2: ['HDPE (milk jugs)', 0.85, 0.8], 3: ['PVC (pipes, blister packs)', 0.2, 0.05], 4: ['LDPE (bags, film)', 0.3, 0.25], 5: ['PP (tubs, caps)', 0.6, 0.45], 6: ['PS (foam cups, takeout)', 0.15, 0.05], 7: ['Other (mixed, multilayer)', 0.1, 0.02] };
  HF.play['recycle'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'code', label: 'Resin code on the item', opts: Object.keys(R).map(function (k) { return [k, k + ': ' + R[k][0]]; }), v: '1' },
        { k: 'put', label: 'Share people put in the recycling bin', min: 0, max: 100, step: 5, v: 40, fmt: function (v) { return v + '%'; } },
        { k: 'dirty', label: 'Contamination (food, wrong items, wishcycling)', min: 0, max: 50, step: 5, v: 15, fmt: function (v) { return v + '%'; } },
        { k: 'dep', label: 'Bottle deposit law (pays you to return it)', check: true, v: false }
      ],
      presets: [['Water bottle, no deposit', { code: '1', put: 40, dirty: 15, dep: false }], ['Water bottle, deposit state', { code: '1', put: 40, dirty: 5, dep: true }], ['Yogurt tub', { code: '5', put: 40, dirty: 20, dep: false }], ['Foam takeout box', { code: '6', put: 30, dirty: 30, dep: false }]],
      calc: function (s) {
        var r = R[s.code], put = s.dep && (s.code === '1' || s.code === '2') ? Math.max(s.put, 75) : s.put;
        var collected = put, accepted = collected * r[1], clean = accepted * (1 - s.dirty / 100), recycled = clean * r[2], lost = collected - recycled;
        var trash = 100 - collected;
        return {
          stats: [['Items made into new material', Math.round(recycled) + ' of 100'], ['Sorted out at the facility', Math.round(lost), 'not wanted, too dirty or no buyer'], ['Never reached a recycling bin', Math.round(trash), 'landfill, incineration or litter']],
          bars: { title: 'What happens to 100 items', rows: [['Recycled into new material', recycled, 'c3', Math.round(recycled)], ['Lost in sorting and processing', lost, 'c4', Math.round(lost)], ['Trash from the start', trash, 'c5', Math.round(trash)]] },
          verdict: recycled > 50 ? ['good', 'A real loop', 'Clear PET and HDPE bottles have strong markets, especially where deposits pay people to return them clean.'] : recycled > 15 ? ['warn', 'Partly recycled', 'Some is recycled, much is lost to contamination and weak demand.'] : ['bad', 'Mostly not recycled', 'The number in the triangle says what plastic it is, not that anyone recycles it. Most facilities have no buyer for this.']
        };
      },
      note: 'Rough shares for teaching. Acceptance and real recycling rates vary by city and by year with the price of new plastic. A deposit is modeled as raising returns of bottles to at least 75%.'
    });
  };
})();
