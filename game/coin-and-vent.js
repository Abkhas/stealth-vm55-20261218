// The two verb tools on the TRICKS line. A tossed coin clatters
// a conductor around toward the sound; venting steam makes a
// short-lived plume anywhere at the printed seen price. Both
// are counted, both run out, and the rail shows what is left.
(function (root) {
  'use strict';
  function tossCoin(state, tx, ty) {
    if (state.coins <= 0) {
      state.message = 'No coins left. The siding keeps its secrets.';
      return state;
    }
    state.coins -= 1;
    state.coinFlight = { x0: state.player.x, y0: state.player.y,
      x1: tx, y1: ty, t: 0 };
    var nearest = null, best = Infinity;
    state.guards.forEach(function (g) {
      var d = Math.hypot(g.x - tx, g.y - ty);
      if (d < best) { best = d; nearest = g; }
    });
    if (nearest) {
      nearest.lookAt = { x: tx, y: ty };
      nearest.alert = '?';
      nearest.tellTimer = 0;
      state.message = 'Coin clatter draws ' + nearest.name.split(' ')[0] + '.';
    }
    return state;
  }
  function ventCovers(state, x, y) {
    if (!state.ventBurst || state.ventBurst.t <= 0) return false;
    var dx = (x - state.ventBurst.x) / 92;
    var dy = (y - state.ventBurst.y) / 66;
    return dx * dx + dy * dy <= 1;
  }
  var api = { tossCoin: tossCoin, ventCovers: ventCovers };
  root.CoinVent = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
