// Header, priced-move rail, night-watch roster, near-miss strip
// and counts footer. The rail is state, not decoration: prices,
// wary percentages, tell timers and trick counts all print the
// live values the simulation is using this second.
(function (root) {
  'use strict';
  function clock(seconds) {
    var m = Math.floor(seconds / 60), s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function header(ctx, state) {
    ctx.fillStyle = '#121c30';
    ctx.fillRect(0, 0, 1024, 54);
    ctx.fillStyle = '#f7ead2';
    ctx.font = 'bold 24px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('THE STEAM SIDING', 14, 29);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#a8cee0';
    ctx.fillText('LEVEL ' + state.spec.level + ' OF 384 · ' +
      state.spec.siding + ' · ' + state.spec.wind, 14, 47);
    root.DrawActors.pill(ctx, 398, 27, '1  Lift the golden watch');
    root.DrawActors.pill(ctx, 602, 27, '2  Down the siding unseen');
    ctx.fillStyle = '#f7ead2';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(root.Detection.band(state.wary), 722, 18);
    ctx.fillStyle = '#080e1c';
    ctx.beginPath(); ctx.roundRect(722, 26, 142, 15, 7); ctx.fill();
    ctx.fillStyle = state.wary >= 70 ? '#d81a26'
      : state.wary >= 35 ? '#e67e22' : '#5ac88c';
    ctx.beginPath();
    ctx.roundRect(722, 26, 142 * state.wary / 100, 15, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillText(Math.round(state.wary) + '%', 732, 38);
    ctx.fillStyle = '#f7ead2';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(clock(state.seconds), 1010, 27);
    ctx.font = 'bold 12px sans-serif';
    ctx.fillStyle = '#a8cee0';
    ctx.fillText('par ' + clock(state.spec.parSeconds), 1010, 45);
    ctx.textAlign = 'left';
  }
  function rail(ctx, state) {
    var x = 728, w = 284;
    ctx.fillStyle = '#faf3e2';
    ctx.beginPath(); ctx.roundRect(x, 60, w, 460, 10); ctx.fill();
    ctx.strokeStyle = '#788ca0'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#18202c';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText('NEXT MOVE', x + 14, 88);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#546070';
    ctx.fillText('The watch is beyond the steam.', x + 14, 106);
    var tones = { good: '#d6f2e4', warn: '#fdf0d8', bad: '#fbe0dc' };
    root.PricedMoves.moves(state).forEach(function (move, i) {
      var y = 117 + i * 62;
      ctx.fillStyle = tones[move.tone];
      ctx.beginPath(); ctx.roundRect(x + 12, y, w - 24, 54, 8); ctx.fill();
      ctx.fillStyle = '#18202c';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText((i + 1) + '  ' + move.name + ' · ' + move.detail,
        x + 22, y + 22);
      ctx.fillText(move.price, x + 22, y + 43);
    });
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('THE NIGHT WATCH', x + 14, 328);
    state.guards.forEach(function (guard, i) {
      var y = 337 + i * 38;
      ctx.fillStyle = guard.scarf;
      ctx.beginPath(); ctx.arc(x + 24, y + 9, 9, 0, 7); ctx.fill();
      ctx.fillStyle = '#18202c';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(guard.name, x + 42, y + 12);
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#546070';
      ctx.fillText(guard.state, x + 42, y + 28);
      ctx.font = 'bold 14px sans-serif';
      ctx.fillStyle = guard.wary >= 70 ? '#d81a26' : '#18202c';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(guard.wary) + '%', x + w - 16, y + 12);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = '#18202c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('TRICKS', x + 14, 498);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#546070';
    ctx.fillText('E lift watch · Q coin ×' + state.coins +
      ' · F vent ×' + state.ventCharges, x + 14, 515);
  }
  function footer(ctx, state) {
    ctx.fillStyle = '#fff8ea';
    ctx.beginPath(); ctx.roundRect(12, 528, 704, 34, 8); ctx.fill();
    ctx.strokeStyle = '#788ca0'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#18202c';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(state.message, 26, 550);
    ctx.fillStyle = '#faf3e2';
    ctx.beginPath(); ctx.roundRect(728, 528, 284, 34, 8); ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#546070';
    ctx.fillText('wind turns ' + state.plume.turnIn.toFixed(1) +
      ' s → ' + state.plume.heading, 744, 550);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#18202c';
    ctx.textAlign = 'center';
    ctx.fillText('WASD move · Shift dash (loud) · Space wait · E lift' +
      ' · Q coin toss · F vent steam · R retry', 512, 584);
    ctx.fillStyle = '#121c30';
    ctx.fillRect(0, 596, 1024, 44);
    ctx.fillStyle = '#f7ead2';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('48 SIDINGS × 8 WINDS = 384 LEVELS · 20 KINDS OF' +
      ' COVER · 1,152 MEDALS · BOT 384/384 UNSEEN', 512, 624);
    ctx.textAlign = 'left';
  }
  function drawChrome(ctx, state) {
    ctx.fillStyle = '#f0ead8';
    ctx.fillRect(0, 0, 1024, 640);
    header(ctx, state);
    rail(ctx, state);
    footer(ctx, state);
  }
  var api = { drawChrome: drawChrome, clock: clock };
  root.DrawChrome = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
