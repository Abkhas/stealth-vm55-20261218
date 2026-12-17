// Every move on the NEXT MOVE rail is priced before you commit.
// Slip now through the steam and keep the whole watch; wait for
// the wind and pay the toll while Marta resets to the top of her
// patrol; vent steam anywhere for instant cover at a seen price.
// No free safe move exists, and the rail prints all three.
(function (root) {
  'use strict';
  var WAIT_TOLL = 44;
  var VENT_SEEN = 84;
  var VENT_NOISE = 5;
  function moves(state) {
    return [
      { name: 'SLIP NOW', detail: state.plume.safeSeconds.toFixed(1) +
          ' s in steam', price: 'seen +0% · keep $' +
          state.kept.toLocaleString('en-US'), tone: 'good' },
      { name: 'WAIT', detail: 'wind turns ' +
          state.plume.turnIn.toFixed(1) + ' s', price: 'toll -$' +
          WAIT_TOLL + ' · Marta resets', tone: 'warn' },
      { name: 'VENT STEAM', detail: 'anywhere', price: 'seen +' +
          VENT_SEEN + '% · noise ' + VENT_NOISE, tone: 'bad' }
    ];
  }
  function applyWait(state) {
    state.kept = Math.max(0, state.kept - WAIT_TOLL);
    state.waits += 1;
    state.guards[0].routeIndex = 0; // Marta resets, as printed
    state.message = 'Waited for the wind. Toll -$' + WAIT_TOLL +
      ', Marta back at the top of her patrol.';
    return state;
  }
  function applyVent(state) {
    state.vents += 1;
    state.wary = Math.min(99, state.wary + VENT_SEEN * 0.35);
    state.ventBurst = { x: state.player.x, y: state.player.y, t: 4.5 };
    state.guards.forEach(function (g) {
      g.alert = '?'; g.lookAt = { x: state.player.x, y: state.player.y };
    });
    state.message = 'Vented steam: cover anywhere, every head turns.';
    return state;
  }
  var api = { WAIT_TOLL: WAIT_TOLL, VENT_SEEN: VENT_SEEN,
    VENT_NOISE: VENT_NOISE, moves: moves, applyWait: applyWait,
    applyVent: applyVent };
  root.PricedMoves = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
