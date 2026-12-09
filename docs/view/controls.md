# Controls

Path: `src/view/controls.js`

## Function

The two small buttons in `#controls`: Pause and Sound.

- The Sound button shows on each screen. Its text is `ui.sound.on` or `ui.sound.off`.
- The Pause button (`ui.pause.button`) shows only during a fight that runs.
- Solo layout and menu: the buttons are at the top right. Split layout: at the bottom middle in a wide window,
  at the right, below the brass line, in a tall window.
- A button gives the focus back after a click, so SPACE and ENTER do not press it again.

## Methods

- `new Controls(root, onPause, onSound)`.
- `setFight(layout)`: `solo`, `split`, or null when no fight runs.
- `setPause(visible)`: shows or hides the Pause button.
- `setSound(enabled)`: the text of the Sound button.

## Uses

`src/view/strings.js`, `src/view/dom.js`.

## Used by

`src/view/app.js`.
