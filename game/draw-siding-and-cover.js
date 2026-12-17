// Draws the dusk siding: teal ballast, amber platform, rails and
// sleepers, a lit carriage, wagons, coal, string bulbs and the
// signal. Saturated crimson cones go down first, then the
// near-white steam plume with its dashed cyan boundary, then
// cover, so white = hidden, red = seen, teal = open ground.
(function (root) {
  'use strict';
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }
  function ground(ctx) {
    ctx.fillStyle = '#16424e';
    ctx.fillRect(12, 60, 704, 460);
    ctx.fillStyle = '#1b4c58';
    for (var i = 0; i < 8; i += 2) ctx.fillRect(12 + i * 88, 60, 88, 460);
    ctx.fillStyle = '#0e2836';
    [[30, 44], [96, 62], [176, 38], [470, 54], [548, 40], [626, 64]]
      .forEach(function (b) {
        ctx.fillRect(b[0], 118 - b[1], 58, b[1]);
        ctx.fillStyle = '#ffd682';
        for (var k = 0; k < 6; k++) {
          ctx.fillRect(b[0] + 8 + (k % 3) * 16, 124 - b[1] +
            Math.floor(k / 3) * 14, 7, 7);
        }
        ctx.fillStyle = '#0e2836';
      });
    ctx.fillStyle = '#d6c4a4';
    ctx.beginPath();
    ctx.moveTo(12, 452); ctx.lineTo(716, 420);
    ctx.lineTo(716, 520); ctx.lineTo(12, 520);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#decdae';
    ctx.beginPath();
    ctx.moveTo(560, 300); ctx.lineTo(716, 286);
    ctx.lineTo(716, 520); ctx.lineTo(600, 520);
    ctx.closePath(); ctx.fill();
    [196, 392].forEach(function (baseY, track) {
      var slope = track ? 20 : 26;
      ctx.strokeStyle = '#5c422c'; ctx.lineWidth = 9;
      for (var s = 0; s < 17; s++) {
        var sx = 26 + s * 42, sy = baseY + slope * s / 16;
        ctx.beginPath(); ctx.moveTo(sx, sy - 16);
        ctx.lineTo(sx - 8, sy + 16); ctx.stroke();
      }
      ctx.strokeStyle = '#d6e0ea'; ctx.lineWidth = 4;
      [-11, 11].forEach(function (off) {
        ctx.beginPath(); ctx.moveTo(16, baseY + off);
        ctx.lineTo(712, baseY + slope + off); ctx.stroke();
      });
    });
    for (var bIdx = 0; bIdx < 13; bIdx++) {
      var bx = 44 + bIdx * 54;
      var by = 128 + 16 * Math.sin(bIdx / 12 * Math.PI);
      ctx.fillStyle = ['#ffbe50', '#ff7864', '#8ce6d2'][bIdx % 3];
      ctx.beginPath(); ctx.arc(bx, by + 8, 7, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = '#0c2230'; ctx.lineWidth = 7;
    ctx.strokeRect(16, 64, 696, 452);
  }
  function cones(ctx, state) {
    state.guards.forEach(function (guard) {
      var pts = root.VisionCones.conePolygon(guard, state.layout.cover);
      ctx.beginPath();
      pts.forEach(function (p, i) {
        if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.fillStyle = guard.wary >= 70
        ? 'rgba(218,22,36,0.93)' : 'rgba(226,30,42,0.89)';
      ctx.fill();
      ctx.strokeStyle = '#800812'; ctx.lineWidth = 4; ctx.stroke();
    });
  }
  function steamPlume(ctx, plume) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(plume.cx, plume.cy, plume.rx, plume.ry, 0, 0, 7);
    ctx.fillStyle = 'rgba(248,253,255,0.97)';
    ctx.fill();
    ctx.setLineDash([16, 10]);
    ctx.strokeStyle = '#0891b2'; ctx.lineWidth = 5; ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(222,242,252,0.75)';
    for (var i = 0; i < 14; i++) {
      var px = plume.cx - plume.rx * 0.7 + (i * 53) % (plume.rx * 1.4);
      var py = plume.cy - plume.ry * 0.5 + (i * 37) % plume.ry;
      ctx.beginPath(); ctx.arc(px, py, 20 + (i % 4) * 8, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function coverPiece(ctx, rect) {
    if (rect.kind === 'passenger carriage') {
      ctx.fillStyle = '#343a4a';
      rr(ctx, rect.x - 6, rect.y - 16, rect.w + 12, 22, 9); ctx.fill();
      ctx.fillStyle = '#7a2c34';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
      ctx.fillStyle = '#ffde8c';
      for (var i = 0; i < 5; i++) {
        rr(ctx, rect.x + 14 + i * (rect.w - 28) / 5, rect.y + 14, 26, 28, 4);
        ctx.fill();
      }
      ctx.fillStyle = '#f5be28';
      ctx.fillRect(rect.x, rect.y + rect.h - 18, rect.w, 6);
    } else if (rect.kind === 'freight wagon') {
      ctx.fillStyle = '#266068';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 8); ctx.fill();
      ctx.fillStyle = '#c99654';
      [8, 52, 96].forEach(function (dx) {
        ctx.fillRect(rect.x + dx, rect.y - 34, 42, 36);
      });
    } else if (rect.kind === 'coal pile') {
      ctx.fillStyle = '#222632';
      ctx.beginPath();
      ctx.moveTo(rect.x, rect.y + rect.h);
      ctx.lineTo(rect.x + rect.w / 2, rect.y);
      ctx.lineTo(rect.x + rect.w, rect.y + rect.h);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#c99654';
      rr(ctx, rect.x, rect.y, rect.w, rect.h, 6); ctx.fill();
      ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  function watchAndExit(ctx, state) {
    var w = state.layout.watch;
    ctx.fillStyle = '#463022';
    ctx.fillRect(w.x - 30, w.y + 22, 60, 12);
    ctx.fillStyle = '#f5be28';
    ctx.beginPath(); ctx.arc(w.x, w.y, 27, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8c6414'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath(); ctx.arc(w.x, w.y, 19, 0, 7); ctx.fill();
    ctx.strokeStyle = '#28241c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w.x, w.y); ctx.lineTo(w.x, w.y - 13);
    ctx.moveTo(w.x, w.y); ctx.lineTo(w.x + 10, w.y + 5); ctx.stroke();
    var e = state.layout.exit;
    ctx.fillStyle = '#168c5c';
    rr(ctx, e.x, e.y, e.w, e.h, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT ↓', e.x + e.w / 2, e.y + 28);
  }
  function drawScene(ctx, state) {
    ground(ctx);
    cones(ctx, state);
    steamPlume(ctx, state.plume);
    if (state.ventBurst && state.ventBurst.t > 0) {
      ctx.beginPath();
      ctx.ellipse(state.ventBurst.x, state.ventBurst.y, 92, 66, 0, 0, 7);
      ctx.fillStyle = 'rgba(248,253,255,0.95)'; ctx.fill();
      ctx.setLineDash([12, 8]);
      ctx.strokeStyle = '#0891b2'; ctx.lineWidth = 4; ctx.stroke();
      ctx.setLineDash([]);
    }
    state.layout.cover.forEach(function (rect) { coverPiece(ctx, rect); });
    watchAndExit(ctx, state);
  }
  var api = { drawScene: drawScene, rr: rr };
  root.DrawSiding = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
