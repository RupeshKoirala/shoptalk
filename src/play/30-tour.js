/* Day 21: one night on tour. Who gets what from a ticket. */
(function () {
  'use strict';
  var HF = window.HF;
  var $ = function (v) { return (v < 0 ? '-$' : '$') + Math.round(Math.abs(v)).toLocaleString('en-US'); };
  var VEN = { club: [500, 'Club'], theater: [2500, 'Theater'], arena: [15000, 'Arena'], stadium: [55000, 'Stadium'] };
  HF.play['tour'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'venue', label: 'Venue', opts: Object.keys(VEN).map(function (k) { return [k, VEN[k][1] + ' (about ' + VEN[k][0].toLocaleString('en-US') + ')']; }), v: 'arena' },
        { k: 'price', label: 'Average face-value ticket', min: 20, max: 400, step: 5, v: 120, fmt: function (v) { return '$' + v; } },
        { k: 'sold', label: 'Share of seats sold', min: 20, max: 100, step: 1, v: 90, fmt: function (v) { return v + '%'; } },
        { k: 'merch', label: 'Merchandise spend per fan', min: 0, max: 80, step: 1, v: 20, fmt: function (v) { return '$' + v; } },
        { k: 'prod', label: 'Production size', opts: [['bare', 'Band and backline only'], ['mid', 'Lights, screens, a few trucks'], ['big', 'Stadium spectacle, dozens of trucks']], v: 'mid' }
      ],
      presets: [['Club show', { venue: 'club', price: 30, sold: 85, merch: 15, prod: 'bare' }], ['Arena tour', { venue: 'arena', price: 120, sold: 92, merch: 25, prod: 'mid' }], ['Stadium spectacle', { venue: 'stadium', price: 180, sold: 98, merch: 40, prod: 'big' }], ['Arena, half empty', { venue: 'arena', price: 120, sold: 50, merch: 20, prod: 'big' }]],
      calc: function (s) {
        var cap = VEN[s.venue][0], fans = Math.round(cap * s.sold / 100), gross = fans * s.price;
        var fees = fans * Math.max(4, s.price * 0.22), venueCost = { club: 4000, theater: 30000, arena: 150000, stadium: 900000 }[s.venue];
        var prod = { bare: 3000, mid: 80000, big: 450000 }[s.prod] * (s.venue === 'club' ? 0.3 : 1);
        var exp = venueCost + prod + gross * 0.1, net = gross - exp, artistShow = Math.max(net * 0.85, 0), promoter = net - artistShow;
        var merchGross = fans * s.merch, merchArtist = merchGross * 0.75;
        return {
          stats: [['Fans in the room', fans.toLocaleString('en-US')], ['Ticket sales (gross)', $(gross), 'what Pollstar reports'], ['Fees fans paid on top', $(fees), 'to the ticketing company and venue'], ['Artist\'s night', $(artistShow + merchArtist), 'before paying band, crew and manager']],
          bars: { title: 'Where the night\'s money goes', rows: [['Venue rent, staff, security, taxes', venueCost + gross * 0.1, 'c6', $(venueCost + gross * 0.1)], ['Production: lights, sound, trucks', prod, 'c4', $(prod)], ['Promoter', Math.max(0, promoter), 'c2', $(promoter)], ['Artist from tickets', artistShow, 'c1', $(artistShow)], ['Artist from merchandise', merchArtist, 'c3', $(merchArtist)], ['Ticketing fees', fees, 'c5', $(fees)]] },
          verdict: net < 0 ? ['bad', 'Loses money', 'Costs exceed ticket sales. On a percentage deal the promoter takes the loss, unless the artist was paid a guarantee anyway.'] : s.sold < 70 ? ['warn', 'Soft sales', 'The show covers its costs, but empty seats hurt. Promoters cut prices late or "paper the house" with free tickets.'] : ['good', 'A good night', 'After costs, most of the profit goes to the artist under a typical 85/15 split.']
        };
      },
      note: 'Made-up round costs for one show. Real deals mix a guaranteed fee with a percentage, tax rules differ by place, and much of an artist\'s share goes to the band, crew, manager, agent and the cost of rehearsals and travel.'
    });
  };
})();
