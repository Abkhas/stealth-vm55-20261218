// The twenty kinds of cover in the siding. Each kind says whether
// it blocks a vision cone outright, how tall it stands against a
// lantern, and what crossing behind it sounds like. Cones are
// raycast against these rectangles, so a notch in the crimson is
// a real blind spot the player can stand in.
(function (root) {
  'use strict';
  var KINDS = [
    ['passenger carriage', true, 'sleepers'],
    ['freight wagon', true, 'ballast'],
    ['coal pile', true, 'ballast'],
    ['crate stack', true, 'platform'],
    ['mail sacks', false, 'platform'],
    ['luggage trolley', false, 'platform'],
    ['water tower leg', true, 'ballast'],
    ['signal post', false, 'ballast'],
    ['lamp post', false, 'platform'],
    ['barrel row', true, 'platform'],
    ['tender tank', true, 'ballast'],
    ['buffer stop', true, 'sleepers'],
    ['points lever frame', false, 'ballast'],
    ['ash pit wall', true, 'ballast'],
    ['tool shed', true, 'platform'],
    ['tarpaulin heap', false, 'ballast'],
    ['milk churns', false, 'platform'],
    ['sleeper stack', true, 'sleepers'],
    ['brake van step', false, 'sleepers'],
    ['steam plume', true, 'sleepers']
  ].map(function (row, i) {
    return { id: i, name: row[0], blocksCone: row[1], surface: row[2] };
  });
  var api = { kinds: KINDS, count: KINDS.length,
    byName: function (name) {
      return KINDS.filter(function (k) { return k.name === name; })[0];
    } };
  root.CoverKinds = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
