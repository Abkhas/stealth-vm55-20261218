# THE STEAM SIDING

[![make.fun](https://make.fun/badge/best-stealth-game-20261216-1200.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![rank](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm55-20261218/rank.svg)](https://make.fun/c/best-stealth-game-20261216-1200)
[![reward](https://make.fun/badge/best-stealth-game-20261216-1200/Abkhas/stealth-vm55-20261218/reward.svg)](https://make.fun/c/best-stealth-game-20261216-1200)

**Steam hides you. The wind is moving it.**
A raccoon lifts the $1,080 golden pocket watch from a dusk train
siding where one drifting plume of locomotive steam is safe
ground — for 2.6 more seconds. SLIP NOW through the steam (seen
+0%, keep $1,080), WAIT for the wind to turn (toll −$44, Marta
resets to the top of her patrol), or VENT STEAM and make cover
anywhere (seen +84%, noise 5, every head turns). No free safe
move, and the prices are printed on the rail before you commit.

Safe ground and danger are opposites at a glance: the steam is a
near-white plume inside a dashed cyan boundary, the conductors'
vision cones are saturated crimson raycast-clipped by carriages,
wagons and coal piles, and the dusk ballast is deep teal — white
is hidden, red is seen, teal is open ground. Four conductors in
navy coats and peaked caps, each one scarf, lantern and tell:
Marta Vane (red scarf, keys jingle — heard, not seen — wary 76%
and losing interest), Theo Lark (blue, nods off in 0.8 s), Ines
Rook (gold, looks away in 1.4 s), Bram Holt (purple, turns in
1.4 s). Peaking at 70–99% is a near miss: the watch goes WARY, a
gold ring marks the raccoon, Marta remembers and hunts the wrong
siding, and hiding in the steam cools wary 76% to 18% in 6 s.
Footfall is measured too — sleepers mask steps, ballast
crunches, the platform rings. A tossed coin clatters a conductor
around; vented steam is instant cover at a printed price.

**384 levels (48 sidings × 8 winds), 1,152 medals, 20 kinds of
cover, 16 conductor kinds** — every count summed from the
campaign data by `tools/verify.mjs`, which also runs a patience
bot (wait in the steam, move only while the plume covers the
next leg, never dash) through **all 384 levels unseen**, worst
wary peak 18.4%.

Play: WASD/arrows move, Shift dash (loud), Space WAIT (toll
−$44), E lift the watch, Q/click toss a coin, F vent steam, R
retry, N next level after a grade. Serve the folder and open
`game/index.html` in a desktop browser; no network, no build.
Verify with `node tools/verify.mjs`; re-render the judge
screenshots with `python3 tools/render-screenshots.py`. Sound
(rail hum rising with wary, key jingle, steam hiss, coin
clatter, near-miss hush) is synthesized, with on-screen labels
for silent play.
