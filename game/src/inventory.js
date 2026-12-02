// Thistledown Grove — the two inventories: the seed pouch (what you can plant) and the harvest
// basket (what you have grown and can sell). Plain counts keyed by crop id, plus helper lookups.
(function (G) {
  'use strict';
  var LIST = G.CROPS.LIST;

  function makeCounts() {
    var c = {};
    LIST.forEach(function (crop) { c[crop.id] = 0; });
    return c;
  }

  function create(startSeeds) {
    return {
      seeds: makeCounts(),
      basket: makeCounts(),
      // how many distinct kinds the basket holds (for the UI)
      basketKinds: function () {
        var n = 0;
        LIST.forEach(function (crop) { if (this.basket[crop.id] > 0) n += 1; }, this);
        return n;
      },
      basketTotal: function () {
        var n = 0;
        LIST.forEach(function (crop) { n += this.basket[crop.id]; }, this);
        return n;
      },
      seedTotal: function () {
        var n = 0;
        LIST.forEach(function (crop) { n += this.seeds[crop.id]; }, this);
        return n;
      },
      basketValue: function () {
        var v = 0;
        LIST.forEach(function (crop) { v += this.basket[crop.id] * crop.value; }, this);
        return v;
      },
    };
  }

  // Grant the starter seeds every new game begins with: a handful of each easy crop.
  function grantStarter(inv) {
    inv.seeds.sunpetal = 5;
    inv.seeds.moonroot = 2;
    inv.seeds.emberberry = 2;
    inv.seeds.frostleaf = 1;
  }

  G.INVENTORY = { create: create, grantStarter: grantStarter, makeCounts: makeCounts };
})(window.G);
