# Pebble Garden Levels And Art

Updated: 2026-12-20
Branch: `codex/original-levels`

## Level Progression

The prototype contains five deterministic, independently authored levels. The original introductory board remains; four new layouts replace its rotated and recolored variants. Each level has a verified winning route and a tested losing route. The reference routes establish reachable grading targets, not proven shortest solutions. Difficulty and replay appeal still need first-time-player testing.

| Level | Goal | Limit | Target route | Main lesson |
| --- | ---: | ---: | ---: | --- |
| First Bloom | 2 flowers | 8 moves | 6 moves | Learn the two-stage bed cycle |
| Twin Banks | 2 flowers | 10 moves | 8 moves | Distribute colors between distant beds and change selection order |
| Four Together | 4 flowers | 6 moves | 4 moves | Connect several beds through one shared center |
| Shared Root | 4 flowers | 10 moves | 9 moves | Clear the blue crossing before connecting red and green groups |
| Long Way Home | 5 flowers | 10 moves | 8 moves | Prepare separate pairs, then join a five-stone group |

Level length deliberately varies: Four Together is a short combination puzzle between longer rounds. On Long Way Home, clearing the lower red trio too soon leaves the upper bed unfinished. The next tray is visible below the current tray, giving players information for planning. Every move within the limit has a scheduled stone; retries never fall back to random draws.

The level arrows remain open in the browser prototype so every board can be reviewed directly. A production build can replace this with sequential unlocking.

## Level Data

Each level defines:

- stable identifier and display name,
- target flower count,
- move limit and target route,
- marked beds and starting growth,
- starter pebbles,
- deterministic tray sequence.

Layouts explicitly define their own beds, starting stones, growth, trays, and solution coordinates. Solution entries can specify a color when tray order matters. New versioned level IDs keep records from the old rotated boards separate from the replacement puzzles.

## Generated Game Art

The first gameplay asset set was generated with the built-in ImageGen workflow and saved at 256 by 256 pixels for the browser prototype.

Assets:

- `design/assets/game/pebble-red.png`
- `design/assets/game/pebble-blue.png`
- `design/assets/game/pebble-green.png`
- `design/assets/game/pebble-yellow.png`
- `design/assets/game/pebble-purple.png`
- `design/assets/game/sprout.png`
- `design/assets/game/flower.png`
- `design/assets/game/garden-soil-texture.png`

Art direction:

- cozy stylized 3D clay render,
- direct top-down gameplay view,
- matte tactile surfaces,
- warm upper-left lighting,
- bold silhouettes that remain readable around 40 pixels,
- restrained texture and no decorative scene elements.

The board uses the generated soil as one continuous play surface. Subtle pressed pockets replace the previous card-like cells, while flower beds use soft planted rims and deeper soil shadows. A restrained raised frame keeps the board legible without returning to a schematic grid.

The current generator output includes a baked checkerboard backdrop rather than a true alpha channel. The browser prototype safely crops the pebble art inside existing oval masks and crops the botanical art inside compact silhouettes. Before native production, regenerate or properly extract clean-alpha master assets.

## Acceptance Checks

- Every level can be won using its stored target route.
- Reference routes complete in 6, 8, 4, 9, and 8 moves.
- Legal unproductive routes lose at the move limit, and retry restores the board.
- Starting boards contain no already-complete groups or duplicate placements.
- Placement previews agree with actual flower growth.
- Occupied cells and completed rounds reject further placements.
- Winning advances to the next level.
- The last level restarts instead of advancing past the set.
- Personal bests are stored independently for each level.
- Previous and next arrows disable at the ends of the set.
- Generated art remains readable on the compact board.
- The gameplay screen still fits a 375 by 667 viewport.

## Next Iteration

1. Observe first-time players on levels one through five; record attempts, completion time, and whether they retry voluntarily.
2. Tune layouts and move limits using those observations before increasing the level count.
3. Add sequential level unlocking and a compact level-complete map.
4. Produce clean-alpha native assets and engraved pebble identifiers for color accessibility.
