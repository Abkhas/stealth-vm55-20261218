// Detection is a recoverable wary meter, not instant failure.
// Standing in a cone fills it by closeness; breaking the line or
// hiding in steam cools it. Peaking at 70-99% is a near miss:
// the watch goes WARY, Marta remembers, and the printed recovery
// curve cools 76% to 18% in six seconds inside the plume.
(function (root) {
  'use strict';
  var COOL_RATE = 0.24; // per second, exponential, in steam
  function cool(wary, dt, inSteam) {
    var rate = inSteam ? COOL_RATE : COOL_RATE * 0.45;
    return Math.max(0, wary * Math.exp(-rate * dt));
  }
  function rise(wary, dt, closeness) {
    return Math.min(100, wary + dt * (26 + 54 * closeness));
  }
  function recoveryCurve() {
    var wary = 76, seconds = 0;
    while (wary > 18 && seconds < 30) {
      wary = cool(wary, 0.05, true);
      seconds += 0.05;
    }
    return { from: 76, to: Math.round(wary), seconds: +seconds.toFixed(1) };
  }
  function band(wary) {
    return wary >= 70 ? 'WARY' : wary >= 35 ? 'SUSPICIOUS' : 'CALM';
  }
  var api = { cool: cool, rise: rise, recoveryCurve: recoveryCurve,
    band: band, NEAR_MISS_LOW: 70 };
  root.Detection = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
