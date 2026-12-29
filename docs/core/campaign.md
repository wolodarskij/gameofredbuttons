# ChallengerRun

Path: `src/core/campaign.js`

## Function

The run of the Campaign: the next tyrant, the points and the upgrade levels of the challenger's button.

## Members

- `UPGRADE_STATS`: `growth`, `reliability`, `doomsdayChance`. The max size takes no points: the fire chance
  comes from the size as a part of the max size, so a larger max size only makes a button slower.
- `index`: the number of beaten tyrants. `opponentId`: the id of the next tyrant, null after the last.
- `points`: points that are not spent. `levels`: points spent on each stat. `beaten`: ids of beaten tyrants.
- `value(stat)`: `startStats[stat] + level * gainPerPoint[stat]`, for a stat of `UPGRADE_STATS`.
- `stats()`: the start stats with all upgrades. The max size is the start value.
- `canRaise(stat)`, `raise(stat)`: spends one point. A stat in `limits` takes no point above its limit.
- `snapshot()`: a copy of the levels when the form opens. `canLower(stat, floor)`, `lower(stat, floor)`:
  takes back one point, but not below the snapshot. Points of an earlier form stay spent.
- `recordWin()`: the next tyrant comes, and `pointsPerWin` points arrive when the run is not finished.
- `recordDraw()`: the tyrant is finished too, and `pointsPerDraw` points arrive when the run is not finished.
- `recordLoss()`: the same tyrant waits, and `pointsPerLoss` points arrive.
- `finished`: true after the last tyrant.

## Used by

`src/view/app.js`, `src/view/screens.js`, `tools/play.mjs`, `tools/test.mjs`.
