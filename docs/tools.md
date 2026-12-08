# Tools

## `tools/test.mjs`

Run: `node tools/test.mjs`. Exits with code 1 when a test fails.

Tests: one seed twice gives the same run, two seeds differ, the fire test at full and start size, the stage
index, a shot kills and wins, the dead hand gives a draw, a malfunction starts the cooldown and the restart,
and the run of The Challenger (order, points, take back, limits, end after AGI).

## `tools/play.mjs`

Headless runs of The Challenger with bots and no renderer.

- `node tools/play.mjs --seed 42`: one run, as JSON.
- `node tools/play.mjs --seeds 100`: seeds 1 to 100, a summary: finished runs, fights and minutes per run, losses per tyrant.

The bot spends its points in turn on the four stats and plays as a computer player with `botAggression` and
`botDefence` of `data/challenger.json`. It exports `playRun()` and `playFight()` for `test.mjs`.

## Uses

`src/core/*.js`, `data/rules.json`, `data/challenger.json`, `data/players.json`.
