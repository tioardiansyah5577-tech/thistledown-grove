// Thistledown Grove — the season's calendar: 28 days, four seasons of seven, the year cycling
// after winter. Knows today's season, its colour, and how a crop fares out of season.
(function (G) {
  'use strict';
  var PAL = G.CFG.PAL;
  var DAYS = G.CFG.RULES.seasonDays; // 7 per season

  var SEASONS = [
    { id: 'spring', name: 'Spring', colour: PAL.spring, blurb: 'Showers and quick greens.' },
    { id: 'summer', name: 'Summer', colour: PAL.summer, blurb: 'Long hot days.' },
    { id: 'autumn', name: 'Autumn', colour: PAL.autumn, blurb: 'Cool nights, fat roots.' },
    { id: 'winter', name: 'Winter', colour: PAL.winter, blurb: 'Frost. Only the hardy grow.' },
  ];

  function seasonIndex(day) { return Math.floor(((day - 1) % (SEASONS.length * DAYS)) / DAYS); }
  function seasonOf(day) { return SEASONS[seasonIndex(day)]; }
  function dayOfSeason(day) { return ((day - 1) % DAYS) + 1; }
  function yearOf(day) { return Math.floor((day - 1) / (SEASONS.length * DAYS)) + 1; }
  function totalDays() { return SEASONS.length * DAYS; }
  // Growth multiplier: a crop in its favoured season grows every watered day; out of season, every
  // other watered day. Winter halts everything but Frostleaf.
  function growthTicks(crop, season) {
    if (season === 'winter' && crop.season !== 'winter') return 0;
    if (crop.season === season) return 2;
    return 1;
  }
  function label(day) {
    return 'Day ' + dayOfSeason(day) + ' of ' + DAYS + ' · ' + seasonOf(day).name + ' · Year ' + yearOf(day);
  }

  G.CALENDAR = {
    SEASONS: SEASONS, DAYS: DAYS,
    seasonIndex: seasonIndex, seasonOf: seasonOf, dayOfSeason: dayOfSeason,
    yearOf: yearOf, totalDays: totalDays, growthTicks: growthTicks, label: label,
  };
})(window.G);
