// Sixteen conductor kinds, four on watch at a time. The cover
// four are named people with a scarf colour, a tell you can hear
// or time, and a state the roster prints live: Marta remembers,
// Theo nods off, Ines looks away, Bram turns on a count.
(function (root) {
  'use strict';
  var ROSTER = [
    { name: 'Marta Vane', scarf: '#c8282c', tell: 'keys jingle',
      state: 'remembers · route changed', wary: 76 },
    { name: 'Theo Lark', scarf: '#2c6ebe', tell: 'lantern dips',
      state: 'nods off in 0.8 s', wary: 12 },
    { name: 'Ines Rook', scarf: '#c49614', tell: 'timetable glance',
      state: 'looks away in 1.4 s', wary: 34 },
    { name: 'Bram Holt', scarf: '#7c40aa', tell: 'boot scrape',
      state: 'turns in 1.4 s', wary: 48 }
  ];
  var EXTRA = ['Odette Fenn', 'Caspar Wray', 'Ludo Marr', 'Petra Sol',
    'Amos Quill', 'Ruth Ember', 'Silas Vane', 'Nora Flint',
    'Ezra Holt', 'Mabel Rook', 'Otto Lark', 'Vera Crane'];
  var kinds = ROSTER.concat(EXTRA.map(function (name, i) {
    return { name: name, scarf: ['#2e8b74', '#b05a2a', '#4a5aa8',
      '#8a2a5a'][i % 4], tell: 'lantern sway',
      state: 'patrols the far siding', wary: 20 + (i * 7) % 40 };
  }));
  var api = { kinds: kinds, roster: ROSTER, count: kinds.length };
  root.ConductorKinds = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
