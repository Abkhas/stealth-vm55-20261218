// Footfall is measured by surface: sleepers mask steps, ballast
// crunches, the platform rings under a dash. The noise ring
// around the raccoon is drawn to the same radius the conductors
// hear, so the picture never lies about the sound.
(function (root) {
  'use strict';
  var SURFACES = {
    sleepers: { radius: 26, label: 'sleepers mask steps' },
    ballast: { radius: 58, label: 'ballast crunches' },
    platform: { radius: 84, label: 'platform rings' }
  };
  function surfaceAt(x, y) {
    if (y > 448 || x > 596) return 'platform';
    if (Math.abs(y - (204 + x * 0.036)) < 22 ||
        Math.abs(y - (398 + x * 0.028)) < 22) return 'sleepers';
    return 'ballast';
  }
  function noiseRadius(x, y, dashing, moving) {
    if (!moving) return 0;
    return SURFACES[surfaceAt(x, y)].radius * (dashing ? 1.9 : 1);
  }
  var api = { SURFACES: SURFACES, surfaceAt: surfaceAt,
    noiseRadius: noiseRadius };
  root.Footfall = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
