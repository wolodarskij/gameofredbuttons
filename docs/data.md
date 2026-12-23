# Data files

## `data/rules.json`

The rule numbers of every mode.

| Key | Value | Function |
| --- | --- | --- |
| `tickMs` | 100 | Milliseconds of one tick. |
| `fireExponent` | 2.2 | Exponent of the size part in the fire test. |
| `minRadius` | 10 | Start size of each button. |
| `pressDelayTicks` | 1 | Ticks between a press and its result. |
| `malfunctionCooldown` | 45 | Ticks that a button stays dead after a malfunction. |
| `aiThinkTicks` | 10 | Ticks between two decisions of the computer player. |
| `aiJitter` | 0.3 | Part by which the target of the computer player changes. |
| `aiMaxTarget` | 0.9 | The target stays below this part of the best possible chance. |
| `defaultStats` | object | Fills the missing stats of a leader. |
| `stages` | `[0, 0.15, 0.3, 0.5, 0.7, 0.9]` | Start of each growth stage, as a part of the way to full size. |

## `data/players.json`

The leaders: `id`, `image`, `country`, `stats` (`growth`, `maxRadius`, `reliability`, `doomsdayChance`,
`aiAggression`, `aiDefence`). No text.

## `data/challenger.json`

| Key | Function |
| --- | --- |
| `id` | `challenger`. The key of the text under `players.challenger`. |
| `order` | The tyrants of a run: `kim`, `putin`, `trump`, `agi`. |
| `startStats` | Growth 0.098, max size 120, reliability 0.40, dead hand 0.3. |
| `startPoints` | 3 points before the first fight. |
| `pointsPerWin` | 3 points after each win. |
| `gainPerPoint` | +0.0224 growth, +0.08 reliability, +0.15 dead hand. The max size takes no points. |
| `limits` | Reliability and dead hand stop at 1. |
| `botAggression`, `botDefence` | The computer player that plays the challenger in `tools/play.mjs`. |

## `data/editor.json`

The fields of the rules editor (`src/editor/rulesEditor.js`). No text.

| Key | Function |
| --- | --- |
| `stats` | One entry for each leader stat: `type` (`number` or `int`), `min`, `max`, `step`, `unit`. |
| `files.rules`, `files.challenger` | The fields of the file, in their order: `path` (a dot path), `type`, and for a number `min`, `max`, `step`, `unit`. |

The types `stats` (a group of stats), `stages` (the starts of the growth stages) and `order` (the order of the
tyrants) have their own fields. A missing `unit` shows no unit. The unit names are `editor.unit.<unit>` in `strings.json`.

## `data/strings.json`

All user-visible text. Keys of the Campaign and the screens:

- `ui.menu.*Note`, `ui.menu.stamp`, `ui.menu.selected`, `ui.menu.retry`.
- `ui.help.title`, `ui.help.text`.
- `ui.challenger.*`: the requisition form, the tyrant ladder, the results and the final victory.
- `ui.game.you`, `ui.game.player`, `ui.game.cooldown`, `ui.game.hint.challenger`.
- `ui.game.fireChanceNone` and `ui.game.state.*`: the display of a button that cannot fire.
  `ui.game.playerWins`: the result title of Two Players.
- `ui.stats.*`: the names of the stats on each screen. `ui.challenger.gain`: the gain of one point.
- `ui.story.doomsdaySilent`: the story line of a dead hand that made no press.
- `ui.pause.*`: the pause card. `ui.sound.*`: the sound button.
- `ui.stages`: the names of the six growth stages. `ui.plaque`: the text of the brass plate.
- `ui.challenger.yourName`: the label of the name field.
- `players.challenger`: name ("Player", when the player types none), description, malfunction and success reasons of the challenger.
  The challenger is the leader of a young nuclear country and none of the four tyrants of `data/players.json`.
  `players.challenger.description`, `ui.challenger.intro`, `ui.menu.challengerNote` and the help text `ui.help.text` say this to the player.
- `editor.*`: the texts of `editor.html`. `editor.field.<file>.<path>` and `editor.stat.<name>` are the
  descriptions of the values in the rules editor.
