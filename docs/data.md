# Data files

## `data/rules.json`

The rule numbers of every mode.

| Key | Value | Function |
| --- | --- | --- |
| `tickMs` | 100 | Milliseconds of one tick. |
| `fireExponent` | 2.2 | Exponent of the size part in the fire test. |
| `minRadius` | 10 | Start size of each button. |
| `pressDelayTicks` | 1 | Ticks between a press and its result. |
| `malfunctionCooldown` | 80 | Ticks that a button stays dead after a malfunction or after it overheats. |
| `malfunctionKeep` | 0.4 | Part of the growth that a button keeps after a press that did not fire. |
| `overheatStart` | 0.6 | Part of the way to full size from which a button can overheat. It is the start of the stage "Glowing". |
| `overheatRate` | 0.005 | Chance to overheat in one tick at full size. |
| `aiThinkTicks` | 10 | Ticks between two decisions of the computer player. |
| `aiJitter` | 0.3 | Part by which the target of the computer player changes. |
| `aiMaxTarget` | 0.9 | The target stays below this part of the best possible chance. |
| `defaultStats` | object | Fills the missing stats of a leader. |
| `stages` | `[0, 0.15, 0.3, 0.45, 0.6, 0.85]` | Start of each growth stage, as a part of the way to full size. |

## `data/players.json`

The five leaders `trump`, `kim`, `putin`, `xi` and `agi`: `id`, `image`, `country`, `costume`, `stats` (`growth`, `maxRadius`, `reliability`, `doomsdayChance`,
`aiAggression`, `aiDefence`). No text.

`costume` holds the `style` (`suit`, `longTie` or `tunic`) and the colors of the leader at the table
(`docs/view/leaderModel.md`):

| Leader | Costume |
| --- | --- |
| `trump` | Navy suit, white shirt, long red tie. |
| `kim` | Black closed tunic with buttons and a red badge. |
| `putin` | Charcoal suit, pale blue shirt, dark burgundy tie. |
| `xi` | Black suit, white shirt, golden yellow tie. |
| `agi` | Grey suit, black shirt, turquoise tie. |

`xi` (picture `svg/xi.svg`) has growth 0.17, max size 160, reliability 0.75, dead hand 0.5, `aiAggression` 42
and `aiDefence` 28.

Each leader has a press habit:

| Leader | `aiAggression` | `aiDefence` | Habit |
| --- | --- | --- | --- |
| `kim` | 25 | 60 | Presses early. |
| `putin` | 15 | 70 | Presses often with a small button. |
| `xi` | 42 | 28 | Presses when the enemy button becomes dangerous. |
| `trump` | 55 | 90 | Waits for a big button. |
| `agi` | 50 | 60 | Presses before its button becomes too hot. |

## `data/maps.json`

The map contours behind each leader, without names. `tools/make_maps.mjs` makes the file. Do not edit it by hand.
Each leader id has `focus` (the region of the leader) and `around` (the contours around it). Both are lists of
lines. A line is a flat list `x, y, x, y` from the center of the region, in parts of the map height. `y` points down.

| Leader | Region |
| --- | --- |
| `trump` | Greenland. |
| `kim` | North Korea. |
| `putin` | Crimea, and the Zaporizhzhia region with Mala Tokmachka. |
| `xi` | Taiwan. |
| `agi` | Northern Virginia with its data centers: Loudoun, Fairfax and Prince William County. |

`src/main.js` loads the file, `src/view/warRoom.js` shows it.

## `data/challenger.json`

| Key | Function |
| --- | --- |
| `id` | `challenger`. The key of the text under `players.challenger`. |
| `order` | The tyrants of a run: `kim`, `putin`, `xi`, `trump`, `agi`. |
| `startStats` | Growth 0.14, max size 120, reliability 0.6, dead hand 0.25. |
| `startPoints` | 3 points before the first fight. |
| `pointsPerWin` | 3 points after each win. |
| `pointsPerDraw` | 1 point after a draw. The draw finishes the tyrant. |
| `pointsPerLoss` | 1 point after a loss. |
| `gainPerPoint` | +0.006 growth, +0.03 reliability, +0.25 dead hand. The max size takes no points. |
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

- `ui.menu.*Note`, `ui.menu.stamp`, `ui.menu.selected`.
- `ui.help.title`, `ui.help.text`.
- `ui.challenger.*`: the requisition form, the tyrant ladder, the results and the final victory.
- `ui.game.you`, `ui.game.player`, `ui.game.hint.challenger`.
- `ui.game.fireChanceNone` and `ui.game.state.*`: the display of a button that cannot fire.
  `ui.game.state.cooldown` holds the seconds to the restart.
  `ui.game.playerWins`: the result title of Two Players.
- `ui.game.state.overheated`, `ui.game.buttonOverheated`, `ui.story.overheat`, `ui.story.overheats`: a button that overheated.
- `ui.challenger.afterWin`, `afterDraw`, `afterLoss`: the message of the form after a fight.
  `ui.challenger.victoryText`, `victoryDrawText`: the text of a run that ends with a win or with a draw.
- `ui.stats.*`: the names of the stats on each screen. `ui.challenger.gain`: the gain of one point.
- `ui.story.doomsdaySilent`: the story line of a dead hand that made no press.
- `ui.pause.*`: the pause card. `ui.sound.*`: the sound button.
- `ui.stages`: the names of the six growth stages. `ui.plaque`: the text of the brass plate.
- `ui.challenger.yourName`: the label of the name field.
- `players.<id>.malfunctionReasons`: the reasons of a malfunction. The plate shows one at each malfunction,
  and the story uses the ones that the fight showed. `ui.game.buttonTooSmall` replaces an empty list.
- `players.challenger`: name ("Player", when the player types none), description, malfunction and success reasons of the challenger.
  The challenger is the leader of a young nuclear country and none of the five tyrants of `data/players.json`.
  The last 12 malfunction reasons take their subjects from the film "Dr. Strangelove", the novel "Catch-22",
  the film "WarGames" and the history of the Cold War. They name no country and no real person.
  `players.challenger.description`, `ui.challenger.intro`, `ui.menu.challengerNote` and the help text `ui.help.text` say this to the player.
- `editor.*`: the texts of `editor.html`. `editor.field.<file>.<path>` and `editor.stat.<name>` are the
  descriptions of the values in the rules editor.
