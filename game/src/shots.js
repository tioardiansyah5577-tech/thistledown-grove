// Thistledown Grove — shots.js stages the four screenshot states behind ?shot=<name>&seed=n.
// Each one builds a real world with the actual rules and leaves it looking its best: the first
// shows a young, varied garden, the others capture a watering, a harvest and the end of a day.
(function (G) {
  'use strict';
  var W = G.WORLD, C = G.CROPS, CAL = G.CALENDAR;
  var SEED = C.SEED, SPROUT = C.SPROUT, GROWING = C.GROWING, MATURE = C.MATURE;

  // Put a plot straight into a given crop and stage, as if it had really been watered along.
  function setPlot(world, index, cropId, stage, watered) {
    var crop = C.byId(cropId);
    var p = world.plots[index];
    p.crop = crop; p.stage = stage; p.withered = false; p.watered = !!watered;
    p.drought = 0; p.ripeDays = 0;
    if (stage === MATURE) { p.growth = crop.days; p.ripeDays = stage === MATURE ? 0 : 0; }
    else if (stage === GROWING) p.growth = Math.round(crop.days * 0.7);
    else if (stage === SPROUT) p.growth = Math.round(crop.days * 0.3);
    else p.growth = 0;
  }

  // A tidy 24-plot garden showing every stage of every crop at once.
  var SHOWCASE = [
    ['sunpetal', MATURE], ['sunpetal', GROWING], ['sunpetal', SPROUT], ['sunpetal', SEED], [null, 0], ['moonroot', MATURE],
    ['moonroot', GROWING], ['moonroot', SPROUT], ['moonroot', SEED], [null, 0], ['emberberry', MATURE], ['emberberry', GROWING],
    ['emberberry', SPROUT], ['emberberry', SEED], [null, 0], ['frostleaf', MATURE],
    ['frostleaf', GROWING], ['frostleaf', SPROUT], ['frostleaf', SEED], ['sunpetal', MATURE], ['moonroot', MATURE], [null, 0],
    ['emberberry', MATURE], ['frostleaf', MATURE],
  ];

  function inventoryFor(world) {
    var inv = world.inv;
    inv.seeds.sunpetal = 6; inv.seeds.moonroot = 4; inv.seeds.emberberry = 3; inv.seeds.frostleaf = 2;
    inv.basket.sunpetal = 3; inv.basket.moonroot = 2; inv.basket.emberberry = 1; inv.basket.frostleaf = 0;
  }

  // The opening state: day 4 of spring, beds full of every stage, tools and stores ready.
  function stageStart(world) {
    SHOWCASE.forEach(function (entry, i) {
      if (entry[0]) setPlot(world, i, entry[0], entry[1], i % 3 !== 2);
    });
    inventoryFor(world);
    world.day = 4; world.energy = 9; world.water = 5; world.gold = 34;
    world.tool = 'can'; world.selectedSeed = 0;
    world.cursor.c = 4; world.cursor.r = 0; world.hover.c = 0; world.hover.r = 0;
    W.say(world, 'A spring morning in Thistledown Grove — eight crops are ready to gather.');
    // a couple of ambient sparkles so the frame is alive
    world.effects.push({ x: 300, y: 260, kind: 'harvest', life: 0.7, text: null, seed: 0.3 });
    world.effects.push({ x: 640, y: 380, kind: 'harvest', life: 0.55, text: null, seed: 0.6 });
  }

  // Watering, mid-pour: the can is held, droplets fly, the plot is wet.
  function stageWater(world) {
    stageStart(world);
    world.day = 5; world.energy = 8; world.water = 4;
    world.tool = 'can'; world.selectedSeed = 0;
    world.cursor.c = 2; world.cursor.r = 1; world.hover.c = 2; world.hover.r = 1;
    setPlot(world, 9, 'moonroot', SEED, false);
    setPlot(world, 2, 'sunpetal', SEED, false);
    world.plots[2].watered = true;
    world.effects.push({ x: 316, y: 250, kind: 'water', life: 0.85, text: null, seed: 0.2 });
    world.effects.push({ x: 316, y: 250, kind: 'water', life: 0.6, text: null, seed: 0.7 });
    W.say(world, 'Watered the Sunpetal — it will grow overnight.');
  }

  // The moment of harvest: basket out, a ripe Sunpetal gathered.
  function stageHarvest(world) {
    stageStart(world);
    world.day = 6; world.energy = 7; world.water = 3;
    world.tool = 'basket'; world.selectedSeed = 0;
    world.cursor.c = 0; world.cursor.r = 0; world.hover.c = 0; world.hover.r = 0;
    setPlot(world, 0, 'sunpetal', MATURE, true);
    world.effects.push({ x: 100, y: 164, kind: 'harvest', life: 0.9, text: '+1 Sunpetal', seed: 0.4 });
    inventoryFor(world);
    world.inv.basket.sunpetal = 4;
    W.say(world, 'Harvested a Sunpetal — one seed returned to the pouch.');
  }

  // The end of a long day: the summary card over a garden that grew overnight.
  function stageEnd(world) {
    stageStart(world);
    world.day = 8; world.energy = 12; world.water = 6;
    // everything that was watered has come up a stage overnight
    world.plots.forEach(function (p, i) {
      if (!p.crop) return;
      p.watered = false;
      if (p.stage === MATURE) p.ripeDays = 1;
      else if (p.stage === GROWING) { p.stage = MATURE; p.growth = p.crop.days; p.ripeDays = 0; }
      else if (p.stage === SPROUT) { p.stage = GROWING; p.growth = Math.round(p.crop.days * 0.7); }
      else if (p.stage === SEED) { p.stage = SPROUT; p.growth = Math.round(p.crop.days * 0.3); }
    });
    world.over = true;
    world.overText = [
      'Night passes — ' + CAL.label(world.day),
      'Weather: Light rain. The beds drink for free.',
      'Grew taller: Sunpetal, Moonroot, Emberberry, Frostleaf.',
      '8 crops stand ready to harvest.',
      'Energy and water restored.',
    ];
    W.say(world, 'The rain watered every bed overnight.');
  }

  var STATES = { start: stageStart, water: stageWater, harvest: stageHarvest, end: stageEnd };

  // Stage `world` into the named state (defaults to start).
  function stage(world, name) {
    // reset to a clean world first so no state leaks between shots
    var fresh = W.create(world.seed);
    Object.keys(fresh).forEach(function (k) { world[k] = fresh[k]; });
    world.effects.length = 0;
    var fn = STATES[name] || stageStart;
    fn(world);
    return world;
  }

  G.SHOTS = { stage: stage, STATES: Object.keys(STATES) };
})(window.G);
