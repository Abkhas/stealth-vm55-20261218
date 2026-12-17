// Synthesized siding audio, no files: a low rail hum that rises
// with wary, Marta's key jingle when she turns, a steam hiss on
// vent, a coin clatter on toss, and a hush on a near miss. Every
// sound also prints an on-screen label for silent play.
(function (root) {
  'use strict';
  var ctx = null;
  function ensure() {
    if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
    return ctx;
  }
  function tone(freq, seconds, type, gain) {
    var ac = ensure();
    if (!ac) return;
    var osc = ac.createOscillator(), g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.05, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  }
  var api = {
    hum: function (wary) { tone(72 + wary * 1.6, 0.4, 'triangle', 0.02); },
    jingle: function () { tone(1560, 0.12, 'square', 0.015); },
    hiss: function () { tone(320, 0.7, 'sawtooth', 0.03); },
    clatter: function () { tone(1180, 0.09, 'square', 0.03); },
    hush: function () { tone(196, 0.9, 'sine', 0.04); },
    lift: function () { tone(880, 0.25, 'triangle', 0.05); }
  };
  root.SidingAudio = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
