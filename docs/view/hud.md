# Hud

Path: `src/view/hud.js`

## Function

The display during a fight, in `#hud`.

- One brass plate for each side: the eyebrow (for example "Tyrant 2 of 4" or "Player 1"), the name, the fire
  chance on an amber display, the stage name, a size meter with a mark at the start of each stage, and a status line.
- Layout `solo`: the own plate at the lower left, the tyrant plate at the top. Layout `split`: one plate in the
  lower corner of each half, and a brass line between the halves.
- The control hint of the mode.

## Methods

- `update(match, rules, now)`: reads the match each frame. A new stage flashes the stage name.
  During a cooldown the status line shows the seconds to the restart.
- `status(index, text, kind, until)`: a status text such as "Button too small!".
- `hideHint()`, `clear()`.

## Uses

`src/view/strings.js`, `src/view/dom.js`, `src/core/match.js` (`BUTTON_PHASE`).

## Used by

`src/view/matchView.js`.
