// Vision cones are raycast fans, not painted wedges: each ray
// stops at the first cover rectangle it meets, so carriages,
// wagons and coal piles bite visible notches out of the crimson
// and what is not red is genuinely safe to stand in.
(function (root) {
  'use strict';
  function rayHitRect(ox, oy, dx, dy, rect) {
    var tmin = 0, tmax = Infinity, t1, t2;
    if (Math.abs(dx) < 1e-9) {
      if (ox < rect.x || ox > rect.x + rect.w) return Infinity;
    } else {
      t1 = (rect.x - ox) / dx; t2 = (rect.x + rect.w - ox) / dx;
      tmin = Math.max(tmin, Math.min(t1, t2));
      tmax = Math.min(tmax, Math.max(t1, t2));
    }
    if (Math.abs(dy) < 1e-9) {
      if (oy < rect.y || oy > rect.y + rect.h) return Infinity;
    } else {
      t1 = (rect.y - oy) / dy; t2 = (rect.y + rect.h - oy) / dy;
      tmin = Math.max(tmin, Math.min(t1, t2));
      tmax = Math.min(tmax, Math.max(t1, t2));
    }
    return tmax >= tmin ? tmin : Infinity;
  }
  function conePolygon(guard, coverRects) {
    var pts = [{ x: guard.x, y: guard.y }];
    var half = 0.49, rays = 37;
    for (var i = 0; i < rays; i++) {
      var a = guard.angle - half + 2 * half * i / (rays - 1);
      var dx = Math.cos(a), dy = Math.sin(a), dist = guard.range;
      for (var j = 0; j < coverRects.length; j++) {
        if (!coverRects[j].blocksCone) continue;
        var hit = rayHitRect(guard.x, guard.y, dx, dy, coverRects[j]);
        if (hit > 12 && hit < dist) dist = hit;
      }
      pts.push({ x: guard.x + dx * dist, y: guard.y + dy * dist });
    }
    return pts;
  }
  function sees(guard, x, y, coverRects) {
    var dx = x - guard.x, dy = y - guard.y;
    var dist = Math.hypot(dx, dy);
    if (dist > guard.range || dist < 1) return false;
    var diff = Math.atan2(dy, dx) - guard.angle;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    if (Math.abs(diff) > 0.49) return false;
    var ux = dx / dist, uy = dy / dist;
    for (var j = 0; j < coverRects.length; j++) {
      if (!coverRects[j].blocksCone) continue;
      if (rayHitRect(guard.x, guard.y, ux, uy, coverRects[j]) < dist - 6) {
        return false;
      }
    }
    return true;
  }
  var api = { conePolygon: conePolygon, sees: sees, rayHitRect: rayHitRect };
  root.VisionCones = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
