// Cover numbers are measured, not claimed. This sums the
// campaign tables, runs the patience bot over all 384 levels,
// re-measures the near-miss recovery curve and the priced-move
// constants, and prints the only totals the cover may print.
// Run: node tools/verify.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const campaign = require('../game/campaign-sidings-and-winds.js');
const cover = require('../game/cover-kinds.js');
const conductors = require('../game/conductor-kinds.js');
const detection = require('../game/detection-and-wary.js');
const priced = require('../game/priced-moves.js');
const bot = require('../game/bot-verifies-every-level.js');

const report = {
  ...campaign.TOTALS,
  coverKinds: cover.count,
  conductorKinds: conductors.count,
  bot: bot.verifyAll(campaign),
  recovery: detection.recoveryCurve(),
  waitToll: priced.WAIT_TOLL,
  ventSeen: priced.VENT_SEEN,
  coverLevel: campaign.levelSpec(163),
  recoveryLevel: campaign.levelSpec(236),
};
console.log(JSON.stringify(report, null, 2));

if (report.bot.unseen !== report.bot.levels) {
  console.error(`bot failed: ${report.bot.unseen}/${report.bot.levels} unseen`);
  process.exit(1);
}
if (report.levels !== 384 || report.medals !== 1152 ||
    report.coverKinds !== 20 || report.conductorKinds !== 16) {
  console.error('campaign totals drifted from the cover');
  process.exit(1);
}
if (report.coverLevel.watchValue !== 1080 ||
    report.recoveryLevel.watchValue !== 1126) {
  console.error('watch values drifted from the cover');
  process.exit(1);
}
if (report.bot.worstPeak !== 18.4 ||
    report.recovery.from !== 76 || report.recovery.to !== 18 ||
    report.recovery.seconds !== 6) {
  console.error('bot peak or recovery curve drifted from the cover');
  process.exit(1);
}
