// Grading pays patience: unseen, under par, and the watch kept
// whole are the three medals a level can earn, 1,152 across the
// campaign. A near miss still grades, but never at S.
(function (root) {
  'use strict';
  function gradeRun(run) {
    var medals = 0;
    if (run.peakWary < 35) medals += 1;
    if (run.seconds <= run.parSeconds) medals += 1;
    if (run.kept >= run.watchValue) medals += 1;
    var grade = run.peakWary < 35 && medals === 3 ? 'S'
      : run.peakWary < 70 ? 'A' : run.peakWary < 100 ? 'B' : 'CAUGHT';
    return { grade: grade, medals: medals };
  }
  var api = { gradeRun: gradeRun, MEDALS_PER_LEVEL: 3 };
  root.Grade = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
