// Thistledown Grove — main.js: the entry point. Builds the world, attaches input, and runs the
// render loop that draws the beds and the UI every frame. Supports ?shot=<name>&seed=<n> so a
// screenshot can show an exact, reproducible state of play.
(function (G) {
  'use strict';
  var R = G.RENDER, GARDEN = G.GARDEN, UI = G.UI, INPUT = G.INPUT, W = G.WORLD;

  var canvas = document.getElementById('game');
  R.init(canvas);

  var params = new URLSearchParams(window.location.search);
  var seed = parseInt(params.get('seed') || '1', 10) || 1;
  var world = W.create(seed);
  INPUT.attach(canvas, world);

  // A named shot state, if the URL asks for one (see shots.js).
  if (params.get('shot')) {
    G.SHOTS.stage(world, params.get('shot'), seed);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.t += dt;
    GARDEN.updateEffects(world, dt);
    draw();
    requestAnimationFrame(frame);
  }

  function draw() {
    var g = R.g;
    R.beginFrame();
    GARDEN.drawBackground(g);
    UI.drawHeader(g, world);
    GARDEN.drawBeds(g, world);
    GARDEN.drawPlots(g, world);
    GARDEN.drawCursor(g, world);
    GARDEN.drawEffects(g, world);
    UI.drawCalendar(g, world);
    UI.drawSeeds(g, world);
    UI.drawBasket(g, world);
    UI.drawToolbar(g, world);
    UI.drawSummary(g, world);
  }

  // Paint one frame immediately, then keep animating.
  draw();
  requestAnimationFrame(frame);

  // Exposed for screenshot tooling and debugging.
  window.GROVE = { world: world, draw: draw, version: '1.0' };
})(window.G);
