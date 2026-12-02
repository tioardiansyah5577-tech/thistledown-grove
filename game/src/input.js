// Thistledown Grove — input.js wires the keyboard and the mouse to the world's actions. Every key
// and click maps to one small named handler, so the two controls stay perfectly in step.
(function (G) {
  'use strict';
  var CFG = G.CFG, C = G.CROPS, R = G.RENDER, AUDIO = G.AUDIO, W = G.WORLD;
  var COLS = CFG.COLS, ROWS = CFG.ROWS;

  function feedback(world, result) {
    if (result.msg) W.say(world, result.msg);
    if (result.ok) AUDIO.play(result.kind || 'click');
    else AUDIO.play('deny');
  }

  function moveCursor(world, dc, dr) {
    world.cursor.c = Math.max(0, Math.min(COLS - 1, world.cursor.c + dc));
    world.cursor.r = Math.max(0, Math.min(ROWS - 1, world.cursor.r + dr));
  }

  function selectTool(world, id) {
    world.tool = id;
    AUDIO.play('click');
    var tool = CFG.TOOLS.filter(function (t) { return t.id === id; })[0];
    W.say(world, 'Holding the ' + tool.name + '.');
  }

  function cycleSeed(world, dir) {
    world.selectedSeed = (world.selectedSeed + dir + C.LIST.length) % C.LIST.length;
    if (world.tool !== 'seeds') world.tool = 'seeds';
    AUDIO.play('click');
    W.say(world, 'Holding ' + C.LIST[world.selectedSeed].name + ' seeds.');
  }

  // The keyboard's action key uses the held tool on the plot under the cursor.
  function actOnCursor(world) {
    feedback(world, W.useTool(world, world.cursor.c, world.cursor.r));
  }

  function handleKey(world, key, e) {
    AUDIO.unlock();
    if (world.over) {
      if (key === 'r' || key === 'Enter' || key === ' ' || key === 'Escape') {
        W.closeSummary(world); AUDIO.play('click');
      }
      return;
    }
    switch (key) {
      case 'ArrowLeft': case 'a': moveCursor(world, -1, 0); break;
      case 'ArrowRight': case 'd': moveCursor(world, 1, 0); break;
      case 'ArrowUp': case 'w': moveCursor(world, 0, -1); break;
      case 'ArrowDown': case 's': moveCursor(world, 0, 1); break;
      case '1': selectTool(world, 'can'); break;
      case '2': selectTool(world, 'seeds'); break;
      case '3': selectTool(world, 'basket'); break;
      case '4': selectTool(world, 'sickle'); break;
      case 'q': cycleSeed(world, -1); break;
      case 'e': cycleSeed(world, 1); break;
      case ' ': case 'Enter': e.preventDefault(); actOnCursor(world); break;
      case 'f': feedback(world, W.refill(world)); break;
      case 'r': AUDIO.play('night'); W.endDay(world); break;
      default: break;
    }
  }

  function handleClick(world, px, py) {
    AUDIO.unlock();
    var hit = R.hitTest(px, py);
    if (!hit) return;
    if (world.over) {
      if (hit.id === 'closeSummary') { W.closeSummary(world); AUDIO.play('click'); }
      return;
    }
    switch (hit.id) {
      case 'plot': {
        world.cursor.c = hit.data.c; world.cursor.r = hit.data.r;
        feedback(world, W.useTool(world, hit.data.c, hit.data.r));
        break;
      }
      case 'tool': selectTool(world, hit.data.id); break;
      case 'buySeed': feedback(world, W.buySeed(world, hit.data.index)); break;
      case 'sellAll': feedback(world, W.sellAll(world)); break;
      case 'refill': feedback(world, W.refill(world)); break;
      case 'endDay': AUDIO.play('night'); W.endDay(world); break;
      default: break;
    }
  }

  function handleMove(world, px, py) {
    var hit = R.hitTest(px, py);
    if (hit && hit.id === 'plot') { world.hover.c = hit.data.c; world.hover.r = hit.data.r; }
    else { world.hover.c = -1; world.hover.r = -1; }
  }

  function attach(canvas, world) {
    window.addEventListener('keydown', function (e) { handleKey(world, e.key, e); });
    canvas.addEventListener('mousedown', function (e) {
      var p = R.toLogical(e);
      handleClick(world, p.x, p.y);
      e.preventDefault();
    });
    canvas.addEventListener('mousemove', function (e) {
      var p = R.toLogical(e);
      handleMove(world, p.x, p.y);
    });
    canvas.addEventListener('mouseleave', function () { world.hover.c = -1; world.hover.r = -1; });
    window.addEventListener('resize', function () { R.resize(); });
  }

  G.INPUT = { attach: attach, handleKey: handleKey, handleClick: handleClick, handleMove: handleMove };
})(window.G);
