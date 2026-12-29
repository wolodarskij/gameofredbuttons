# Hud

Path: `src/view/hud.js`

## Function

The display during a fight, in `#hud`.

- One brass plate for each side: the eyebrow (for example "Tyrant 2 of 4" or "Player 1"), the name, the fire
  chance on an amber display, the stage name, a size meter, and a status line. The meter has a mark at the start of each stage (`rules.stages`)
  and stripes from `rules.overheatStart` on, where the button can overheat.
- The control hint of the mode.

## Layout

| Layout | Plates | Hint |
| --- | --- | --- |
| `solo` | The tyrant plate at the top left, the own plate at the bottom left. | Bottom right. |
| `split`, wide window | One narrow plate at the top outer corner of each half. A brass line between the halves. | Top middle. |
| `split`, tall window | One plate at the top left of each half. A brass line between the halves. | Top right. |

No plate covers a button or a leader.

## States of a button

`off(side)` gives the state of a button that cannot fire:

| State | When | Display |
| --- | --- | --- |
| `destroyed` | The side is dead. | `ui.game.fireChanceNone`, `ui.game.state.destroyed`, an empty meter, a grey plate. |
| `fired` | The button fired. | `ui.game.fireChanceNone`, `ui.game.state.fired`, an empty meter. |
| `overheated` | The button overheated. | `ui.game.fireChanceNone`, `ui.game.state.overheated` with the seconds to the restart, an empty meter. |
| `cooldown` | After a malfunction. | `ui.game.fireChanceNone`, `ui.game.state.cooldown` with the seconds to the restart, an empty meter. |

A button with a press that has no result yet keeps its last values.

## Methods

- `update(match, rules, now)`: reads the match each frame. `now` is the fight clock in milliseconds,
  which stops during a pause. A new stage flashes the stage name.
- `status(index, text, kind, until)`: a status text such as "Button too small!". The kind `bad reason` is
  a sentence in normal case that wraps inside the plate.
- `hideHint()`, `hide()` (the end screen is open), `clear()`.

## Uses

`src/view/strings.js`, `src/view/dom.js`, `src/core/match.js` (`BUTTON_PHASE`, `SIDE_STATE`).

## Used by

`src/view/matchView.js`.
