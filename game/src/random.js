// Thistledown Grove — a tiny seeded random source so a given seed always produces the same garden,
// the same weather and the same screenshot. Deterministic, no Math.random anywhere in the game.
(function (G) {
  'use strict';

  // mulberry32: small, fast, good enough for garden variety.
  function make(seed) {
    var a = (seed >>> 0) || 1;
    return function next() {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // A helper that also hands out integers and picks from arrays.
  function wrap(next) {
    return {
      next: next,
      int: function (lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      pick: function (arr) { return arr[Math.floor(next() * arr.length)]; },
      chance: function (p) { return next() < p; },
    };
  }

  G.RANDOM = { make: make, wrap: wrap };
})(window.G);
