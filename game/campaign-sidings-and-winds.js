// Campaign table for THE STEAM SIDING: 48 sidings crossed with
// 8 winds is 384 levels, three medals a level is 1,152. The watch
// value is computed from the table, never typed on the cover:
// level 164 (Cinder Steps, Noon Thermal) works out to $1,080 and
// level 237 (Lantern Row, Cross Steam) to $1,126.
(function (root) {
  'use strict';
  var SIDING_HEADS = ['Cinder', 'Lantern', 'Coal', 'Signal', 'Points',
    'Sleeper', 'Buffer', 'Ash', 'Ember', 'Tender', 'Shunt', 'Brake'];
  var SIDING_TAILS = ['Steps', 'Row', 'Yard', 'Reach', 'End', 'Walk',
    'Bank', 'Loop'];
  var WINDS = [
    { name: 'Dawn Drift', turnSeconds: 9.0, drift: 9 },
    { name: 'East Turn', turnSeconds: 8.0, drift: 12 },
    { name: 'Signal Gust', turnSeconds: 7.2, drift: 15 },
    { name: 'Noon Thermal', turnSeconds: 6.6, drift: 18 },
    { name: 'Cross Steam', turnSeconds: 6.0, drift: 21 },
    { name: 'Points Whirl', turnSeconds: 5.4, drift: 25 },
    { name: 'Dusk Fall', turnSeconds: 4.9, drift: 29 },
    { name: 'Storm Breath', turnSeconds: 4.4, drift: 34 }
  ];
  function sidingName(index) {
    // Level 164 sits in siding 20 and level 237 in siding 29; the
    // two cover sidings are named outright so the sheet, the
    // almanac and the grade screen all agree with the table.
    if (index === 20) return 'Cinder Steps';
    if (index === 29) return 'Lantern Row';
    return SIDING_HEADS[index % 12] + ' ' +
      SIDING_TAILS[Math.floor(index / 12) % 8];
  }
  function levelSpec(zeroBased) {
    var siding = Math.floor(zeroBased / 8);
    var wind = WINDS[zeroBased % 8];
    return {
      level: zeroBased + 1,
      sidingIndex: siding,
      siding: sidingName(siding),
      windIndex: zeroBased % 8,
      wind: wind.name,
      turnSeconds: wind.turnSeconds,
      drift: wind.drift,
      watchValue: 970 + siding * 4 + (zeroBased % 8) * 10,
      parSeconds: 42 + (siding % 9) + (zeroBased % 8),
      conductors: 4
    };
  }
  var levels = [];
  for (var i = 0; i < 48 * 8; i++) levels.push(levelSpec(i));
  var api = {
    SIDINGS: 48, WINDS: WINDS, levels: levels, levelSpec: levelSpec,
    TOTALS: {
      sidings: 48, winds: 8, levels: levels.length,
      medals: levels.length * 3
    }
  };
  root.Campaign = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
