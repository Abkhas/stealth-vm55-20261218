// Conductors walk learnable patrols with timed tells. Theo nods
// off, Ines glances at her timetable, Bram turns on a count, and
// Marta remembers a near miss: her route changes and she hunts
// the wrong siding while the wary meter cools.
(function (root) {
  'use strict';
  var ROUTES = [
    [{ x: 252, y: 258 }, { x: 252, y: 150 }, { x: 380, y: 150 },
     { x: 380, y: 258 }],
    [{ x: 556, y: 166 }, { x: 640, y: 166 }, { x: 640, y: 250 },
     { x: 556, y: 250 }],
    [{ x: 462, y: 150 }, { x: 350, y: 150 }, { x: 350, y: 240 },
     { x: 462, y: 240 }],
    [{ x: 562, y: 404 }, { x: 470, y: 404 }, { x: 470, y: 470 },
     { x: 562, y: 470 }]
  ];
  function makeGuards(roster) {
    return roster.map(function (person, i) {
      var start = ROUTES[i][0];
      return {
        name: person.name, scarf: person.scarf, state: person.state,
        x: start.x, y: start.y, angle: [0.77, 2.27, 2.83, 3.59][i],
        range: 218, wary: person.wary, alert: ['!', 'Z', '?', '?'][i],
        route: ROUTES[i], routeIndex: 1, tellTimer: [9, 0.8, 1.4, 1.4][i],
        remembers: i === 0, lookAt: null, speed: 26 + i * 3
      };
    });
  }
  function stepGuard(guard, dt) {
    guard.tellTimer -= dt;
    if (guard.lookAt) {
      guard.angle = Math.atan2(guard.lookAt.y - guard.y,
        guard.lookAt.x - guard.x);
      if (guard.tellTimer < -2) { guard.lookAt = null; guard.alert = null; }
      return guard;
    }
    var target = guard.route[guard.routeIndex];
    var dx = target.x - guard.x, dy = target.y - guard.y;
    var dist = Math.hypot(dx, dy);
    if (dist < 4) {
      guard.routeIndex = (guard.routeIndex + 1) % guard.route.length;
    } else {
      guard.x += dx / dist * guard.speed * dt;
      guard.y += dy / dist * guard.speed * dt;
      var want = Math.atan2(dy, dx);
      var diff = want - guard.angle;
      while (diff > Math.PI) diff -= 2 * Math.PI;
      while (diff < -Math.PI) diff += 2 * Math.PI;
      guard.angle += diff * Math.min(1, dt * 2.2);
    }
    if (guard.tellTimer <= 0) guard.tellTimer = 6 + guard.routeIndex;
    return guard;
  }
  function rememberNearMiss(guards, wrongSiding) {
    guards[0].state = 'remembers · route changed';
    guards[0].alert = '!';
    guards[0].lookAt = wrongSiding;
    guards[0].route = guards[0].route.slice().reverse();
    return guards;
  }
  var api = { ROUTES: ROUTES, makeGuards: makeGuards,
    stepGuard: stepGuard, rememberNearMiss: rememberNearMiss };
  root.Patrols = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
