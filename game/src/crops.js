// Thistledown Grove — crop definitions and the hand-drawn canvas art for every plant at every
// stage. Four original crops, each with four visible stages (seed, sprout, growing, mature) and a
// season it favours. All art is drawn with canvas paths here — no image files, no copied sprites.
(function (G) {
  'use strict';
  var PAL = G.CFG.PAL;

  // stage indices shared by world, render and shots
  var SEED = 0, SPROUT = 1, GROWING = 2, MATURE = 3;

  // Each crop: id, name, colour accent, days to mature (growth ticks), favoured season,
  // seed cost, sell value, and a one-line note for the seed inventory.
  var CROPS = [
    {
      id: 'sunpetal', name: 'Sunpetal', season: 'spring',
      days: 3, seedCost: 3, value: 9, hue: '#f6c945',
      note: 'Cheerful and quick. Loves spring showers.',
    },
    {
      id: 'moonroot', name: 'Moonroot', season: 'autumn',
      days: 4, seedCost: 5, value: 16, hue: '#c9a7e8',
      note: 'A pale taproot. Sweetest after cool nights.',
    },
    {
      id: 'emberberry', name: 'Emberberry', season: 'summer',
      days: 5, seedCost: 7, value: 24, hue: '#e2533f',
      note: 'Fiery fruit. Thrives in the summer heat.',
    },
    {
      id: 'frostleaf', name: 'Frostleaf', season: 'winter',
      days: 4, seedCost: 4, value: 13, hue: '#7fc7d8',
      note: 'Hardy greens. The only crop that minds no frost.',
    },
  ];

  function byId(id) {
    for (var i = 0; i < CROPS.length; i += 1) if (CROPS[i].id === id) return CROPS[i];
    return null;
  }
  function indexOf(id) {
    for (var i = 0; i < CROPS.length; i += 1) if (CROPS[i].id === id) return i;
    return -1;
  }
  var STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ready'];

  // ---------------------------------------------------------------- art helpers
  function ctxOf(g) { return g; }

  // A mound of tilled soil with a planted seed — stage 0.
  function drawSeed(g, cx, cy, hue) {
    g.fillStyle = PAL.soilDark;
    g.beginPath(); g.ellipse(cx, cy + 6, 13, 5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = hue;
    g.beginPath(); g.ellipse(cx, cy + 1, 5, 6.5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath(); g.ellipse(cx - 1.6, cy - 1.5, 1.7, 2.6, 0, 0, Math.PI * 2); g.fill();
  }

  // A tiny stem with two seed leaves — stage 1.
  function drawSprout(g, cx, cy, hue) {
    stem(g, cx, cy, 20, 2.4, PAL.leaf);
    leaf(g, cx - 1, cy - 10, -1, 11, PAL.leafLight);
    leaf(g, cx + 1, cy - 12, 1, 11, PAL.leafLight);
    g.fillStyle = hue;
    g.beginPath(); g.arc(cx, cy - 21, 3, 0, Math.PI * 2); g.fill();
  }

  // A leafy, mid-grown plant — stage 2.
  function drawGrowing(g, cx, cy, hue) {
    stem(g, cx, cy, 40, 3.4, '#4c8a37');
    leaf(g, cx - 3, cy - 18, -1.25, 17, PAL.leaf);
    leaf(g, cx + 3, cy - 24, 1.25, 17, PAL.leaf);
    leaf(g, cx - 2, cy - 33, -0.5, 13, PAL.leafLight);
    bud(g, cx, cy - 44, hue, 7);
  }

  // The finished plant — stage 3, recognisable per crop.
  function drawMature(g, cx, cy, crop) {
    var hue = crop.hue;
    if (crop.id === 'sunpetal') {
      stem(g, cx, cy, 54, 4, '#4c8a37');
      leaf(g, cx - 3, cy - 24, -1.3, 18, PAL.leaf);
      leaf(g, cx + 3, cy - 32, 1.3, 18, PAL.leaf);
      flower(g, cx, cy - 56, hue, '#f9e07a', 9, 12);
    } else if (crop.id === 'moonroot') {
      // pale root shoulders above the soil with feathery silver tops
      g.fillStyle = hue;
      g.beginPath();
      g.moveTo(cx - 13, cy + 8); g.quadraticCurveTo(cx - 9, cy - 14, cx, cy - 16);
      g.quadraticCurveTo(cx + 9, cy - 14, cx + 13, cy + 8); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(cx, cy - 14); g.lineTo(cx, cy + 6); g.stroke();
      for (var i = -2; i <= 2; i += 1) feather(g, cx + i * 5, cy - 26 - Math.abs(i) * -2, hue);
    } else if (crop.id === 'emberberry') {
      // a bush studded with red berries
      g.fillStyle = '#3f7d31';
      bush(g, cx, cy - 22, 30, 30);
      g.fillStyle = '#356d2a';
      bush(g, cx - 14, cy - 14, 18, 18);
      bush(g, cx + 14, cy - 16, 18, 18);
      berry(g, cx - 10, cy - 26, hue);
      berry(g, cx + 8, cy - 32, hue);
      berry(g, cx + 2, cy - 16, hue);
      berry(g, cx - 16, cy - 12, hue);
      berry(g, cx + 16, cy - 12, hue);
    } else { // frostleaf: a rosette of icy blue-green leaves
      for (var k = 0; k < 6; k += 1) {
        var a = -Math.PI / 2 + (k - 2.5) * 0.5;
        frostBlade(g, cx, cy, a, 40 - Math.abs(k - 2.5) * 6, k % 2 ? '#7fc7d8' : '#a8e0ea');
      }
      g.fillStyle = '#e8fbff';
      g.beginPath(); g.arc(cx, cy - 4, 4, 0, Math.PI * 2); g.fill();
    }
  }

  // ---- small shape primitives ----
  function stem(g, cx, cy, len, w, colour) {
    g.strokeStyle = colour; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy + 2); g.quadraticCurveTo(cx + 2, cy - len / 2, cx, cy - len); g.stroke();
  }
  function leaf(g, x, y, dir, len, colour) {
    g.fillStyle = colour;
    g.save(); g.translate(x, y); g.rotate(dir * 0.9);
    g.beginPath(); g.ellipse(dir * len * 0.5, 0, len * 0.55, len * 0.26, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function bud(g, cx, cy, hue, r) {
    g.fillStyle = hue;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.beginPath(); g.arc(cx - r * 0.3, cy - r * 0.3, r * 0.4, 0, Math.PI * 2); g.fill();
  }
  function flower(g, cx, cy, petal, centre, pr, count) {
    g.fillStyle = petal;
    for (var i = 0; i < count; i += 1) {
      var a = (i / count) * Math.PI * 2;
      g.beginPath();
      g.ellipse(cx + Math.cos(a) * pr * 0.9, cy + Math.sin(a) * pr * 0.9, pr * 0.55, pr * 0.3, a, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = centre;
    g.beginPath(); g.arc(cx, cy, pr * 0.55, 0, Math.PI * 2); g.fill();
  }
  function feather(g, x, y, hue) {
    g.strokeStyle = hue; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(x, y + 10); g.lineTo(x, y - 8); g.stroke();
  }
  function bush(g, cx, cy, rx, ry) {
    g.beginPath(); g.ellipse(cx, cy, rx * 0.6, ry * 0.6, 0, 0, Math.PI * 2); g.fill();
  }
  function berry(g, x, y, hue) {
    g.fillStyle = hue;
    g.beginPath(); g.arc(x, y, 5.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.4)';
    g.beginPath(); g.arc(x - 1.6, y - 1.8, 1.6, 0, Math.PI * 2); g.fill();
  }
  function frostBlade(g, cx, cy, angle, len, colour) {
    g.save(); g.translate(cx, cy); g.rotate(angle + Math.PI / 2);
    g.fillStyle = colour;
    g.beginPath();
    g.moveTo(-5, 0); g.quadraticCurveTo(-6, -len * 0.6, 0, -len);
    g.quadraticCurveTo(6, -len * 0.6, 5, 0); g.closePath(); g.fill();
    g.restore();
  }

  // Draw a crop at (cx, cy) = centre of its plot's soil top, for the given stage.
  function drawCrop(g, crop, stage, cx, cy, t) {
    var hue = crop.hue;
    if (stage === SEED) drawSeed(g, cx, cy, hue);
    else if (stage === SPROUT) drawSprout(g, cx, cy, hue);
    else if (stage === GROWING) drawGrowing(g, cx, cy, hue);
    else drawMature(g, cx, cy, crop);
    // a soft ready-glow pulse on ripe plants
    if (stage === MATURE) {
      var pulse = 0.5 + 0.5 * Math.sin((t || 0) * 3);
      g.strokeStyle = 'rgba(255,210,63,' + (0.25 + 0.35 * pulse).toFixed(3) + ')';
      g.lineWidth = 2;
      g.beginPath(); g.arc(cx, cy - 18, 30 + pulse * 3, 0, Math.PI * 2); g.stroke();
    }
  }

  // Small icon for inventories / toolbar (drawn into a box of side `s` at x,y).
  function drawIcon(g, crop, x, y, s) {
    g.save();
    g.translate(x + s / 2, y + s - 6);
    var k = s / 60;
    g.scale(k, k);
    drawMature(g, 0, 0, crop);
    g.restore();
  }

  G.CROPS = {
    LIST: CROPS, byId: byId, indexOf: indexOf,
    SEED: SEED, SPROUT: SPROUT, GROWING: GROWING, MATURE: MATURE,
    STAGE_NAMES: STAGE_NAMES,
    drawCrop: drawCrop, drawIcon: drawIcon,
  };
})(window.G);
