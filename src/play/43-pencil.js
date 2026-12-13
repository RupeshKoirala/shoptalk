/* Day 34: pencil grades. Graphite and clay set darkness and hardness. */
(function () {
  'use strict';
  var HF = window.HF;
  var G = ['9H', '8H', '7H', '6H', '5H', '4H', '3H', '2H', 'H', 'F', 'HB', 'B', '2B', '3B', '4B', '5B', '6B', '7B', '8B', '9B'];
  HF.play['pencil'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'g', label: 'Grade', min: 0, max: G.length - 1, step: 1, v: 10, fmt: function (v) { return G[v]; } },
        { k: 'paper', label: 'Paper', opts: [['smooth', 'Smooth copy paper'], ['tooth', 'Drawing paper with tooth'], ['card', 'Bristol board']], v: 'smooth' },
        { k: 'press', label: 'Pressure', opts: [['light', 'Light'], ['normal', 'Normal'], ['heavy', 'Heavy']], v: 'normal' }
      ],
      presets: [['Drafting', { g: 7, paper: 'card', press: 'normal' }], ['Writing (No. 2)', { g: 10, paper: 'smooth', press: 'normal' }], ['Sketching shadows', { g: 15, paper: 'tooth', press: 'heavy' }], ['Technical, very hard', { g: 2, paper: 'card', press: 'light' }]],
      calc: function (s) {
        var graphite = 45 + s.g * 2.6, dark = Math.min(1, (0.15 + s.g / 19 * 0.85) * { light: 0.7, normal: 1, heavy: 1.25 }[s.press] * { smooth: 0.95, tooth: 1.1, card: 1 }[s.paper]);
        var tone = Math.round(235 - dark * 205), wear = 0.4 + s.g * 0.15;
        var d = '<svg viewBox="0 0 640 140" class="sv" role="img"><title>A line and a shaded patch drawn with this pencil</title><rect width="640" height="140" rx="10" fill="#f7f5ef"/>';
        d += '<path d="M30 70 C 120 20, 200 120, 300 60 S 420 30, 470 80" stroke="rgb(' + tone + ',' + tone + ',' + (tone + 4) + ')" stroke-width="' + (1.4 + s.g * 0.12) + '" fill="none" stroke-linecap="round"/>';
        for (var i = 0; i < 26; i++) d += '<line x1="' + (500 + i * 4) + '" y1="25" x2="' + (490 + i * 4) + '" y2="115" stroke="rgb(' + tone + ',' + tone + ',' + tone + ')" stroke-width="2.2" opacity="' + (0.5 + dark * 0.5) + '"/>';
        d += '</svg>';
        return {
          draw: d,
          stats: [['Core recipe', Math.round(graphite) + '% graphite, ' + Math.round(100 - graphite) + '% clay', 'plus wax'], ['Darkness', Math.round(dark * 100) + ' of 100'], ['How fast it wears down', wear < 1.2 ? 'slowly' : wear < 2.2 ? 'moderately' : 'quickly, needs frequent sharpening']],
          verdict: s.g <= 7 ? ['good', 'Hard (H)', 'Pale, precise lines that do not smudge: drafting, layout and fine detail.'] : s.g <= 11 ? ['good', 'Middle grades', 'HB, the American No. 2, balances darkness and point. It is what scanners for answer sheets were built around.'] : ['good', 'Soft (B)', 'Dark, smudgy and expressive: sketching and shading. Soft leads wear down fast.']
        };
      },
      note: 'The recipe is approximate. Each maker mixes graphite, clay and wax differently, so one brand\'s 2B can be another\'s 3B, and grades are not standardized between companies.'
    });
  };
})();
