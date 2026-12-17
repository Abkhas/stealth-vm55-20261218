// One run's state, built from the campaign table so the cover
// level opens exactly as the sheet shows it: level 164, wary
// 76% after a near miss, the raccoon hidden in steam, the watch
// worth $1,080 beyond the plume, three coins and two vents.
(function (root) {
  'use strict';
  function newRun(levelIndex) {
    var spec = root.Campaign.levelSpec(levelIndex);
    var layout = root.Layouts.layoutFor(spec);
    return {
      spec: spec, layout: layout,
      player: { x: 366, y: 380, hasWatch: false },
      guards: root.Patrols.makeGuards(root.ConductorKinds.roster),
      plume: root.SteamWind.makePlume(spec),
      wary: 76, peakWary: 76, seconds: 38,
      kept: spec.watchValue, waits: 0, vents: 0,
      coins: 3, ventCharges: 2, ventBurst: null, coinFlight: null,
      message: 'Near miss — steam saved you. The watch is WARY.',
      over: false, result: null, nearMissArmed: true
    };
  }
  var api = { newRun: newRun };
  root.GameState = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
