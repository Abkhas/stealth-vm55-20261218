// The playable loop: move the raccoon, ride the steam, watch
// the crimson cones clip around cover, lift the golden watch
// and get down the siding unseen. Space pays the wait toll,
// F vents steam at its printed price, Q tosses a coin, E lifts,
// R retries, N takes the next of the 384 levels after a grade.
(function () {
  'use strict';
  var canvas = document.getElementById('siding');
  var ctx = canvas.getContext('2d');
  var levelIndex = 163; // level 164, the cover level
  var state = GameState.newRun(levelIndex);
  var keys = {};
  var last = performance.now();
  var humTimer = 0;

  document.addEventListener('keydown', function (event) {
    keys[event.key.toLowerCase()] = true;
    if (state.over) {
      if (event.key.toLowerCase() === 'n') {
        levelIndex = (levelIndex + 1) % 384;
        state = GameState.newRun(levelIndex);
        state.wary = 0; state.peakWary = 0; state.seconds = 0;
      }
      if (event.key.toLowerCase() === 'r') restart();
      return;
    }
    var key = event.key.toLowerCase();
    if (key === ' ') {
      event.preventDefault();
      PricedMoves.applyWait(state);
      state.seconds += state.plume.turnIn;
      state.plume.turnIn = 0.01;
    } else if (key === 'f' && state.ventCharges > 0) {
      state.ventCharges -= 1;
      PricedMoves.applyVent(state);
      SidingAudio.hiss();
    } else if (key === 'q') {
      CoinVent.tossCoin(state, state.player.x + 150, state.player.y - 90);
      SidingAudio.clatter();
    } else if (key === 'e') {
      var w = state.layout.watch;
      if (Math.hypot(state.player.x - w.x, state.player.y - w.y) < 64) {
        state.player.hasWatch = true;
        state.message = 'Watch lifted. Now down the siding unseen.';
        SidingAudio.lift();
      }
    } else if (key === 'r') {
      restart();
    }
  });
  document.addEventListener('keyup', function (event) {
    keys[event.key.toLowerCase()] = false;
  });
  canvas.addEventListener('click', function (event) {
    var rect = canvas.getBoundingClientRect();
    var tx = (event.clientX - rect.left) * 1024 / rect.width;
    var ty = (event.clientY - rect.top) * 640 / rect.height;
    if (!state.over) {
      CoinVent.tossCoin(state, tx, ty);
      SidingAudio.clatter();
    }
  });

  function restart() {
    state = GameState.newRun(levelIndex);
    state.wary = 0; state.peakWary = 0; state.seconds = 0;
    state.message = 'Steam hides you. The wind is moving it.';
  }

  function blocked(x, y) {
    return state.layout.cover.some(function (rect) {
      return rect.blocksCone && x > rect.x - 8 && x < rect.x + rect.w + 8 &&
        y > rect.y - 4 && y < rect.y + rect.h + 10;
    });
  }

  function step(dt) {
    if (state.over) return;
    state.seconds += dt;
    SteamWind.step(state.plume, dt);
    if (state.ventBurst) state.ventBurst.t -= dt;
    state.guards.forEach(function (g) { Patrols.stepGuard(g, dt); });

    var dash = keys['shift'];
    var speed = dash ? 205 : 118;
    var mx = (keys['d'] || keys['arrowright'] ? 1 : 0) -
      (keys['a'] || keys['arrowleft'] ? 1 : 0);
    var my = (keys['s'] || keys['arrowdown'] ? 1 : 0) -
      (keys['w'] || keys['arrowup'] ? 1 : 0);
    var moving = mx !== 0 || my !== 0;
    if (moving) {
      var norm = Math.hypot(mx, my);
      var nx = state.player.x + mx / norm * speed * dt;
      var ny = state.player.y + my / norm * speed * dt;
      nx = Math.max(30, Math.min(700, nx));
      ny = Math.max(84, Math.min(506, ny));
      if (!blocked(nx, state.player.y)) state.player.x = nx;
      if (!blocked(state.player.x, ny)) state.player.y = ny;
    }

    var inSteam = SteamWind.contains(state.plume,
      state.player.x, state.player.y) ||
      CoinVent.ventCovers(state, state.player.x, state.player.y);
    var seen = false, closeness = 0;
    var noise = Footfall.noiseRadius(state.player.x, state.player.y,
      dash, moving);
    state.guards.forEach(function (guard) {
      var dist = Math.hypot(state.player.x - guard.x,
        state.player.y - guard.y);
      if (!inSteam && VisionCones.sees(guard, state.player.x,
          state.player.y, state.layout.cover)) {
        seen = true;
        closeness = Math.max(closeness, 1 - dist / guard.range);
        guard.wary = Math.min(100, guard.wary + dt * 42);
        guard.alert = guard.wary >= 70 ? '!' : '?';
      } else if (noise > dist) {
        guard.lookAt = { x: state.player.x, y: state.player.y };
        guard.alert = '?';
        guard.wary = Math.min(100, guard.wary + dt * 10);
      } else {
        guard.wary = Detection.cool(guard.wary, dt, inSteam);
      }
    });
    if (seen) {
      state.wary = Detection.rise(state.wary, dt, closeness);
    } else {
      state.wary = Detection.cool(state.wary, dt, inSteam);
    }
    state.peakWary = Math.max(state.peakWary, state.wary);
    if (state.wary >= 70 && state.nearMissArmed && !seen) {
      state.nearMissArmed = false;
      Patrols.rememberNearMiss(state.guards, { x: 180, y: 180 });
      state.message = 'NEAR MISS — steam saved you · watch is WARY' +
        ' · cools 76% → 18% in 6 s';
      SidingAudio.hush();
    }
    if (state.wary < 35) state.nearMissArmed = true;
    humTimer -= dt;
    if (humTimer <= 0) { humTimer = 0.9; SidingAudio.hum(state.wary); }

    if (state.wary >= 100) {
      state.over = true;
      state.result = Grade.gradeRun({ peakWary: 100,
        seconds: state.seconds, parSeconds: state.spec.parSeconds,
        kept: 0, watchValue: state.spec.watchValue });
      state.message = 'Caught in the lantern light. Press R to retry.';
    }
    var e = state.layout.exit;
    if (state.player.hasWatch && state.player.x > e.x &&
        state.player.y > e.y - 6) {
      state.over = true;
      state.result = Grade.gradeRun({ peakWary: state.peakWary,
        seconds: state.seconds, parSeconds: state.spec.parSeconds,
        kept: state.kept, watchValue: state.spec.watchValue });
      state.message = 'UNSEEN — GRADE ' + state.result.grade + ' · ' +
        state.result.medals + ' of 3 medals · kept $' +
        state.kept.toLocaleString('en-US') + ' · N for next level';
    }
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    DrawChrome.drawChrome(ctx, state);
    DrawSiding.drawScene(ctx, state);
    DrawActors.drawActors(ctx, state);
    if (state.over) {
      ctx.fillStyle = 'rgba(18,28,48,0.82)';
      ctx.beginPath(); ctx.roundRect(212, 240, 420, 130, 16); ctx.fill();
      ctx.fillStyle = '#f7ead2';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.result.grade === 'CAUGHT' ? 'CAUGHT'
        : 'UNSEEN — GRADE ' + state.result.grade, 422, 300);
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(state.result.medals + ' of 3 medals · peak wary ' +
        Math.round(state.peakWary) + '% · N next · R retry', 422, 336);
      ctx.textAlign = 'left';
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
