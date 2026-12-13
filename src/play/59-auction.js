/* Day 50: what a painting sells for, and who gets what. */
(function () {
  'use strict';
  var HF = window.HF;
  function bp(h, tier) { // buyer's premium in tiers (made-up round tiers similar to the big houses)
    var a = Math.min(h, 1e6), b = Math.min(Math.max(h - 1e6, 0), 5e6), c = Math.max(h - 6e6, 0);
    return a * 0.27 + b * 0.22 + c * 0.15;
  }
  HF.play['auction'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'est', label: 'Low estimate', min: 0.1, max: 50, step: 0.1, v: 2, fmt: function (v) { return '$' + (+v).toFixed(1) + 'M'; } },
        { k: 'bid', label: 'Bidders who really want it', min: 0, max: 6, step: 1, v: 2 },
        { k: 'res', label: 'Reserve (secret minimum) as share of low estimate', min: 50, max: 100, step: 5, v: 80, fmt: function (v) { return v + '%'; } },
        { k: 'gar', label: 'Guarantee from the auction house', check: true, v: false },
        { k: 'comm', label: 'Seller\'s commission', min: 0, max: 15, step: 1, v: 5, fmt: function (v) { return v + '%'; } }
      ],
      presets: [['Quiet sale', { est: 2, bid: 1, res: 80, gar: false, comm: 5 }], ['Bidding war', { est: 2, bid: 4, res: 80, gar: false, comm: 5 }], ['Trophy lot', { est: 40, bid: 3, res: 90, gar: true, comm: 0 }], ['No interest', { est: 1, bid: 0, res: 90, gar: false, comm: 10 }]],
      calc: function (s) {
        var lo = s.est * 1e6, res = lo * s.res / 100, hammer;
        if (s.bid === 0) hammer = s.gar ? res : 0; else hammer = lo * (0.85 + 0.25 * s.bid + (s.bid > 2 ? 0.3 * (s.bid - 2) : 0));
        if (hammer && hammer < res) hammer = s.gar ? res : 0;
        var m = function (v) { return v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : '$' + Math.round(v / 1000) + 'K'; };
        if (!hammer) return { stats: [['Result', 'Bought in', 'no bid reached the reserve']], verdict: ['bad', 'Burned', 'An unsold lot is "burned" in the trade. Dealers will remember it, and it may be harder to sell for years.'] };
        var prem = bp(hammer), buyer = hammer + prem, seller = hammer * (1 - s.comm / 100);
        return {
          stats: [['Hammer price', m(hammer), 'when the gavel falls'], ['Buyer pays', m(buyer), 'hammer + buyer\'s premium, before tax'], ['Seller receives', m(seller), 'hammer minus commission'], ['Auction house keeps', m(buyer - seller), Math.round((buyer - seller) / buyer * 100) + '% of what the buyer pays']],
          bars: { title: 'Where the buyer\'s money goes', rows: [['Seller', seller, 'c1', m(seller)], ['Auction house', buyer - seller, 'c5', m(buyer - seller)]] },
          verdict: hammer > lo * 1.5 ? ['good', 'Above estimate', 'Two determined bidders set the price. Estimates are set low on purpose to draw bidders in.'] : ['warn', 'Within estimate', 'Without competition, works sell near the low estimate, or at the reserve.']
        };
      },
      note: 'Premium tiers, commissions and the bidding model are made-up round numbers similar in shape to the big auction houses. Real results also involve irrevocable bids, third-party guarantees, taxes and private negotiation.'
    });
  };
})();
