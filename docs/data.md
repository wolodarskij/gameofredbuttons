# Data files

## `data/rules.json`

The rule numbers of every mode.

| Key | Value | Function |
| --- | --- | --- |
| `tickMs` | 100 | Milliseconds of one tick. |
| `fireExponent` | 1.5 | Exponent of the size part in the fire test. |
| `minRadius` | 10 | Start size of each button. |
| `pressDelayTicks` | 1 | Ticks between a press and its result. |
| `malfunctionCooldown` | 50 | Ticks that a button stays dead after a malfunction. |
| `aiThinkTicks` | 10 | Ticks between two decisions of the computer player. |
| `aiJitter` | 0.3 | Part by which the target of the computer player changes. |
| `aiMaxTarget` | 0.85 | The target stays below this part of the best possible chance. |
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
| `startStats` | Growth 0.035, max size 120, reliability 0.40, dead hand 0.3. |
| `startPoints` | 3 points before the first fight. |
| `pointsPerWin` | 3 points after each win. |
| `gainPerPoint` | +0.008 growth, +20 max size, +0.08 reliability, +0.15 dead hand. |
| `limits` | Reliability and dead hand stop at 1. |
| `botAggression`, `botDefence` | The computer player that plays the challenger in `tools/play.mjs`. |

## `data/strings.json`

All user-visible text. New keys of The Challenger:

- `ui.subtitle`, `ui.menu.*Note`, `ui.menu.stamp`, `ui.menu.selected`, `ui.menu.retry`.
- `ui.help.title`, `ui.help.text`.
- `ui.challenger.*`: the requisition form, the tyrant ladder, the results and the final victory.
- `ui.game.you`, `ui.game.player`, `ui.game.cooldown`, `ui.game.hint.challenger`.
- `ui.stages`: the names of the six growth stages. `ui.plaque`: the text of the brass plate.
- `players.challenger`: name, description, malfunction and success reasons of the challenger.
