// Thistledown Grove — render helpers: the canvas setup, shared drawing primitives (text, rounded
// boxes, wooden panels, buttons) and the registry of clickable regions the input layer hits-tests.
(function (G) {
  'use strict';
  var CFG = G.CFG, PAL = CFG.PAL;

  var FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

  var R = {
    FONT: FONT,
    regions: [],   // [{x,y,w,h,id,data}] rebuilt every frame from the drawn UI
    canvas: null,
    g: null,
    scale: 1,
  };

  function init(canvas) {
    R.canvas = canvas;
    var ctx = canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) throw new Error('Thistledown Grove needs a browser with canvas 2D support.');
    R.g = ctx;
    resize();
  }

  // Fixed 1280x800 logical canvas, scaled to fit the window (and sharpened by devicePixelRatio).
  function resize() {
    if (!R.canvas) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    R.canvas.width = CFG.WIDTH * dpr;
    R.canvas.height = CFG.HEIGHT * dpr;
    R.canvas.style.width = CFG.WIDTH + 'px';
    R.canvas.style.height = CFG.HEIGHT + 'px';
    R.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    R.scale = dpr;
  }

  function beginFrame() { R.regions.length = 0; }
  function region(x, y, w, h, id, data) { R.regions.push({ x: x, y: y, w: w, h: h, id: id, data: data }); }

  function hitTest(px, py) {
    for (var i = R.regions.length - 1; i >= 0; i -= 1) {
      var r = R.regions[i];
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return r;
    }
    return null;
  }

  // map a mouse event to logical canvas coordinates
  function toLogical(evt) {
    var rect = R.canvas.getBoundingClientRect();
    return {
      x: (evt.clientX - rect.left) * (CFG.WIDTH / rect.width),
      y: (evt.clientY - rect.top) * (CFG.HEIGHT / rect.height),
    };
  }

  // ---- primitives ----
  function text(g, str, x, y, opts) {
    opts = opts || {};
    g.font = (opts.weight || 'normal') + ' ' + (opts.size || 16) + 'px ' + FONT;
    g.fillStyle = opts.colour || PAL.ink;
    g.textAlign = opts.align || 'left';
    g.textBaseline = opts.baseline || 'alphabetic';
    if (opts.shadow) {
      g.fillStyle = 'rgba(74,52,33,0.18)';
      g.fillText(str, x + 1, y + 1);
      g.fillStyle = opts.colour || PAL.ink;
    }
    g.fillText(str, x, y);
    g.textAlign = 'left';
  }

  function roundRect(g, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.arcTo(x + w, y, x + w, y + h, rr);
    g.arcTo(x + w, y + h, x, y + h, rr);
    g.arcTo(x, y + h, x, y, rr);
    g.arcTo(x, y, x + w, y, rr);
    g.closePath();
  }

  // A parchment card with a soft shadow, used for every UI panel.
  function panel(g, x, y, w, h, title) {
    g.save();
    g.shadowColor = 'rgba(74,52,33,0.22)';
    g.shadowBlur = 10; g.shadowOffsetY = 3;
    g.fillStyle = PAL.white;
    roundRect(g, x, y, w, h, 12);
    g.fill();
    g.restore();
    g.strokeStyle = 'rgba(156,107,63,0.45)'; g.lineWidth = 2;
    roundRect(g, x, y, w, h, 12); g.stroke();
    if (title) {
      text(g, title, x + 14, y + 24, { size: 16, weight: 'bold', colour: PAL.ink });
      g.strokeStyle = 'rgba(156,107,63,0.3)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(x + 12, y + 32); g.lineTo(x + w - 12, y + 32); g.stroke();
    }
  }

  // A chunky wooden button. Returns nothing; registers a region when id is given.
  function button(g, x, y, w, h, label, opts) {
    opts = opts || {};
    var enabled = opts.enabled !== false;
    var base = enabled ? (opts.colour || PAL.wood) : '#b8a98f';
    g.save();
    // 3-D wood face: a darker lip under a lighter top
    g.fillStyle = shade(base, -0.28);
    roundRect(g, x, y + 3, w, h, 10); g.fill();
    g.fillStyle = enabled ? base : '#c9bca3';
    roundRect(g, x, y, w, h, 10); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.16)';
    roundRect(g, x + 3, y + 2, w - 6, (h / 2) - 3, 8); g.fill();
    g.restore();
    g.strokeStyle = shade(base, -0.4); g.lineWidth = 2;
    roundRect(g, x, y, w, h, 10); g.stroke();
    text(g, label, x + w / 2, y + h / 2 + 5, {
      size: opts.size || 15, weight: 'bold', align: 'center',
      colour: opts.textColour || PAL.white,
    });
    if (opts.sub) text(g, opts.sub, x + w / 2, y + h / 2 + 21, { size: 11, align: 'center', colour: 'rgba(255,255,255,0.85)' });
    if (opts.id) region(x, y, w, h, opts.id, opts.data);
  }

  // lighten (amt > 0) or darken (amt < 0) a hex colour
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, gg = (n >> 8) & 255, b = n & 255;
    function cl(v) { return Math.max(0, Math.min(255, Math.round(v))); }
    if (amt >= 0) { r += (255 - r) * amt; gg += (255 - gg) * amt; b += (255 - b) * amt; }
    else { r *= (1 + amt); gg *= (1 + amt); b *= (1 + amt); }
    return 'rgb(' + cl(r) + ',' + cl(gg) + ',' + cl(b) + ')';
  }

  // A meter (energy, water): a rounded track with a coloured fill and a label.
  function meter(g, x, y, w, h, value, max, colour, label) {
    g.fillStyle = 'rgba(74,52,33,0.16)';
    roundRect(g, x, y, w, h, h / 2); g.fill();
    var frac = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
    if (frac > 0) {
      g.fillStyle = colour;
      roundRect(g, x, y, Math.max(h, w * frac), h, h / 2); g.fill();
    }
    g.strokeStyle = 'rgba(74,52,33,0.35)'; g.lineWidth = 1.5;
    roundRect(g, x, y, w, h, h / 2); g.stroke();
    text(g, label, x + w / 2, y + h / 2 + 4, { size: 12, weight: 'bold', align: 'center', colour: PAL.white });
  }

  G.RENDER = {
    R: R,
    // Live canvas context. main.js reads RENDER.g directly, so expose the inner R.g here.
    get g() { return R.g; },
    init: init, resize: resize, beginFrame: beginFrame, region: region, hitTest: hitTest,
    toLogical: toLogical, text: text, roundRect: roundRect, panel: panel, button: button,
    shade: shade, meter: meter,
  };
})(window.G);
