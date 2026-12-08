# Computer player

Path: `src/core/ai.js`

## Function

`aiWantsPress(rules, own, foe, roll)` returns true when the computer player presses now.

- `own` and `foe` are match sides with `stats` and `radius`.
- The target is `min(aiAggression, fireChance(maxRadius) * aiMaxTarget)`.
- `roll` (from the `ai` stream) changes the target by up to `aiJitter / 2` up or down.
- The player presses when its own fire chance reaches the target, or when the enemy fire chance reaches `aiDefence`.

## Used by

`src/core/match.js`.
