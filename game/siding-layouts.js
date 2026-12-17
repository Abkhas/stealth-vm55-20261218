// Cover rectangles for a siding, seeded by level so all 384
// layouts differ while the cover level keeps the sheet's exact
// arrangement: carriage top, wagon low-left, crates by the watch,
// coal piles biting notches out of the crimson fans.
(function (root) {
  'use strict';
  function seeded(seed) {
    var s = seed * 2654435761 % 4294967296;
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }
  function layoutFor(spec) {
    var rand = seeded(spec.level);
    var j = function (n) { return Math.round((rand() - 0.5) * n); };
    var cover = [
      { kind: 'passenger carriage', x: 286 + j(24), y: 118, w: 216, h: 72, blocksCone: true },
      { kind: 'freight wagon', x: 116 + j(20), y: 356, w: 152, h: 60, blocksCone: true },
      { kind: 'crate stack', x: 606, y: 80 + j(16), w: 88, h: 64, blocksCone: true },
      { kind: 'coal pile', x: 62, y: 244 + j(20), w: 110, h: 54, blocksCone: true },
      { kind: 'coal pile', x: 478 + j(20), y: 292, w: 96, h: 46, blocksCone: true },
      { kind: 'luggage trolley', x: 268, y: 420, w: 88, h: 46, blocksCone: false },
      { kind: 'barrel row', x: 404, y: 436, w: 70, h: 36, blocksCone: true },
      { kind: 'sleeper stack', x: 150 + j(30), y: 452, w: 92, h: 30, blocksCone: true }
    ];
    return {
      cover: cover,
      start: { x: 62, y: 462 },
      watch: { x: 648, y: 252 },
      exit: { x: 586, y: 476, w: 78, h: 42 }
    };
  }
  var api = { layoutFor: layoutFor };
  root.Layouts = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
