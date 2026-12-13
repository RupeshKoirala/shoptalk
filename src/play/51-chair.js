/* Day 42: date a chair from its legs, back, wood and ornament. */
(function () {
  'use strict';
  var HF = window.HF;
  var S = [
    ['Queen Anne', { legs: 'cabriole', back: 'splat', wood: 'walnut', orn: 'little' }, 'about 1720 to 1760', 'Curving cabriole legs on pad feet and a solid vase-shaped splat.'],
    ['Chippendale', { legs: 'claw', back: 'pierced', wood: 'mahogany', orn: 'carved' }, 'about 1750 to 1790', 'Ball-and-claw feet, a pierced splat and crisp carving, usually in mahogany.'],
    ['Federal (Hepplewhite and Sheraton)', { legs: 'taper', back: 'shield', wood: 'mahogany', orn: 'inlay' }, 'about 1785 to 1820', 'Straight tapered legs, shield or square backs, and light-colored inlay.'],
    ['Windsor', { legs: 'turned', back: 'spindle', wood: 'mixed', orn: 'none' }, 'about 1730 to 1830, made ever since', 'A carved plank seat with turned legs and spindles socketed into it, often painted.'],
    ['Shaker', { legs: 'turned', back: 'ladder', wood: 'maple', orn: 'none' }, 'about 1820 to 1900', 'Light, plain ladder-back chairs with woven seats. Usefulness as beauty.'],
    ['Arts and Crafts (Mission)', { legs: 'square', back: 'slat', wood: 'oak', orn: 'none' }, 'about 1895 to 1920', 'Heavy square legs, vertical slats and quartersawn oak with visible joinery.'],
    ['Modernist (Bauhaus)', { legs: 'steel', back: 'upholstered', wood: 'none', orn: 'none' }, 'about 1925 to 1940', 'Bent tubular steel with leather or cane, made to look machine-made.'],
    ['Mid-century modern', { legs: 'splay', back: 'shell', wood: 'teak', orn: 'none' }, 'about 1945 to 1970', 'Molded plywood or fiberglass shells, splayed tapered legs, walnut and teak.']
  ];
  HF.play['chair'] = function (root) {
    HF.bench(root, {
      inputs: [
        { k: 'legs', label: 'Legs', opts: [['cabriole', 'S-curved (cabriole), pad feet'], ['claw', 'S-curved, ball-and-claw feet'], ['taper', 'Straight, square and tapering'], ['turned', 'Turned on a lathe, round'], ['square', 'Straight and square, heavy'], ['splay', 'Thin, tapered and angled outward'], ['steel', 'Bent steel tube']], v: 'claw' },
        { k: 'back', label: 'Back', opts: [['splat', 'Solid vase-shaped splat'], ['pierced', 'Pierced, carved splat'], ['shield', 'Shield-shaped frame'], ['spindle', 'Many thin spindles'], ['ladder', 'Horizontal slats (ladder)'], ['slat', 'Vertical slats'], ['shell', 'One molded shell'], ['upholstered', 'Leather or fabric panel']], v: 'pierced' },
        { k: 'wood', label: 'Material', opts: [['mahogany', 'Mahogany'], ['walnut', 'Walnut'], ['maple', 'Maple or cherry, plain'], ['oak', 'Oak, prominent ray fleck'], ['teak', 'Teak or walnut plywood'], ['mixed', 'Mixed woods, painted'], ['none', 'Steel or plastic']], v: 'mahogany' },
        { k: 'orn', label: 'Ornament', opts: [['carved', 'Deep carving'], ['inlay', 'Inlaid bands or shapes'], ['little', 'A little shaping'], ['none', 'None']], v: 'carved' }
      ],
      presets: [['Chippendale side chair', { legs: 'claw', back: 'pierced', wood: 'mahogany', orn: 'carved' }], ['Shaker ladder-back', { legs: 'turned', back: 'ladder', wood: 'maple', orn: 'none' }], ['Molded shell chair', { legs: 'splay', back: 'shell', wood: 'teak', orn: 'none' }], ['Mission armchair', { legs: 'square', back: 'slat', wood: 'oak', orn: 'none' }]],
      calc: function (s) {
        var sc = S.map(function (x) { var m = 0; for (var k in x[1]) if (x[1][k] === s[k]) m += k === 'legs' || k === 'back' ? 2 : 1; return [x, m]; }).sort(function (a, b) { return b[1] - a[1]; }), b = sc[0];
        return {
          stats: [['Style', b[0][0]], ['Period', b[0][2]], ['Runner-up', sc[1][0][0]]],
          bars: { title: 'Match (out of 6)', rows: sc.slice(0, 4).map(function (x, i) { return [x[0][0], x[1], i ? 'c4' : 'c1', x[1] + ' of 6']; }), max: 6 },
          verdict: b[1] >= 5 ? ['good', 'Classic', b[0][3] + ' Remember that a style can be reproduced long after its period: check tool marks, wear and construction to date the object itself.'] : ['warn', 'A blend', 'Mixed features suggest a later revival, a country maker or a reproduction. ' + b[0][3]]
        };
      },
      note: 'Style is not age. Every style here has been copied for a century or more. Dating a real piece needs construction evidence: saw marks, nails and screws, joinery, wear and finish.'
    });
  };
})();
