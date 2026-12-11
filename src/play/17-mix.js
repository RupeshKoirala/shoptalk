/* Day 8: the final mix. Can the audience hear the words? */
(function () {
  'use strict';
  var HF = window.HF;
  var sum = function (ls) { return 10 * Math.log10(ls.reduce(function (a, l) { return a + Math.pow(10, l / 10); }, 0)); };
  HF.play['mix'] = function (root) {
    var db = function (v) { return (v > 0 ? '+' : '') + v + ' dB'; };
    HF.bench(root, {
      inputs: [
        { k: 'dia', label: 'Dialogue', min: -40, max: 0, step: 1, v: -20, fmt: db },
        { k: 'mus', label: 'Music', min: -40, max: 0, step: 1, v: -24, fmt: db },
        { k: 'fx', label: 'Sound effects and Foley', min: -40, max: 0, step: 1, v: -22, fmt: db },
        { k: 'amb', label: 'Ambience (room tone, city, wind)', min: -40, max: 0, step: 1, v: -32, fmt: db },
        { k: 'room', label: 'Where it is heard', opts: [['cinema', 'A cinema, big speakers, quiet room'], ['tv', 'A television in a living room'], ['phone', 'A phone speaker on a train']], v: 'cinema' }
      ],
      presets: [['Quiet drama', { dia: -18, mus: -30, fx: -30, amb: -34, room: 'tv' }], ['Action climax', { dia: -16, mus: -10, fx: -8, amb: -26, room: 'cinema' }], ['Same climax on a phone', { dia: -16, mus: -10, fx: -8, amb: -26, room: 'phone' }], ['The dialogue fix', { dia: -12, mus: -18, fx: -16, amb: -30, room: 'phone' }]],
      calc: function (s) {
        var bed = sum([s.mus, s.fx, s.amb]), margin = s.dia - bed, need = { cinema: 2, tv: 6, phone: 10 }[s.room], total = sum([s.dia, s.mus, s.fx, s.amb]);
        var rows = [['Dialogue', s.dia, 'c1'], ['Music', s.mus, 'c2'], ['Effects and Foley', s.fx, 'c3'], ['Ambience', s.amb, 'c4']].map(function (r) { return [r[0], r[1] + 45, r[2], db(r[1])]; });
        return {
          stats: [['Dialogue above everything else', (margin >= 0 ? '+' : '') + margin.toFixed(1) + ' dB'], ['Needed in this room', '+' + need + ' dB', s.room === 'cinema' ? 'a quiet room and a center speaker help' : 'small speakers and noise eat the quiet parts'], ['Overall peak', total.toFixed(1) + ' dB', total > -3 ? 'close to clipping' : 'headroom left']],
          bars: { title: 'Level of each stem (taller is louder)', rows: rows, max: 45 },
          verdict: total > -1 ? ['bad', 'Clipping', 'The sum is at the top of the scale. The loud parts will distort.'] : margin >= need ? ['good', 'Words come through', 'The audience can follow the story without subtitles.'] : margin >= need - 4 ? ['warn', 'Strained', 'People will lean in and turn the volume up, then down again for the explosion.'] : ['bad', 'Buried dialogue', 'This is the complaint that sends people to the subtitle button. Bring the dialogue up or the bed down.']
        };
      },
      note: 'A simplified model: it adds the stems as power and compares the dialogue with the rest. Real mixers also carve space with EQ, so music and voice can share a level without masking, and use the center speaker, which carries most dialogue in a cinema.'
    });
  };
})();
