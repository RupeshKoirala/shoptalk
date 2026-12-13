/* Day 38: name a house style from what you can see from the street. */
(function () {
  'use strict';
  var HF = window.HF;
  // signature: roof, stories, sym, porch; plus a date range and a one-line note
  var S = [
    ['Georgian or Colonial Revival', { roof: 'side', st: '2', sym: 'yes', porch: 'none' }, 'about 1700 to 1830, revived 1880 to 1955', 'Box shape, five windows across the top, centered door, often with a fanlight or pediment.'],
    ['Cape Cod', { roof: 'side', st: '1.5', sym: 'yes', porch: 'none' }, 'colonial New England, revived 1930s to 1950s', 'Steep side-gabled roof, central chimney or door, dormers lighting the half story.'],
    ['Dutch Colonial', { roof: 'gambrel', st: '1.5', sym: 'yes', porch: 'none' }, '1700s, revived 1900 to 1930', 'Barn-like gambrel roof gives a full upper floor under the roof.'],
    ['Second Empire', { roof: 'mansard', st: '2', sym: 'yes', porch: 'part' }, 'about 1855 to 1885', 'Steep mansard roof with dormers, named for Napoleon III\'s Paris.'],
    ['Queen Anne (Victorian)', { roof: 'front', st: '2', sym: 'no', porch: 'wrap' }, 'about 1880 to 1910', 'Asymmetric, with towers, bays, decorative shingles and a wraparound porch.'],
    ['Craftsman bungalow', { roof: 'front', st: '1.5', sym: 'no', porch: 'full' }, 'about 1905 to 1930', 'Low-pitched roof, deep eaves with exposed rafters, porch on tapered columns.'],
    ['Ranch', { roof: 'hip', st: '1', sym: 'no', porch: 'none' }, 'about 1935 to 1975', 'One long, low story, attached garage, picture window. The postwar suburban house.'],
    ['Split-level', { roof: 'hip', st: 'split', sym: 'no', porch: 'none' }, 'about 1955 to 1975', 'Floors offset by half a story, garage under the bedrooms.'],
    ['Modern or contemporary', { roof: 'flat', st: '2', sym: 'no', porch: 'none' }, 'about 1930 to now', 'Flat or shed roofs, large glass, no ornament.']
  ];
  var ROOF = [['side', 'Side gable (ridge parallel to street)'], ['front', 'Front gable (peak faces street)'], ['hip', 'Low hipped (slopes on all sides)'], ['gambrel', 'Gambrel (barn roof)'], ['mansard', 'Mansard (steep, almost vertical sides)'], ['flat', 'Flat or shed']];
  function house(s) {
    var W = 640, base = 190, w = s.st === '1' || s.st === 'split' ? 360 : 260, x = (W - w) / 2, h = s.st === '1' ? 70 : s.st === '1.5' ? 90 : 130, top = base - h, d = '';
    d += '<svg viewBox="0 0 640 230" class="sv" role="img"><title>A simple drawing of the house you described</title><rect class="sv-bg" width="640" height="230" rx="10"/><line class="sv-thin" x1="20" y1="' + base + '" x2="620" y2="' + base + '"/>';
    if (s.st === 'split') d += '<rect class="sv-soft" x="' + x + '" y="' + (base - 60) + '" width="' + (w * 0.45) + '" height="60"/><rect class="sv-soft" x="' + (x + w * 0.45) + '" y="' + (base - 95) + '" width="' + (w * 0.55) + '" height="95"/>';
    else d += '<rect class="sv-soft" x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '"/>';
    var t = s.st === 'split' ? base - 95 : top, r = s.roof, L = x - 14, R = x + w + 14;
    if (r === 'side') d += '<polygon class="sv-stage" points="' + L + ',' + t + ' ' + (x + 30) + ',' + (t - 55) + ' ' + (x + w - 30) + ',' + (t - 55) + ' ' + R + ',' + t + '"/>';
    if (r === 'front') d += '<polygon class="sv-stage" points="' + L + ',' + t + ' ' + (x + w / 2) + ',' + (t - 70) + ' ' + R + ',' + t + '"/>';
    if (r === 'hip') d += '<polygon class="sv-stage" points="' + (L - 8) + ',' + t + ' ' + (x + 60) + ',' + (t - 32) + ' ' + (x + w - 60) + ',' + (t - 32) + ' ' + (R + 8) + ',' + t + '"/>';
    if (r === 'gambrel') d += '<polygon class="sv-stage" points="' + L + ',' + t + ' ' + (x + 20) + ',' + (t - 45) + ' ' + (x + w / 2) + ',' + (t - 70) + ' ' + (x + w - 20) + ',' + (t - 45) + ' ' + R + ',' + t + '"/>';
    if (r === 'mansard') d += '<polygon class="sv-stage" points="' + L + ',' + t + ' ' + (x + 6) + ',' + (t - 50) + ' ' + (x + w - 6) + ',' + (t - 50) + ' ' + R + ',' + t + '"/>';
    if (r === 'flat') d += '<rect class="sv-stage" x="' + L + '" y="' + (t - 10) + '" width="' + (R - L) + '" height="10"/>';
    var n = s.sym === 'yes' ? 5 : 3, rows = s.st === '1' || s.st === 'split' ? [base - 50] : [top + 22, base - 50];
    if (s.roof === 'side' && s.st === '1.5') { d += '<rect class="sv-bg" x="' + (x + 60) + '" y="' + (t - 40) + '" width="26" height="26"/><rect class="sv-bg" x="' + (x + w - 86) + '" y="' + (t - 40) + '" width="26" height="26"/>'; rows = [base - 50]; }
    rows.forEach(function (y, ri) {
      for (var i = 0; i < n; i++) {
        var wx = s.sym === 'yes' ? x + w * (i + 0.5) / n - 12 : x + [0.12, 0.42, 0.75][i] * w;
        if (ri === rows.length - 1 && s.sym === 'yes' && i === 2) continue;
        d += '<rect class="sv-bg" x="' + wx + '" y="' + y + '" width="' + (s.roof === 'flat' ? 60 : 24) + '" height="32"/>';
      }
    });
    var dx = s.sym === 'yes' ? x + w / 2 - 14 : x + w * 0.28;
    d += '<rect class="sv-acc" x="' + dx + '" y="' + (base - 48) + '" width="28" height="48"/>';
    if (s.porch !== 'none') { var px = s.porch === 'part' ? dx - 40 : s.porch === 'wrap' ? x - 30 : x, pw = s.porch === 'part' ? 108 : s.porch === 'wrap' ? w * 0.8 + 30 : w; d += '<rect class="sv-stage" x="' + px + '" y="' + (base - 62) + '" width="' + pw + '" height="8"/>'; for (var c = 0; c <= 4; c++) d += '<line class="sv-line" x1="' + (px + 4 + c * (pw - 8) / 4) + '" y1="' + (base - 54) + '" x2="' + (px + 4 + c * (pw - 8) / 4) + '" y2="' + base + '"/>'; }
    return d + '</svg>';
  }
  HF.play['style'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'roof', label: 'Roof shape', opts: ROOF, v: 'side' },
        { k: 'st', label: 'Height', opts: [['1', 'One story'], ['1.5', 'One and a half (dormers)'], ['2', 'Two stories'], ['split', 'Split-level']], v: '2' },
        { k: 'sym', label: 'Front windows and door', opts: [['yes', 'Symmetric, door centered'], ['no', 'Asymmetric']], v: 'yes' },
        { k: 'porch', label: 'Porch', opts: [['none', 'None or a small stoop'], ['part', 'Small entry porch'], ['full', 'Full-width porch'], ['wrap', 'Wraparound porch']], v: 'none' }
      ],
      presets: [['Colonial', { roof: 'side', st: '2', sym: 'yes', porch: 'none' }], ['Bungalow', { roof: 'front', st: '1.5', sym: 'no', porch: 'full' }], ['Victorian', { roof: 'front', st: '2', sym: 'no', porch: 'wrap' }], ['Ranch', { roof: 'hip', st: '1', sym: 'no', porch: 'none' }]],
      calc: function (s) {
        var scored = S.map(function (x) { var m = 0; for (var k in x[1]) if (x[1][k] === s[k]) m += k === 'roof' ? 2 : 1; return [x, m]; }).sort(function (a, b) { return b[1] - a[1]; });
        var best = scored[0], st = best[0];
        return {
          draw: house(s),
          stats: [['Best match', st[0]], ['Built mostly', st[2]], ['Second guess', scored[1][0][0]]],
          bars: { title: 'How well each style matches (out of 5)', rows: scored.slice(0, 4).map(function (x, i) { return [x[0][0], x[1], i ? 'c4' : 'c1', x[1] + ' of 5']; }), max: 5 },
          verdict: best[1] >= 4 ? ['good', 'Textbook', st[3]] : ['warn', 'Mixed signals', 'Few houses are pure. Builders mixed features, and many newer houses borrow from several styles. ' + st[3]]
        };
      },
      note: 'Uses four clues only. Real identification also looks at windows, trim, materials, chimneys and the neighborhood\'s age, and many houses are remodeled or blend styles.'
    });
  };
})();
