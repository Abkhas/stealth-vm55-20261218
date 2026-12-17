// Conductors are tall navy silhouettes with a peaked cap, a
// roster-coloured scarf and a lit lantern; the raccoon is grey
// with a bandit mask and a ringed tail inside a gold near-miss
// ring. Name pills print each conductor's live state and timer,
// so the watch list in the scene matches the rail roster.
(function (root) {
  'use strict';
  function pill(ctx, cx, cy, label, dark) {
    ctx.font = 'bold 13px sans-serif';
    var w = ctx.measureText(label).width + 26;
    ctx.beginPath();
    ctx.roundRect(cx - w / 2, cy - 13, w, 26, 13);
    ctx.fillStyle = dark ? '#0a2c3e' : '#fff8ea';
    ctx.fill();
    ctx.strokeStyle = dark ? '#78dcf5' : '#5a6478';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = dark ? '#ffffff' : '#18202c';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx, cy + 5);
  }
  function conductor(ctx, guard) {
    var x = guard.x, y = guard.y;
    var flip = Math.cos(guard.angle) >= 0 ? 1 : -1;
    ctx.fillStyle = 'rgba(255,214,110,0.85)';
    ctx.beginPath(); ctx.arc(x + 30 * flip, y + 12, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#1e2c4e';
    ctx.beginPath(); ctx.roundRect(x - 17, y - 10, 34, 42, 9); ctx.fill();
    ctx.strokeStyle = '#0a1022'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = guard.scarf;
    ctx.fillRect(x - 17, y - 10, 34, 9);
    ctx.strokeStyle = '#c8aa5a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x, y + 30); ctx.stroke();
    ctx.fillStyle = '#f2c99a';
    ctx.beginPath(); ctx.arc(x, y - 19, 12, 0, 7); ctx.fill();
    ctx.fillStyle = '#162240';
    ctx.beginPath(); ctx.arc(x, y - 32, 15, Math.PI, 0); ctx.fill();
    ctx.fillStyle = guard.scarf;
    ctx.fillRect(x - 15, y - 33, 30, 5);
    ctx.fillStyle = '#f5be28';
    ctx.beginPath(); ctx.arc(x, y - 36, 4, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffecaa';
    ctx.beginPath();
    ctx.roundRect(x + 30 * flip - 9, y, 18, 24, 3); ctx.fill();
    ctx.strokeStyle = '#463414'; ctx.lineWidth = 3; ctx.stroke();
    if (guard.alert) {
      ctx.fillStyle = guard.alert === '!' ? '#c01e1e'
        : guard.alert === 'Z' ? '#2471a3' : '#e67e22';
      ctx.beginPath(); ctx.arc(x + 25, y - 45, 13, 0, 7); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(guard.alert, x + 25, y - 39);
    }
    pill(ctx, x, y - 66, guard.name.split(' ')[0] + ' ' +
      Math.round(guard.wary) + '% · ' + guard.state);
  }
  function raccoon(ctx, state) {
    var x = state.player.x, y = state.player.y;
    if (state.wary >= 70) {
      ctx.strokeStyle = '#f5be28'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(x, y, 38, 0, 7); ctx.stroke();
    }
    ctx.strokeStyle = '#78828c'; ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 10);
    ctx.quadraticCurveTo(x - 44, y - 2, x - 50, y - 24);
    ctx.stroke();
    ctx.fillStyle = '#343a46';
    [[-34, 2], [-45, -10], [-50, -22]].forEach(function (p) {
      ctx.beginPath(); ctx.arc(x + p[0], y + p[1], 8, 0, 7); ctx.fill();
    });
    ctx.fillStyle = '#8c949e';
    ctx.beginPath(); ctx.ellipse(x, y + 4, 28, 18, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#343a46'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#969ea8';
    ctx.beginPath(); ctx.arc(x + 19, y - 9, 17, 0, 7); ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262a36';
    ctx.fillRect(x + 4, y - 16, 30, 12);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(x + 15, y - 11, 3, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 27, y - 11, 3, 0, 7); ctx.fill();
    if (state.player.hasWatch) {
      ctx.fillStyle = '#f5be28';
      ctx.beginPath(); ctx.arc(x + 6, y - 24, 8, 0, 7); ctx.fill();
    }
    var inSteam = root.SteamWind.contains(state.plume, x, y) ||
      root.CoinVent.ventCovers(state, x, y);
    pill(ctx, x, y - 66, inSteam ? 'YOU · hidden in steam'
      : 'YOU · exposed', true);
  }
  function drawActors(ctx, state) {
    state.guards.forEach(function (g) { conductor(ctx, g); });
    raccoon(ctx, state);
    pill(ctx, 356, 84, 'Steam hides you. The wind is moving it.');
    pill(ctx, 452, 450, 'STEAM — HIDDEN HERE', true);
    pill(ctx, 330, 492, root.Footfall.SURFACES[
      root.Footfall.surfaceAt(state.player.x, state.player.y)].label);
  }
  var api = { drawActors: drawActors, pill: pill };
  root.DrawActors = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
