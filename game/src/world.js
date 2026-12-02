// Thistledown Grove — the world: the garden state and every rule that changes it. Planting,
// watering, harvesting, clearing, the day loop and the market all live here as small named
// functions that return a result object ({ ok, msg, kind }) so the renderer can show feedback.
(function (G) {
  'use strict';
  var CFG = G.CFG, RULES = CFG.RULES, C = G.CROPS, CAL = G.CALENDAR, INV = G.INVENTORY;

  // ---- one plot ----
  function emptyPlot() {
    return { crop: null, stage: 0, growth: 0, watered: false, drought: 0, ripeDays: 0, withered: false };
  }

  // ---- world factory ----
  function create(seed) {
    var world = {
      seed: seed >>> 0,
      rand: G.RANDOM.wrap(G.RANDOM.make(seed >>> 0)),
      plots: [],
      day: 1,
      energy: RULES.energyMax,
      water: RULES.waterMax,
      gold: RULES.startGold,
      inv: INV.create(),
      tool: 'can',          // can | seeds | basket | sickle
      selectedSeed: 0,      // index into C.LIST
      cursor: { c: 0, r: 0 },   // keyboard cursor
      hover: { c: -1, r: -1 },  // mouse hover
      over: false,          // day summary open
      overText: [],
      log: [],
      weather: 'Clear',
      effects: [],          // transient particles {x,y,vy,life,kind,text}
      t: 0,                 // animation clock (seconds)
    };
    for (var i = 0; i < CFG.COLS * CFG.ROWS; i += 1) world.plots.push(emptyPlot());
    INV.grantStarter(world.inv);
    rollWeather(world);
    say(world, 'Welcome to Thistledown Grove. Plant, water, and watch it grow.');
    return world;
  }

  function say(world, text) {
    world.log.unshift(text);
    if (world.log.length > 6) world.log.length = 6;
  }

  // A small burst of particles so actions feel instant.
  function burst(world, c, r, kind, text) {
    var x = CFG.GRID_X + c * (CFG.PLOT + CFG.PLOT_GAP) + CFG.PLOT / 2;
    var y = CFG.GRID_Y + r * (CFG.PLOT + CFG.PLOT_GAP) + CFG.PLOT / 2;
    world.effects.push({ x: x, y: y, kind: kind, life: 1, text: text || null, seed: world.rand.next() });
  }

  function plotAt(world, c, r) {
    if (c < 0 || r < 0 || c >= CFG.COLS || r >= CFG.ROWS) return null;
    return world.plots[r * CFG.COLS + c];
  }

  function rollWeather(world) {
    var season = CAL.seasonOf(world.day).id;
    var table = {
      spring: ['Clear', 'Light rain', 'Clear', 'Showers'],
      summer: ['Clear', 'Clear', 'Heat', 'Clear'],
      autumn: ['Clear', 'Overcast', 'Rain', 'Clear'],
      winter: ['Frost', 'Snow', 'Frost', 'Overcast'],
    };
    world.weather = world.rand.pick(table[season]);
    // rain / snow waters the beds a little for free
    if (world.weather === 'Light rain' || world.weather === 'Rain' || world.weather === 'Showers' || world.weather === 'Snow') {
      world.plots.forEach(function (p) { if (p.crop && !p.withered) p.watered = true; });
    }
  }

  // ---------------------------------------------------------------- actions
  function plant(world, c, r) {
    var p = plotAt(world, c, r);
    if (!p) return { ok: false, msg: 'No plot there.' };
    if (p.crop) return { ok: false, msg: p.withered ? 'Clear the withered plant first.' : 'That plot is already planted.' };
    var crop = C.LIST[world.selectedSeed];
    if (world.inv.seeds[crop.id] <= 0) return { ok: false, msg: 'No ' + crop.name + ' seeds left.' };
    if (world.energy < RULES.costPlant) return { ok: false, msg: 'Too tired to plant. End the day.' };
    world.inv.seeds[crop.id] -= 1;
    world.energy -= RULES.costPlant;
    p.crop = crop; p.stage = C.SEED; p.growth = 0; p.watered = false; p.drought = 0; p.ripeDays = 0; p.withered = false;
    burst(world, c, r, 'plant');
    say(world, 'Planted ' + crop.name + '.');
    return { ok: true, msg: 'Planted ' + crop.name + '.', kind: 'plant' };
  }

  function water(world, c, r) {
    var p = plotAt(world, c, r);
    if (!p) return { ok: false, msg: 'No plot there.' };
    if (!p.crop || p.withered) return { ok: false, msg: 'Nothing growing there to water.' };
    if (p.watered) return { ok: false, msg: 'Already watered today.' };
    if (world.water <= 0) return { ok: false, msg: 'The watering can is empty. Refill at the well.' };
    if (world.energy < RULES.costWater) return { ok: false, msg: 'Too tired to water. End the day.' };
    world.water -= 1;
    world.energy -= RULES.costWater;
    p.watered = true; p.drought = 0;
    burst(world, c, r, 'water');
    say(world, 'Watered the ' + p.crop.name + '.');
    return { ok: true, msg: 'Watered the ' + p.crop.name + '.', kind: 'water' };
  }

  function harvest(world, c, r) {
    var p = plotAt(world, c, r);
    if (!p) return { ok: false, msg: 'No plot there.' };
    if (!p.crop || p.withered) return { ok: false, msg: 'Nothing to harvest.' };
    if (p.stage < C.MATURE) return { ok: false, msg: 'The ' + p.crop.name + ' is not ready yet.' };
    if (world.energy < RULES.costHarvest) return { ok: false, msg: 'Too tired to harvest. End the day.' };
    world.energy -= RULES.costHarvest;
    world.inv.basket[p.crop.id] += 1;
    // every harvest returns one seed of its kind, so a garden can sustain itself
    world.inv.seeds[p.crop.id] += 1;
    var name = p.crop.name;
    burst(world, c, r, 'harvest', '+1 ' + name);
    p.crop = null; p.stage = 0; p.growth = 0; p.watered = false; p.drought = 0; p.ripeDays = 0;
    say(world, 'Harvested ' + name + '.');
    return { ok: true, msg: 'Harvested ' + name + '.', kind: 'harvest' };
  }

  function clear(world, c, r) {
    var p = plotAt(world, c, r);
    if (!p) return { ok: false, msg: 'No plot there.' };
    if (!p.withered) return { ok: false, msg: 'The sickle only clears withered plants.' };
    if (world.energy < RULES.costClear) return { ok: false, msg: 'Too tired to clear. End the day.' };
    world.energy -= RULES.costClear;
    p.crop = null; p.stage = 0; p.growth = 0; p.watered = false; p.drought = 0; p.ripeDays = 0; p.withered = false;
    burst(world, c, r, 'clear');
    say(world, 'Cleared the withered plant.');
    return { ok: true, msg: 'Cleared the plot.', kind: 'clear' };
  }

  function refill(world) {
    if (world.water >= RULES.waterMax) return { ok: false, msg: 'The can is already full.' };
    if (world.energy < RULES.costRefill) return { ok: false, msg: 'Too tired to haul water.' };
    world.energy -= RULES.costRefill;
    world.water = RULES.waterMax;
    say(world, 'Refilled the watering can at the well.');
    return { ok: true, msg: 'Watering can refilled.', kind: 'water' };
  }

  // Buy one seed of the given kind from the travelling seed cart.
  function buySeed(world, index) {
    var crop = C.LIST[index];
    if (world.gold < crop.seedCost) return { ok: false, msg: 'Not enough gold for ' + crop.name + ' seeds.' };
    world.gold -= crop.seedCost;
    world.inv.seeds[crop.id] += 1;
    say(world, 'Bought a ' + crop.name + ' seed.');
    return { ok: true, msg: 'Bought a ' + crop.name + ' seed.', kind: 'plant' };
  }

  // Sell everything in the harvest basket at once.
  function sellAll(world) {
    var earned = world.inv.basketValue();
    if (earned <= 0) return { ok: false, msg: 'The basket is empty.' };
    world.gold += earned;
    var kinds = world.inv.basketKinds();
    C.LIST.forEach(function (crop) { world.inv.basket[crop.id] = 0; });
    say(world, 'Sold the harvest for ' + earned + ' gold.');
    return { ok: true, msg: 'Sold ' + kinds + ' kind(s) for ' + earned + ' gold.', kind: 'harvest' };
  }

  // Use the held tool on a plot (shared by mouse click and the keyboard action key).
  function useTool(world, c, r) {
    if (world.tool === 'can') return water(world, c, r);
    if (world.tool === 'seeds') return plant(world, c, r);
    if (world.tool === 'basket') return harvest(world, c, r);
    return clear(world, c, r);
  }

  // ---------------------------------------------------------------- the day loop
  // Advance one night: watered plants grow, dry ones thirst, ripe ones ripen toward spoiling.
  function endDay(world) {
    var grew = [], dried = [], spoiled = [], withered = [], harvested = 0;
    world.plots.forEach(function (p, i) {
      if (!p.crop) return;
      if (p.withered) return;
      if (p.stage === C.MATURE) {
        p.ripeDays += 1;
        if (p.ripeDays >= RULES.overripeDays) {
          spoiled.push(p.crop.name); p.crop = null; p.stage = 0; p.growth = 0; p.drought = 0; p.ripeDays = 0;
          return;
        }
      }
      if (p.watered) {
        var ticks = CAL.growthTicks(p.crop, CAL.seasonOf(world.day).id);
        if (p.stage < C.MATURE) {
          p.growth += ticks;
          var need = p.crop.days;
          if (p.growth >= need) { p.stage = C.MATURE; p.growth = need; p.ripeDays = 0; grew.push(p.crop.name); }
          else if (p.growth >= need * 0.6) p.stage = C.GROWING;
          else p.stage = C.SPROUT;
        }
      } else {
        p.drought += 1;
        dried.push(p.crop.name);
        if (p.drought >= RULES.droughtLimit) { p.withered = true; withered.push(p.crop.name); }
      }
      p.watered = false;
    });
    world.day += 1;
    world.energy = RULES.energyMax;
    world.water = RULES.waterMax;
    rollWeather(world);
    var lines = ['Night passes — ' + CAL.label(world.day)];
    lines.push('Weather: ' + world.weather + '.');
    if (grew.length) lines.push('Grew taller: ' + grew.join(', ') + '.');
    if (spoiled.length) lines.push('Spoiled on the stalk: ' + spoiled.join(', ') + '.');
    if (withered.length) lines.push('Withered from thirst: ' + withered.join(', ') + ' (clear with the sickle).');
    if (!grew.length && !spoiled.length && !withered.length) lines.push('The beds rest quietly.');
    lines.push('Energy and water restored.');
    world.over = true;
    world.overText = lines;
    return lines;
  }

  function closeSummary(world) { world.over = false; }

  // Did anything grow last night? Used to show growth between screenshots.
  function countReady(world) {
    var n = 0;
    world.plots.forEach(function (p) { if (p.crop && !p.withered && p.stage === C.MATURE) n += 1; });
    return n;
  }
  function countPlanted(world) {
    var n = 0;
    world.plots.forEach(function (p) { if (p.crop && !p.withered) n += 1; });
    return n;
  }

  G.WORLD = {
    create: create, plotAt: plotAt, plant: plant, water: water, harvest: harvest, clear: clear,
    refill: refill, buySeed: buySeed, sellAll: sellAll, useTool: useTool, endDay: endDay,
    closeSummary: closeSummary, countReady: countReady, countPlanted: countPlanted, say: say,
  };
})(window.G);
