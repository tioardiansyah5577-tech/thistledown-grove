// Thistledown Grove — ui.js draws everything around the beds: the header (day, season, gold,
// energy, water), the season's calendar, the seed pouch with the seed cart, the harvest basket,
// the tool bar with the watering can, and the end-of-day summary.
(function (G) {
  'use strict';
  var CFG = G.CFG, PAL = CFG.PAL, C = G.CROPS, CAL = G.CALENDAR, R = G.RENDER;
  var TOOLS = CFG.TOOLS;

  // ---------------------------------------------------------------- header
  function drawHeader(g, world) {
    g.fillStyle = 'rgba(255,253,246,0.92)';
    R.roundRect(g, 16, 14, CFG.WIDTH - 32, CFG.HEAD_H - 22, 14); g.fill();
    g.strokeStyle = 'rgba(156,107,63,0.5)'; g.lineWidth = 2;
    R.roundRect(g, 16, 14, CFG.WIDTH - 32, CFG.HEAD_H - 22, 14); g.stroke();

    // name + season badge
    R.text(g, 'Thistledown Grove', 34, 44, { size: 24, weight: 'bold', colour: PAL.woodDark });
    var season = CAL.seasonOf(world.day);
    g.fillStyle = season.colour;
    R.roundRect(g, 34, 54, 150, 24, 12); g.fill();
    R.text(g, season.name + ' · Year ' + CAL.yearOf(world.day), 109, 70, { size: 13, weight: 'bold', align: 'center', colour: PAL.ink });
    R.text(g, CAL.label(world.day) + '   ·   ' + world.weather, 196, 70, { size: 14, colour: PAL.inkSoft });

    // right-hand resources
    var rx = CFG.WIDTH - 34;
    R.meter(g, rx - 360, 30, 200, 18, world.energy, CFG.RULES.energyMax, PAL.leaf, 'Energy ' + world.energy + '/' + CFG.RULES.energyMax);
    drawCanIcon(g, rx - 360, 56, 20);
    R.meter(g, rx - 336, 58, 176, 16, world.water, CFG.RULES.waterMax, PAL.water, 'Water ' + world.water + '/' + CFG.RULES.waterMax);
    // gold purse
    coin(g, rx - 120, 30, 20);
    R.text(g, String(world.gold), rx - 92, 48, { size: 22, weight: 'bold', colour: PAL.ink });
    R.text(g, 'gold', rx - 92 + String(world.gold).length * 13 + 4, 46, { size: 12, colour: PAL.inkSoft });
  }

  function coin(g, x, y, r) {
    g.fillStyle = PAL.gold;
    g.beginPath(); g.arc(x + r / 2, y + r / 2, r / 2, 0, Math.PI * 2); g.fill();
    g.strokeStyle = R.shade(PAL.gold, -0.3); g.lineWidth = 1.5; g.stroke();
    g.fillStyle = PAL.goldLight;
    g.beginPath(); g.arc(x + r / 2 - 1.5, y + r / 2 - 1.5, r / 5, 0, Math.PI * 2); g.fill();
  }

  // A small watering-can glyph used in the header and the tool bar.
  function drawCanIcon(g, x, y, s, colour) {
    g.save(); g.translate(x, y); g.scale(s / 24, s / 24);
    var col = colour || PAL.water;
    g.fillStyle = col;
    // body
    R.roundRect(g, 3, 9, 13, 11, 3); g.fill();
    // spout
    g.beginPath(); g.moveTo(15, 12); g.lineTo(23, 6); g.lineTo(24, 9); g.lineTo(17, 16); g.closePath(); g.fill();
    // rose
    g.beginPath(); g.arc(23.5, 7, 2.6, 0, Math.PI * 2); g.fill();
    // handle
    g.strokeStyle = col; g.lineWidth = 2.4;
    g.beginPath(); g.arc(7, 9, 4.5, Math.PI, 0); g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- the season's calendar
  function drawCalendar(g, world) {
    var x = CFG.SIDE_X, y = CFG.CAL_Y, w = CFG.SIDE_W, h = CFG.CAL_H;
    R.panel(g, x, y, w, h, "This Season's Calendar");
    var season = CAL.seasonOf(world.day);
    var sIdx = CAL.seasonIndex(world.day);
    var total = CAL.totalDays();
    var todayAbs = (world.day - 1) % total;
    var seasonStart = sIdx * CAL.DAYS;

    // season strip across the top
    var stripY = y + 40, cellW = (w - 28) / total;
    CAL.SEASONS.forEach(function (s, i) {
      for (var d = 0; d < CAL.DAYS; d += 1) {
        var abs = i * CAL.DAYS + d;
        var cx = x + 14 + abs * cellW;
        g.fillStyle = s.colour;
        g.globalAlpha = i === sIdx ? 1 : 0.35;
        g.fillRect(cx + 0.5, stripY, cellW - 1, 14);
        g.globalAlpha = 1;
      }
    });
    g.strokeStyle = 'rgba(74,52,33,0.3)'; g.lineWidth = 1;
    g.strokeRect(x + 14, stripY, w - 28, 14);
    // marker for today
    var mx = x + 14 + todayAbs * cellW + cellW / 2;
    g.fillStyle = PAL.ink;
    g.beginPath(); g.moveTo(mx - 5, stripY - 2); g.lineTo(mx + 5, stripY - 2); g.lineTo(mx, stripY + 6); g.closePath(); g.fill();

    // day cells: 7 across, numbered, with the season's name under each row group
    var gridY = stripY + 22;
    var cw = (w - 28) / CAL.DAYS;
    for (var d = 0; d < CAL.DAYS; d += 1) {
      var cx = x + 14 + d * cw;
      var isToday = d === CAL.dayOfSeason(world.day) - 1;
      var isPast = d < CAL.dayOfSeason(world.day) - 1;
      g.fillStyle = isToday ? PAL.gold : isPast ? 'rgba(74,52,33,0.08)' : PAL.white;
      R.roundRect(g, cx + 2, gridY, cw - 4, 36, 7); g.fill();
      g.strokeStyle = isToday ? R.shade(PAL.gold, -0.35) : 'rgba(156,107,63,0.35)';
      g.lineWidth = isToday ? 2.5 : 1.5;
      R.roundRect(g, cx + 2, gridY, cw - 4, 36, 7); g.stroke();
      R.text(g, String(d + 1), cx + cw / 2, gridY + 18, {
        size: 15, weight: 'bold', align: 'center', colour: isToday ? PAL.white : PAL.ink,
      });
      // a leaf mark on days that are a favoured season change
      if (isPast) {
        g.strokeStyle = 'rgba(79,158,63,0.6)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx + cw / 2 - 5, gridY + 25); g.lineTo(cx + cw / 2 - 1, gridY + 29); g.lineTo(cx + cw / 2 + 5, gridY + 22); g.stroke();
      }
    }
    // season legend with today's season highlighted
    var ly = gridY + 44;
    CAL.SEASONS.forEach(function (s, i) {
      var lx = x + 16 + i * ((w - 32) / 4);
      var active = i === sIdx;
      g.fillStyle = active ? s.colour : 'rgba(74,52,33,0.12)';
      R.roundRect(g, lx, ly, (w - 32) / 4 - 8, 26, 8); g.fill();
      R.text(g, s.name, lx + ((w - 32) / 4 - 8) / 2, ly + 17, {
        size: 13, weight: active ? 'bold' : 'normal', align: 'center',
        colour: active ? PAL.ink : PAL.inkSoft,
      });
    });
    R.text(g, season.blurb, x + w / 2, y + h - 9, { size: 12, align: 'center', colour: PAL.inkSoft });
  }

  // ---------------------------------------------------------------- seed pouch + seed cart
  function drawSeeds(g, world) {
    var x = CFG.SIDE_X, y = CFG.SEED_Y, w = CFG.SIDE_W, h = CFG.SEED_H;
    R.panel(g, x, y, w, h, 'Seed Pouch');
    R.text(g, 'click a seed to hold it', x + w - 14, y + 24, { size: 11, align: 'right', colour: PAL.inkSoft });
    var rowH = 38, top = y + 36;
    C.LIST.forEach(function (crop, i) {
      var ry = top + i * rowH;
      var selected = world.selectedSeed === i && world.tool === 'seeds';
      if (selected) {
        g.fillStyle = 'rgba(224,169,46,0.18)';
        R.roundRect(g, x + 8, ry, w - 16, rowH - 4, 8); g.fill();
        g.strokeStyle = PAL.gold; g.lineWidth = 2;
        R.roundRect(g, x + 8, ry, w - 16, rowH - 4, 8); g.stroke();
      }
      // seed packet swatch in the crop's hue
      g.fillStyle = crop.hue;
      R.roundRect(g, x + 16, ry + 6, 26, 26, 6); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.55)';
      g.beginPath(); g.ellipse(x + 29, ry + 19, 5, 7, 0, 0, Math.PI * 2); g.fill();
      // name + count on the first line, with the season word beside the count
      R.text(g, crop.name, x + 52, ry + 15, { size: 14, weight: 'bold', colour: PAL.ink });
      var countText = '×' + world.inv.seeds[crop.id];
      R.text(g, countText, x + 138, ry + 15, { size: 14, colour: PAL.inkSoft });
      var season = CAL.SEASONS.filter(function (s) { return s.id === crop.season; })[0];
      R.text(g, crop.season, x + 180, ry + 15, { size: 11, colour: season.colour === PAL.spring ? PAL.grassDark : season.colour });
      // short note on the second line
      R.text(g, crop.note, x + 52, ry + 29, { size: 10, colour: PAL.inkSoft });
      // buy-one-seed button
      var bx = x + w - 14 - 56;
      R.button(g, bx, ry + 8, 56, 22, 'Buy ' + crop.seedCost + 'g', {
        size: 10, enabled: world.gold >= crop.seedCost, id: 'buySeed', data: { index: i },
      });
    });
  }

  // ---------------------------------------------------------------- harvest basket
  function drawBasket(g, world) {
    var x = CFG.SIDE_X, y = CFG.BASKET_Y, w = CFG.SIDE_W, h = CFG.BASKET_H;
    R.panel(g, x, y, w, h, 'Harvest Basket');
    var total = world.inv.basketTotal();
    var value = world.inv.basketValue();
    R.text(g, total === 0 ? 'nothing gathered yet' : total + ' crop' + (total === 1 ? '' : 's') + ' · worth ' + value + 'g',
      x + w - 14, y + 24, { size: 11, align: 'right', colour: PAL.inkSoft });
    var top = y + 42;
    var count = 0;
    C.LIST.forEach(function (crop, i) {
      var n = world.inv.basket[crop.id];
      if (n <= 0) return;
      var ry = top + count * 30;
      C.drawIcon(g, crop, x + 14, ry - 4, 26);
      R.text(g, crop.name, x + 46, ry + 12, { size: 13, weight: 'bold', colour: PAL.ink });
      R.text(g, '×' + n, x + 150, ry + 12, { size: 13, colour: PAL.inkSoft });
      R.text(g, (n * crop.value) + 'g', x + 200, ry + 12, { size: 13, colour: PAL.gold, weight: 'bold' });
      count += 1;
    });
    if (count === 0) {
      R.text(g, 'Harvest ripe crops with the basket (3).', x + 18, top + 22, { size: 12, colour: PAL.inkSoft });
    }
    // sell-all button, always visible
    R.button(g, x + w - 150, y + h - 44, 136, 32, 'Sell all for ' + value + 'g', {
      size: 12, enabled: total > 0, id: 'sellAll', colour: PAL.gold, textColour: PAL.ink,
    });
  }

  // ---------------------------------------------------------------- tool bar
  function drawToolbar(g, world) {
    var y = CFG.TOOL_Y, x = 16, w = CFG.WIDTH - 32, h = CFG.TOOL_H;
    g.fillStyle = 'rgba(255,253,246,0.92)';
    R.roundRect(g, x, y, w, h, 14); g.fill();
    g.strokeStyle = 'rgba(156,107,63,0.5)'; g.lineWidth = 2;
    R.roundRect(g, x, y, w, h, 14); g.stroke();

    R.text(g, 'Tools', x + 16, y + 22, { size: 13, weight: 'bold', colour: PAL.inkSoft });
    var tw = 120, th = 64, gap = 12, tx = x + 16, ty = y + 30;
    TOOLS.forEach(function (tool, i) {
      var sel = world.tool === tool.id;
      R.button(g, tx + i * (tw + gap), ty, tw, th, '', {
        colour: sel ? PAL.woodDark : PAL.wood, id: 'tool', data: { id: tool.id },
      });
      var bx = tx + i * (tw + gap);
      // tool glyph
      if (tool.id === 'can') drawCanIcon(g, bx + tw / 2 - 14, ty + 8, 28);
      else if (tool.id === 'seeds') seedBag(g, bx + tw / 2 - 12, ty + 8, 24);
      else if (tool.id === 'basket') basket(g, bx + tw / 2 - 14, ty + 8, 28);
      else sickle(g, bx + tw / 2 - 14, ty + 8, 28);
      R.text(g, tool.name.split(' ')[0], bx + tw / 2, ty + 46, { size: 13, weight: 'bold', align: 'center', colour: PAL.white });
      R.text(g, '[' + tool.key + ']', bx + tw / 2, ty + 59, { size: 10, align: 'center', colour: 'rgba(255,255,255,0.8)' });
    });

    // held seed indicator beside the tools
    var sx = tx + 4 * (tw + gap) + 8;
    var crop = C.LIST[world.selectedSeed];
    g.fillStyle = 'rgba(74,52,33,0.08)';
    R.roundRect(g, sx, ty, 176, th, 10); g.fill();
    g.fillStyle = crop.hue;
    R.roundRect(g, sx + 10, ty + 12, 40, 40, 8); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(sx + 30, ty + 32, 8, 11, 0, 0, Math.PI * 2); g.fill();
    R.text(g, 'Holding', sx + 60, ty + 20, { size: 10, colour: PAL.inkSoft });
    R.text(g, crop.name + ' seed', sx + 60, ty + 36, { size: 13, weight: 'bold', colour: PAL.ink });
    R.text(g, '×' + world.inv.seeds[crop.id] + '  ·  Q/E to switch', sx + 60, ty + 52, { size: 10, colour: PAL.inkSoft });

    // action buttons on the right
    var ax = x + w - 16;
    R.button(g, ax - 150, ty, 150, 30, 'Refill can (F)', { size: 12, id: 'refill', colour: PAL.water });
    R.button(g, ax - 150, ty + 34, 150, 30, 'End day (R)', { size: 12, id: 'endDay', colour: PAL.woodDark });

    // message log / hint line along the bottom
    var ly = y + h - 26;
    g.fillStyle = 'rgba(74,52,33,0.07)';
    R.roundRect(g, x + 16, ly - 16, w - 32, 22, 6); g.fill();
    var msg = world.log[0] || '';
    R.text(g, msg, x + 26, ly, { size: 12, colour: PAL.ink });
    R.text(g, 'Arrows/WASD move · Space uses tool · 1-4 tools · Q/E seeds', x + w - 26, ly, { size: 11, align: 'right', colour: PAL.inkSoft });
  }

  function seedBag(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s / 24, s / 24);
    g.fillStyle = '#c4925c';
    g.beginPath();
    g.moveTo(4, 8); g.quadraticCurveTo(2, 20, 7, 22); g.lineTo(17, 22); g.quadraticCurveTo(22, 20, 20, 8);
    g.quadraticCurveTo(12, 4, 4, 8); g.closePath(); g.fill();
    g.strokeStyle = '#6e4a2a'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(6, 8); g.quadraticCurveTo(12, 2, 18, 8); g.stroke();
    g.fillStyle = '#f6c945';
    g.beginPath(); g.arc(9, 15, 2.2, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(15, 17, 2.2, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function basket(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s / 28, s / 28);
    g.fillStyle = '#b07a3c';
    g.beginPath();
    g.moveTo(3, 10); g.lineTo(25, 10); g.lineTo(21, 26); g.lineTo(7, 26); g.closePath(); g.fill();
    g.strokeStyle = '#6e4a2a'; g.lineWidth = 1.6;
    for (var i = 1; i < 4; i += 1) { g.beginPath(); g.moveTo(3 + i * 5.5, 10); g.lineTo(4.5 + i * 4.6, 26); g.stroke(); }
    g.beginPath(); g.arc(14, 10, 9, Math.PI, 0); g.stroke();
    g.fillStyle = '#e2533f';
    g.beginPath(); g.arc(10, 9, 3, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f6c945';
    g.beginPath(); g.arc(17, 9, 3, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  function sickle(g, x, y, s) {
    g.save(); g.translate(x, y); g.scale(s / 28, s / 28);
    g.strokeStyle = '#8a8f98'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(14, 14, 10, Math.PI * 0.95, Math.PI * 1.85); g.stroke();
    g.strokeStyle = '#6e4a2a'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(5, 16); g.lineTo(3, 25); g.stroke();
    g.restore();
  }

  // ---------------------------------------------------------------- end-of-day summary
  function drawSummary(g, world) {
    if (!world.over) return;
    g.fillStyle = 'rgba(74,52,33,0.45)';
    g.fillRect(0, 0, CFG.WIDTH, CFG.HEIGHT);
    var w = 560, h = 320;
    var x = (CFG.WIDTH - w) / 2, y = (CFG.HEIGHT - h) / 2;
    g.save();
    g.shadowColor = 'rgba(0,0,0,0.35)'; g.shadowBlur = 24;
    g.fillStyle = PAL.parchment;
    R.roundRect(g, x, y, w, h, 18); g.fill();
    g.restore();
    g.strokeStyle = PAL.wood; g.lineWidth = 3;
    R.roundRect(g, x, y, w, h, 18); g.stroke();
    R.text(g, 'The Grove at Night', x + w / 2, y + 46, { size: 26, weight: 'bold', align: 'center', colour: PAL.woodDark });
    // moon
    g.fillStyle = '#f6f1d0';
    g.beginPath(); g.arc(x + w - 54, y + 40, 18, 0, Math.PI * 2); g.fill();
    g.fillStyle = PAL.parchment;
    g.beginPath(); g.arc(x + w - 46, y + 36, 15, 0, Math.PI * 2); g.fill();

    world.overText.forEach(function (line, i) {
      R.text(g, line, x + 34, y + 88 + i * 26, { size: 15, colour: PAL.ink });
    });
    R.button(g, x + w / 2 - 90, y + h - 54, 180, 38, 'Begin the day (R)', {
      size: 15, id: 'closeSummary', colour: PAL.leaf,
    });
  }

  G.UI = {
    drawHeader: drawHeader, drawCalendar: drawCalendar, drawSeeds: drawSeeds,
    drawBasket: drawBasket, drawToolbar: drawToolbar, drawSummary: drawSummary,
  };
})(window.G);
