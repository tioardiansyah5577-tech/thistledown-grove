// Thistledown Grove — garden.js draws the raised beds: the wooden frame, each soil plot with its
// crop at whatever stage it has reached, watering sheen, the keyboard cursor, hover hints and the
// little particle bursts that make every action feel instant.
(function (G) {
  'use strict';
  var CFG = G.CFG, PAL = CFG.PAL, C = G.CROPS, R = G.RENDER;
  var PLOT = CFG.PLOT, GAP = CFG.PLOT_GAP;

  function plotOrigin(c, r) {
    return { x: CFG.GRID_X + c * (PLOT + GAP), y: CFG.GRID_Y + r * (PLOT + GAP) };
  }

  function drawBackground(g) {
    // sky-to-meadow wash behind everything
    var sky = g.createLinearGradient(0, 0, 0, CFG.HEIGHT);
    sky.addColorStop(0, '#cfe9f2');
    sky.addColorStop(0.42, '#e9f2d6');
    sky.addColorStop(1, '#dfe9bd');
    g.fillStyle = sky;
    g.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
    // soft distant hedge
    g.fillStyle = 'rgba(127,168,74,0.35)';
    g.beginPath();
    g.moveTo(0, 96);
    for (var x = 0; x <= CFG.WIDTH; x += 40) g.quadraticCurveTo(x + 20, 70 + ((x * 7) % 18), x + 40, 96);
    g.lineTo(CFG.WIDTH, 112); g.lineTo(0, 112); g.closePath(); g.fill();
    // a few drifting clouds
    g.fillStyle = 'rgba(255,255,255,0.75)';
    cloud(g, 180, 40, 1); cloud(g, 640, 30, 0.8); cloud(g, 1080, 46, 1.1);
  }

  function cloud(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath();
    g.arc(0, 0, 18, 0, Math.PI * 2);
    g.arc(20, -6, 22, 0, Math.PI * 2);
    g.arc(44, 2, 16, 0, Math.PI * 2);
    g.rect(-14, 0, 62, 16);
    g.fill();
    g.restore();
  }

  function drawBeds(g, world) {
    var bx = CFG.BED_X, by = CFG.BED_Y, bw = CFG.BED_W, bh = CFG.BED_H;
    // bed shadow
    g.fillStyle = 'rgba(74,52,33,0.2)';
    R.roundRect(g, bx + 4, by + 6, bw, bh, 16); g.fill();
    // wooden frame: planks
    g.fillStyle = PAL.wood;
    R.roundRect(g, bx, by, bw, bh, 16); g.fill();
    g.fillStyle = PAL.woodLight;
    R.roundRect(g, bx + 4, by + 4, bw - 8, bh - 8, 13); g.fill();
    // plank grain lines
    g.strokeStyle = 'rgba(110,74,42,0.35)'; g.lineWidth = 1.5;
    for (var i = 1; i < 6; i += 1) {
      g.beginPath();
      g.moveTo(bx + 10, by + i * (bh / 6)); g.lineTo(bx + bw - 10, by + i * (bh / 6));
      g.stroke();
    }
    // inner soil field
    g.fillStyle = PAL.grassDark;
    R.roundRect(g, bx + 12, by + 12, bw - 24, bh - 24, 10); g.fill();
    // corner posts
    [[bx + 2, by + 2], [bx + bw - 20, by + 2], [bx + 2, by + bh - 20], [bx + bw - 20, by + bh - 20]].forEach(function (p) {
      g.fillStyle = PAL.woodDark;
      R.roundRect(g, p[0], p[1], 18, 18, 5); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.12)';
      R.roundRect(g, p[0] + 3, p[1] + 3, 12, 6, 3); g.fill();
    });
  }

  function drawPlots(g, world) {
    for (var r = 0; r < CFG.ROWS; r += 1) {
      for (var c = 0; c < CFG.COLS; c += 1) {
        drawPlot(g, world, c, r);
      }
    }
  }

  function drawPlot(g, world, c, r) {
    var p = G.WORLD.plotAt(world, c, r);
    var o = plotOrigin(c, r);
    var x = o.x, y = o.y;
    // soil block with a 3-D lip
    g.fillStyle = 'rgba(74,52,33,0.25)';
    R.roundRect(g, x + 3, y + 4, PLOT, PLOT, 8); g.fill();
    g.fillStyle = p.watered ? PAL.soilWet : PAL.soil;
    R.roundRect(g, x, y, PLOT, PLOT, 8); g.fill();
    g.fillStyle = p.watered ? 'rgba(74,166,223,0.16)' : 'rgba(255,255,255,0.06)';
    R.roundRect(g, x, y, PLOT, PLOT, 8); g.fill();
    // tilled furrows
    g.strokeStyle = 'rgba(95,60,32,0.45)'; g.lineWidth = 2;
    for (var f = 1; f <= 3; f += 1) {
      g.beginPath(); g.moveTo(x + 10, y + PLOT - f * 14); g.lineTo(x + PLOT - 10, y + PLOT - f * 14); g.stroke();
    }
    g.strokeStyle = 'rgba(95,60,32,0.6)'; g.lineWidth = 2;
    R.roundRect(g, x, y, PLOT, PLOT, 8); g.stroke();

    // the plant itself, centred on the soil
    if (p.crop) {
      var cx = x + PLOT / 2, cy = y + PLOT - 20;
      if (p.withered) drawWithered(g, cx, cy);
      else C.drawCrop(g, p.crop, p.stage, cx, cy, world.t);
      // dryness cue: a drooping grey halo when thirsty
      if (!p.watered && !p.withered && p.stage > 0) {
        g.fillStyle = 'rgba(200,180,120,0.5)';
        g.beginPath(); g.arc(x + PLOT - 16, y + 16, 6, 0, Math.PI * 2); g.fill();
        R.text(g, '!', x + PLOT - 16, y + 20, { size: 12, weight: 'bold', align: 'center', colour: '#7a5c3c' });
      }
    } else {
      // empty plot: a faint dashed outline invites planting
      g.strokeStyle = 'rgba(255,253,246,0.5)'; g.lineWidth = 2;
      g.setLineDash([6, 6]);
      R.roundRect(g, x + 8, y + 8, PLOT - 16, PLOT - 16, 6); g.stroke();
      g.setLineDash([]);
    }

    // watered sheen droplets
    if (p.watered) {
      g.fillStyle = 'rgba(143,208,242,0.85)';
      [[14, 12], [PLOT - 18, 18], [20, PLOT - 22], [PLOT - 24, PLOT - 16]].forEach(function (d) {
        g.beginPath(); g.ellipse(x + d[0], y + d[1], 3, 4.5, 0, 0, Math.PI * 2); g.fill();
      });
    }

    // "ready" sparkle badge on ripe crops
    if (p.crop && !p.withered && p.stage === C.MATURE) {
      var bob = Math.sin(world.t * 3 + c + r) * 2;
      star(g, x + PLOT - 18, y + 18 + bob, 8, PAL.ready);
    }

    R.region(x, y, PLOT, PLOT, 'plot', { c: c, r: r });
  }

  function drawWithered(g, cx, cy) {
    g.strokeStyle = PAL.wither; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, cy + 4); g.lineTo(cx, cy - 22); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - 10); g.lineTo(cx - 12, cy - 2); g.stroke();
    g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx + 11, cy - 8); g.stroke();
    g.fillStyle = PAL.wither;
    g.beginPath(); g.arc(cx, cy - 24, 4, 0, Math.PI * 2); g.fill();
  }

  function star(g, x, y, s, colour) {
    g.fillStyle = colour;
    g.save(); g.translate(x, y);
    g.beginPath();
    for (var i = 0; i < 8; i += 1) {
      var a = (i / 8) * Math.PI * 2;
      var rad = i % 2 === 0 ? s : s * 0.45;
      g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    g.closePath(); g.fill();
    g.restore();
  }

  // keyboard cursor and mouse hover ring (drawn above the plots)
  function drawCursor(g, world) {
    var o = plotOrigin(world.cursor.c, world.cursor.r);
    var pulse = 0.5 + 0.5 * Math.sin(world.t * 5);
    g.save();
    g.strokeStyle = 'rgba(255,253,246,' + (0.75 + 0.25 * pulse).toFixed(3) + ')';
    g.lineWidth = 3;
    g.setLineDash([9, 6]);
    g.lineDashOffset = -world.t * 22;
    R.roundRect(g, o.x - 3, o.y - 3, PLOT + 6, PLOT + 6, 10); g.stroke();
    g.setLineDash([]);
    // corner ticks
    g.strokeStyle = PAL.gold;
    g.lineWidth = 4;
    corner(g, o.x - 5, o.y - 5, 1, 1); corner(g, o.x + PLOT + 5, o.y - 5, -1, 1);
    corner(g, o.x - 5, o.y + PLOT + 5, 1, -1); corner(g, o.x + PLOT + 5, o.y + PLOT + 5, -1, -1);
    g.restore();

    if (world.hover.c >= 0) {
      var h = plotOrigin(world.hover.c, world.hover.r);
      g.strokeStyle = 'rgba(255,253,246,0.8)'; g.lineWidth = 2;
      R.roundRect(g, h.x - 2, h.y - 2, PLOT + 4, PLOT + 4, 9); g.stroke();
    }
  }

  function corner(g, x, y, sx, sy) {
    g.beginPath();
    g.moveTo(x, y + sy * 14); g.lineTo(x, y); g.lineTo(x + sx * 14, y);
    g.stroke();
  }

  // The particles: water droplets, harvest sparkles, planting puffs, floating text.
  function drawEffects(g, world) {
    world.effects.forEach(function (e) {
      var a = Math.max(0, Math.min(1, e.life));
      if (e.kind === 'water') {
        for (var i = 0; i < 8; i += 1) {
          var ang = (i / 8) * Math.PI * 2 + e.seed * 6;
          var dist = (1 - a) * 26;
          g.fillStyle = 'rgba(74,163,223,' + (a * 0.9).toFixed(3) + ')';
          g.beginPath();
          g.ellipse(e.x + Math.cos(ang) * dist, e.y - 10 + Math.sin(ang) * dist * 0.6 - (1 - a) * 10, 3, 5, 0, 0, Math.PI * 2);
          g.fill();
        }
      } else if (e.kind === 'harvest') {
        for (var k = 0; k < 10; k += 1) {
          var a2 = (k / 10) * Math.PI * 2 + e.seed * 3;
          var d2 = (1 - a) * 30;
          g.fillStyle = k % 2 ? 'rgba(255,210,63,' + a.toFixed(3) + ')' : 'rgba(246,211,101,' + a.toFixed(3) + ')';
          g.beginPath(); g.arc(e.x + Math.cos(a2) * d2, e.y - 14 + Math.sin(a2) * d2 * 0.7, 3.5, 0, Math.PI * 2); g.fill();
        }
      } else if (e.kind === 'plant' || e.kind === 'clear') {
        for (var m = 0; m < 7; m += 1) {
          var a3 = (m / 7) * Math.PI * 2;
          var d3 = (1 - a) * 18;
          g.fillStyle = e.kind === 'plant' ? 'rgba(138,90,51,' + (a * 0.8).toFixed(3) + ')' : 'rgba(138,122,85,' + (a * 0.8).toFixed(3) + ')';
          g.beginPath(); g.arc(e.x + Math.cos(a3) * d3, e.y - 6 + Math.sin(a3) * d3 * 0.5, 3, 0, Math.PI * 2); g.fill();
        }
      }
      if (e.text) {
        var rise = (1 - a) * 26;
        g.save();
        g.globalAlpha = a;
        R.text(g, e.text, e.x, e.y - 34 - rise, { size: 16, weight: 'bold', align: 'center', colour: PAL.white });
        g.globalAlpha = 1;
        g.restore();
      }
    });
  }

  // Update particle lifetimes; called from the game loop.
  function updateEffects(world, dt) {
    for (var i = world.effects.length - 1; i >= 0; i -= 1) {
      world.effects[i].life -= dt * 1.6;
      if (world.effects[i].life <= 0) world.effects.splice(i, 1);
    }
  }

  G.GARDEN = {
    plotOrigin: plotOrigin,
    drawBackground: drawBackground,
    drawBeds: drawBeds,
    drawPlots: drawPlots,
    drawCursor: drawCursor,
    drawEffects: drawEffects,
    updateEffects: updateEffects,
  };
})(window.G);
