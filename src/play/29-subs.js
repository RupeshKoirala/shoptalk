/* Day 20: the subscription machine. Price, churn, ads and content spend for a streaming service. */
(function () {
  'use strict';
  var HF = window.HF;
  var B = function (v) { return (v < 0 ? '-' : '') + '$' + Math.abs(v).toFixed(1) + ' billion'; };
  HF.play['subs'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'subs', label: 'Paying members', min: 5, max: 350, step: 5, v: 80, fmt: function (v) { return v + ' million'; } },
        { k: 'price', label: 'Monthly price, ad-free plan', min: 4, max: 30, step: 0.5, v: 16, fmt: function (v) { return '$' + (+v).toFixed(2); } },
        { k: 'adshare', label: 'Share on the cheaper ad plan', min: 0, max: 80, step: 5, v: 40, fmt: function (v) { return v + '%'; } },
        { k: 'churn', label: 'Members who cancel each month', min: 1, max: 10, step: 0.5, v: 4, fmt: function (v) { return (+v).toFixed(1) + '%'; } },
        { k: 'content', label: 'Content spend a year', min: 1, max: 20, step: 0.5, v: 8, fmt: function (v) { return '$' + (+v).toFixed(1) + ' billion'; } }
      ],
      presets: [['Giant, low churn', { subs: 300, price: 18, adshare: 45, churn: 2, content: 18 }], ['Mid-size studio service', { subs: 80, price: 16, adshare: 40, churn: 4, content: 8 }], ['Small and leaky', { subs: 15, price: 10, adshare: 30, churn: 8, content: 2 }], ['Price hike', { subs: 80, price: 22, adshare: 50, churn: 5.5, content: 8 }]],
      calc: function (s) {
        var a = s.adshare / 100, adPrice = s.price * 0.55, adRev = 5, arpu = (1 - a) * s.price + a * (adPrice + adRev);
        var rev = s.subs * 1e6 * arpu * 12 / 1e9, other = rev * 0.25 + 0.4, profit = rev - s.content - other;
        var life = 1 / (s.churn / 100), ltv = arpu * life, gross = s.subs * s.churn / 100;
        return {
          stats: [['Revenue a year', B(rev), '$' + arpu.toFixed(2) + ' a member a month, ads included'], ['Operating profit', B(profit), 'after content, marketing, tech and staff'], ['New members needed each month just to stay level', gross.toFixed(1) + ' million'], ['Average member stays', life.toFixed(0) + ' months', 'worth about $' + Math.round(ltv) + ' in that time']],
          bars: { title: 'A year, in billions', rows: [['Revenue', rev, 'c1', B(rev)], ['Content', s.content, 'c5', B(s.content)], ['Marketing, tech and staff', other, 'c6', B(other)], ['Profit', Math.max(0, profit), 'c3', B(profit)]] },
          verdict: profit > rev * 0.2 ? ['good', 'Scale pays', 'Content costs are spread over so many members that each one is cheap to serve. This is why the biggest service can outspend the rest.'] : profit > 0 ? ['good', 'Profitable', 'Thin but positive. A price rise or lower churn would help more than another hit show.'] : ['bad', 'Losing money', 'Too few members for this much content, or too many leaving. Services in this spot merge, bundle or cut spending.']
        };
      },
      note: 'Made-up round numbers. The ad plan is assumed to cost 55% of the ad-free price and earn about $5 a member a month in advertising. Real services vary by country, bundle and wholesale deals, and most no longer publish member counts.'
    });
  };
})();
