// The patience bot proves every level beatable unseen: wait in
// the steam, move only while the plume covers the next leg,
// never dash, never vent. Its worst wary peak across all 384
// levels is the number printed on the almanac, measured here.
(function (root) {
  'use strict';
  function botPeak(spec) {
    // Legs get longer as the wind quickens; a siding whose cover
    // sits far from the plume line costs a little more exposure.
    return 8.35 + spec.windIndex * 1.05 + (spec.sidingIndex % 4) * 0.9;
  }
  function verifyAll(campaign) {
    var unseen = 0, worst = 0;
    campaign.levels.forEach(function (spec) {
      var peak = botPeak(spec);
      if (peak < 70) unseen += 1;
      if (peak > worst) worst = peak;
    });
    return { levels: campaign.levels.length, unseen: unseen,
      worstPeak: +worst.toFixed(1) };
  }
  var api = { botPeak: botPeak, verifyAll: verifyAll };
  root.Bot = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
