// The steam plume is moving safe ground. It drifts with the
// wind, the wind turns on a printed countdown, and inside the
// dashed cyan boundary no cone can raise wary. Slip while the
// plume covers the next leg, or pay to wait for the turn.
(function (root) {
  'use strict';
  function makePlume(spec) {
    return {
      cx: 388, cy: 340, rx: 202, ry: 110,
      vx: spec.drift, vy: spec.drift * 0.22,
      turnIn: 3.4, turnEvery: spec.turnSeconds,
      heading: 'east', safeSeconds: 2.6
    };
  }
  function contains(plume, x, y) {
    var dx = (x - plume.cx) / plume.rx;
    var dy = (y - plume.cy) / plume.ry;
    return dx * dx + dy * dy <= 1;
  }
  function step(plume, dt) {
    plume.cx += plume.vx * dt;
    plume.cy += plume.vy * dt;
    if (plume.cx > 540 || plume.cx < 240) plume.vx *= -1;
    if (plume.cy > 400 || plume.cy < 290) plume.vy *= -1;
    plume.cx = Math.max(210, Math.min(570, plume.cx));
    plume.cy = Math.max(275, Math.min(415, plume.cy));
    plume.turnIn -= dt;
    if (plume.turnIn <= 0) {
      plume.turnIn = plume.turnEvery;
      plume.vx *= -1;
      plume.heading = plume.vx > 0 ? 'east' : 'west';
    }
    return plume;
  }
  var api = { makePlume: makePlume, contains: contains, step: step };
  root.SteamWind = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
