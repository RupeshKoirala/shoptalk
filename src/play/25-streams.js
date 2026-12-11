/* Day 16: who gets paid from a stream. The master and the song, the deal and the advance. */
(function () {
  'use strict';
  var HF = window.HF;
  var $ = function (v) { return v >= 1e6 ? '$' + (v / 1e6).toFixed(2) + ' million' : v >= 1000 ? '$' + Math.round(v).toLocaleString('en-US') : '$' + v.toFixed(2); };
  HF.play['streams'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'exp', label: 'Streams of the song', min: 2.5, max: 9, step: 0.05, v: 6, fmt: function (v) { return Math.round(Math.pow(10, v)).toLocaleString('en-US'); } },
        { k: 'deal', label: 'Recording deal', opts: [['major', 'Major label: 20% royalty, recoupable'], ['indie', 'Independent label: 50/50 profit split'], ['diy', 'Self-released through a distributor']], v: 'major' },
        { k: 'adv', label: 'Advance paid to the artist', min: 0, max: 1000000, step: 10000, v: 200000, fmt: function (v) { return v ? '$' + v.toLocaleString('en-US') : 'none'; } },
        { k: 'share', label: 'Artist\'s share of the songwriting', min: 0, max: 100, step: 5, v: 50, fmt: function (v) { return v + '%'; } },
        { k: 'pub', label: 'Publishing deal', opts: [['none', 'None: self-published'], ['copub', 'Co-publishing deal'], ['trad', 'Traditional publishing deal']], v: 'copub' }
      ],
      presets: [['Bedroom artist', { exp: 4.5, deal: 'diy', adv: 0, share: 100, pub: 'none' }], ['Signed, first single', { exp: 6.3, deal: 'major', adv: 250000, share: 50, pub: 'copub' }], ['Signed hit', { exp: 8.7, deal: 'major', adv: 250000, share: 50, pub: 'copub' }], ['Indie success', { exp: 7.5, deal: 'indie', adv: 30000, share: 100, pub: 'copub' }]],
      calc: function (s) {
        var n = Math.round(Math.pow(10, s.exp)), ok = n >= 1000, perM = ok ? 0.0031 : 0, perP = 0.0009, plat = 0.0017;
        var master = n * perM, publishing = n * perP, platform = n * plat;
        var artistM, labelM, distrib = 0, recouped = true;
        if (s.deal === 'major') { var roy = master * 0.2; recouped = roy >= s.adv; artistM = Math.max(0, roy - s.adv); labelM = master - roy; }
        else if (s.deal === 'indie') { var costs = s.adv + 20000, profit = master - costs; recouped = profit >= 0; artistM = Math.max(0, profit / 2); labelM = master - artistM; }
        else { distrib = Math.min(master * 0.1, 60); artistM = master - distrib; labelM = 0; }
        var songShare = publishing * s.share / 100, writer = songShare * 0.5, pubShare = songShare * 0.5, keep = s.pub === 'none' ? 0.9 : s.pub === 'copub' ? 0.5 : 0;
        var artistP = writer + pubShare * keep, publisher = publishing - artistP;
        var cashNow = s.deal === 'diy' ? 0 : s.adv;
        return {
          stats: [['Paid out for these streams', $(master + publishing), 'about $' + (perM + perP).toFixed(4) + ' a stream to rights holders'], ['Artist from the recording', $(artistM), recouped ? (s.deal === 'diy' ? 'after the distributor fee' : 'after recoupment') : 'still unrecouped: royalties go to repay the advance'], ['Artist as songwriter', $(artistP), 'writer share plus part of the publisher share'], ['Artist total, including the advance', $(artistM + artistP + cashNow), s.deal === 'diy' && s.adv ? 'self-released, so no advance is paid' : '']],
          bars: { title: 'Where the money from these streams goes', rows: [['Streaming service keeps', platform, 'c6', $(platform)], ['Label', labelM, 'c2', $(labelM)], ['Distributor', distrib, 'c4', $(distrib)], ['Artist (recording)', artistM, 'c1', $(artistM)], ['Artist (songwriting)', artistP, 'c1', $(artistP)], ['Publishers and co-writers', publisher, 'c3', $(publisher)]] },
          verdict: !ok ? ['bad', 'Below the threshold', 'Since April 2024 Spotify pays nothing on recordings with fewer than 1,000 streams in the previous 12 months.'] : !recouped ? ['warn', 'Unrecouped', 'The label has not yet earned back the advance from the artist\'s royalty. The artist keeps the advance but sees no recording royalties until it is repaid.'] : ['good', 'Earning', 'Royalties now reach the artist. Songwriting income was flowing from the first eligible stream.']
        };
      },
      note: 'Made-up round numbers in line with published estimates of $0.003 to $0.005 a stream. Real payouts vary by country, service, subscription or free tier, and each deal. Recording costs, producer points, managers and taxes all come out of the artist\'s share.'
    });
  };
})();
