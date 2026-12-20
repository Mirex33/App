# Pebble Garden Mechanics Prototype

This is a static browser prototype for a simpler stone-based puzzle mechanic.

Open `index.html` in a browser.

Prototype goals:

- Test whether placing colored pebbles feels immediately understandable.
- Demonstrate group clearing with three or more connected pebbles.
- Show marked flower beds growing from seed bed to sprout to flower.
- Seed one opening sprout so the first clear blooms into a visible flower bed.
- Test level-specific targets of 2-5 flowers within 6-10 moves.
- Preview strategic placements for the selected pebble without solving the puzzle.
- Reward consecutive bed-growing moves with a lightweight Flow streak.
- Grade completed rounds against a reference move count.
- Show moves used, bed-clearing moves, best Flow, and a persistent personal best.
- Give failed rounds a concrete near-miss message and an immediate retry.
- Provide a compact pause sheet with persistent sound and haptic toggles.
- Use lightweight generated audio cues for placement, clearing, growth, and blooming.
- Include five independently authored levels with verified winning and losing routes.
- Show the next tray so players can plan beyond the current three pebbles.
- Test distant beds, multi-bed clears, an occupied crossing, and delayed large matches.
- Store a separate personal best for every level and advance after a win.
- Render generated pebble, sprout, and flower art inside compact gameplay masks.
- Show a calmer, more tactile direction than the route-based prototype.
- Keep the rules simple enough for a first iPhone game.

This is not the final visual design or production code.

Run the deterministic level check with:

```sh
node prototypes/pebble-garden/game.test.js
```
