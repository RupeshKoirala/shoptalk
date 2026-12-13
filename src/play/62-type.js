/* Day 53: set a paragraph. Typeface, size, leading and line length. */
(function () {
  'use strict';
  var HF = window.HF;
  var FACE = { serif: ['Serif (Georgia)', 'Georgia, "Times New Roman", serif'], sans: ['Sans serif (Helvetica, Arial)', 'Helvetica, Arial, sans-serif'], mono: ['Monospace (Courier)', '"Courier New", Courier, monospace'], disp: ['Display (Impact)', 'Impact, "Arial Black", sans-serif'] };
  var TXT = 'Typographers say good type is invisible. The reader should notice the words, not the letters. Line length, spacing and size do most of the work, long before anyone chooses a fashionable typeface.';
  HF.play['type'] = function (root) {
    var preview = HF.h('div', { cls: 'type-preview' });
    var b = HF.bench(root, {
      inputs: [
        { k: 'face', label: 'Typeface', opts: Object.keys(FACE).map(function (k) { return [k, FACE[k][0]]; }), v: 'serif' },
        { k: 'size', label: 'Size', min: 10, max: 28, step: 1, v: 17, fmt: function (v) { return v + ' px'; } },
        { k: 'lead', label: 'Line spacing (leading)', min: 1, max: 2.2, step: 0.05, v: 1.5, fmt: function (v) { return (+v).toFixed(2) + '×'; } },
        { k: 'meas', label: 'Line length (measure)', min: 20, max: 110, step: 5, v: 65, fmt: function (v) { return v + ' characters'; } },
        { k: 'just', label: 'Justified (straight right edge)', check: true, v: false }
      ],
      presets: [['Book page', { face: 'serif', size: 17, lead: 1.5, meas: 65, just: true }], ['Too wide', { face: 'sans', size: 14, lead: 1.15, meas: 110, just: false }], ['Too tight', { face: 'serif', size: 16, lead: 1, meas: 60, just: false }], ['Poster type for a paragraph', { face: 'disp', size: 18, lead: 1.2, meas: 40, just: true }]],
      calc: function (s) {
        preview.style.cssText = 'font-family:' + FACE[s.face][1] + ';font-size:' + s.size + 'px;line-height:' + s.lead + ';max-width:' + s.meas + 'ch;text-align:' + (s.just ? 'justify' : 'left') + ';padding:14px 16px;background:var(--surface);border:1px solid var(--line);border-radius:10px;margin:6px 0;overflow-wrap:anywhere';
        preview.textContent = TXT;
        var p = [];
        if (s.meas > 85) p.push('lines are long, so the eye loses its place returning to the next line');
        if (s.meas < 40) p.push('lines are short, so the eye jumps too often' + (s.just ? ' and justified spacing opens gaps' : ''));
        if (s.lead < 1.25) p.push('lines are crowded');
        if (s.lead > 1.9) p.push('lines drift apart');
        if (s.face === 'disp') p.push('a display face is made for headlines, not paragraphs');
        if (s.size < 14) p.push('the size is small for screen reading');
        return { stats: [['Measure', s.meas + ' characters', 'typographers aim for about 45 to 75'], ['Leading', (s.size * s.lead).toFixed(0) + ' px', 'baseline to baseline']], verdict: p.length ? ['warn', 'Harder to read', 'Here ' + p.join('; ') + '.'] : ['good', 'Comfortable', 'This is close to what book and web designers aim for.'] };
      },
      note: 'Uses fonts already on your device, so the faces are stand-ins. Readability also depends on contrast, the reader\'s eyes and the screen.'
    });
    root.insertBefore(preview, root.querySelector('.pg-out'));
    b.paint();
  };
})();
