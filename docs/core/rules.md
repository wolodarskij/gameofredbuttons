# Rules

Path: `src/core/rules.js`

## Functions

- `makeStats(rules, stats)`: fills the missing stats with `rules.defaultStats`.
- `firePart(rules, stats, radius)`: `min(1, reliability * (radius / maxRadius) ^ fireExponent)`.
- `fireChance(rules, stats, radius)`: the same in percent, rounded.
- `sizePart(rules, stats, radius)`: the part of the way from `minRadius` to `maxRadius`, from 0 to 1.
- `stageIndex(rules, part)`: the index of the last entry of `rules.stages` that is not above `part`.
- `overheatChance(rules, stats, radius)`: the chance to overheat in one tick. It is 0 up to the size part `overheatStart`
  and rises in a straight line to `overheatRate` at full size.
- `keptRadius(rules, radius)`: the radius after a press that did not fire: `minRadius` plus `malfunctionKeep` of the growth.
- `fullSizeTicks(rules, stats)`: ticks from the start size to the full size.

## Uses

Nothing.

## Used by

`src/core/match.js`, `src/core/ai.js`, `src/main.js`, `src/view/app.js`, `src/view/screens.js`, `tools/*.mjs`.
