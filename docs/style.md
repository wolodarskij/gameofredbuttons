# Style

Path: `style/style.css`

## Function

The look of the overlay over the 3D war room.

- Tokens: `--bunker`, `--felt`, `--paper`, `--red`, `--brass`, `--amber`, `--ink`. Display face Strangelove,
  type face Courier New, display digits Consolas.
- Paper cards: index cards with ruled lines, a red margin and a red rubber stamp.
- Brass plates: the display during a fight. Amber displays (`.led`) show the numbers.
- Teletype tape: the story on the end screen, with feed holes on both edges.
- `#flash`: the white flash of a shot.
- Scale: the root font size comes from the window (`clamp(13px, min(1.25vw, 2.2vh), 34px)`), and the overlay
  uses `rem`. Thus the overlay has the same part of the window at each window size.
- A screen that is taller than the window scrolls from its top.
- Small labels use the bold type face. The display face is for headings only, with a thin outline.
- `.leader-row`, `.leader-card`: the leader choice. The five cards fit in one row of a wide window.
- `.stats`: the stats of a button as a list of names and values.
- `.plate-off`, `.plate-destroyed`: a plate of a button that cannot fire. `.hud-hidden`: the end screen is open.
- `.controls`, `.control`: the Pause and Sound buttons. `.pause-card`: the pause card.
- A tall window (`orientation: portrait`): the split screen has one half above the other, and the plates,
  the hint and the controls move.
- Focus outlines in amber. `prefers-reduced-motion` stops all CSS animations and transitions.

## Used by

`index.html`.
