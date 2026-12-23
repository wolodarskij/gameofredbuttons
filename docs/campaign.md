# CampaignRun (`js/campaign.js`)

`CampaignRun` holds the rules of the Campaign mode: the order of the tyrants, the points and the upgrades of the player's button.

## Members

- `UPGRADE_STATS`: `growth`, `reliability`, `doomsdayChance`. The max size takes no points.
- `index`: the number of beaten tyrants. `total`: the number of tyrants. `finished`: `true` after the last tyrant.
- `opponentId`: the id of the next tyrant, `null` after the last tyrant.
- `points`: the points that are not spent. `levels`: the points spent on each stat.
- `value(stat)`: `startStats[stat] + level * gainPerPoint[stat]`.
- `stats()`: the start stats with all upgrades.
- `canRaise(stat)`, `raise(stat)`: spend one point. A stat in `limits` does not go above its limit.
- `snapshot()`, `canLower(stat, floor)`, `lower(stat, floor)`: take back a point, but only a point of the open form.
- `recordWin()`: the next tyrant comes, and `pointsPerWin` points arrive when the run is not finished.

## Dependencies and Callers

It uses the object of `data/campaign.json` and `RULES.STAT_TOLERANCE`. `GameManager` makes one `CampaignRun` for each run. `RequisitionForm` reads and changes it.
