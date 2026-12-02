// Thistledown Grove — game configuration: the fixed numbers, the palette and the on-screen layout.
// Every other module reads its sizes and colours from here so the look stays in one place.
(function (G) {
  'use strict';

  // ---- canvas ----
  var WIDTH = 1280;
  var HEIGHT = 800;

  // ---- palette: warm parchment, soil brown, leaf green, water blue, honey gold ----
  var PAL = {
    parchment: '#f3e7c9',
    parchmentDark: '#e6d4a8',
    ink: '#4a3421',
    inkSoft: '#7a5c3c',
    wood: '#9c6b3f',
    woodDark: '#6e4a2a',
    woodLight: '#c4925c',
    soil: '#8a5a33',
    soilDark: '#5f3c20',
    soilWet: '#5a3a1f',
    grass: '#a8c96a',
    grassDark: '#7fa84a',
    leaf: '#4f9e3f',
    leafLight: '#7fc95a',
    water: '#4aa3df',
    waterLight: '#8fd0f2',
    gold: '#e0a92e',
    goldLight: '#f6d365',
    ready: '#ffd23f',
    wither: '#8a7a55',
    stone: '#b9b0a0',
    white: '#fffdf6',
    red: '#d9463e',
    // the four seasons
    spring: '#8fd06a',
    summer: '#f2c14e',
    autumn: '#e8853f',
    winter: '#8fc7e8',
  };

  // ---- garden geometry ----
  var COLS = 6;
  var ROWS = 4;
  var PLOT = 96;          // soil square, side
  var PLOT_GAP = 12;      // grass between plots
  var BED_X = 52;         // wooden frame, outer left
  var BED_Y = 116;        // wooden frame, outer top
  var BED_PAD = 20;       // frame thickness
  var BED_W = BED_PAD * 2 + COLS * PLOT + (COLS - 1) * PLOT_GAP; // 724
  var BED_H = BED_PAD * 2 + ROWS * PLOT + (ROWS - 1) * PLOT_GAP; // 480
  var GRID_X = BED_X + BED_PAD;  // first plot left
  var GRID_Y = BED_Y + BED_PAD;  // first plot top

  // ---- sidebar ----
  var SIDE_X = 812;
  var SIDE_W = 436;
  var CAL_Y = 108;
  var CAL_H = 158;
  var SEED_Y = 282;
  var SEED_H = 196;
  var BASKET_Y = 494;
  var BASKET_H = 130;

  // ---- header / toolbar ----
  var HEAD_H = 92;
  var TOOL_Y = 636;
  var TOOL_H = 148;

  // ---- rules ----
  var RULES = {
    energyMax: 12,
    waterMax: 6,
    costPlant: 1,       // energy to plant a seed
    costWater: 1,       // energy to water a plot
    costHarvest: 1,     // energy to harvest a plot
    costClear: 1,       // energy to clear a withered plot
    costRefill: 1,      // energy to refill the watering can at the well
    droughtLimit: 2,    // dry days before a crop withers
    overripeDays: 3,    // ripe crops left this long spoil
    startGold: 20,
    seasonDays: 7,      // days per season
  };

  // ---- tools ----
  var TOOLS = [
    { id: 'can', name: 'Watering Can', key: '1' },
    { id: 'seeds', name: 'Seed Bag', key: '2' },
    { id: 'basket', name: 'Harvest Basket', key: '3' },
    { id: 'sickle', name: 'Sickle', key: '4' },
  ];

  G.CFG = {
    WIDTH: WIDTH, HEIGHT: HEIGHT, PAL: PAL, RULES: RULES, TOOLS: TOOLS,
    COLS: COLS, ROWS: ROWS, PLOT: PLOT, PLOT_GAP: PLOT_GAP,
    BED_X: BED_X, BED_Y: BED_Y, BED_W: BED_W, BED_H: BED_H,
    GRID_X: GRID_X, GRID_Y: GRID_Y,
    SIDE_X: SIDE_X, SIDE_W: SIDE_W,
    CAL_Y: CAL_Y, CAL_H: CAL_H, SEED_Y: SEED_Y, SEED_H: SEED_H,
    BASKET_Y: BASKET_Y, BASKET_H: BASKET_H,
    HEAD_H: HEAD_H, TOOL_Y: TOOL_Y, TOOL_H: TOOL_H,
  };
})(window.G = window.G || {});
