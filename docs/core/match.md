# Match

Path: `src/core/match.js`

## Function

One match of two sides. The view calls `step()` once per tick and `press(index)` on input.
`step()` returns the events of the tick. The match holds no timer, no picture and no input.

## Constants

- `SIDE_STATE`: `DEAD` 0, `ALIVE` 1, `WINNER` 2.
- `BUTTON_PHASE`: `growing` (takes presses), `pressed` (result not known), `cooldown` (dead after a malfunction or after it overheats),
  `gone` (fired, or the side is dead).

## Constructor

`new Match(rules, sides, streams)`. `sides`: two objects `{ id, stats, ai }`. `streams`: a `RandomStreams`.

## Methods

- `press(index)`: starts a press when `canPress(index)`. Returns false when the button ignores the press.
- `step()`: adds one tick. First the presses of the earlier ticks give their result, then each live side grows.
  A computer side thinks each `aiThinkTicks` ticks. A side in cooldown counts down and starts again from its `restartRadius`.
  A growing button above `overheatStart` can overheat (`overheatChance()`, stream `overheat`). It then loses all its growth.
- `coolDown(side, restartRadius, overheated)`: the start of the cooldown. After a press that did not fire, `restartRadius` is
  `keptRadius()`. After overheating it is `minRadius`, and `side.overheated` is true until the restart.
- `fireChance(index)`, `sizePart(index)`, `stage(index)`: values for the display.
- `drain()`: returns and clears the events that wait.

## Events

| Type | Fields | Meaning |
| --- | --- | --- |
| `press` | `side`, `radius`, `forced` | A button went down. `forced` is a dead hand press. |
| `malfunction` | `side`, `radius` | The press did not fire. |
| `overheat` | `side`, `radius` | The button overheated without a press. |
| `restart` | `side` | The cooldown ended. |
| `fired` | `side`, `radius`, `doomsday` | The press fired. |
| `killed` | `side` | The side died. |
| `deadHand` | `side` | The dead hand of the side presses. |
| `doomsday` | `side`, `pressed`, `fired: false` | The dead hand did not press (`pressed` false), or pressed and did not fire. |
| `end` | `winner` | The match ended. `winner` is a side index or null for a draw. |

## Log

`log` holds `start`, `press`, `overheat`, `doomsday` and `end` entries with `time` in milliseconds. `buildStory()` reads it.
A `doomsday` entry holds `pressed` and `fired`: no press, a press that did not fire, or a press that fired.

## Uses

`src/core/rules.js`, `src/core/ai.js`.

## Used by

`src/view/matchView.js`, `tools/play.mjs`, `tools/test.mjs`.
