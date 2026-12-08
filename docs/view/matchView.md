# MatchView

Path: `src/view/matchView.js`

## Function

Connects one core `Match` to the scene and the display.

- Makes the `Match`, two `ButtonModel` objects (side 0 at +z, side 1 at -z) and a `LeaderModel` for each side
  with a picture. The challenger has no picture: the camera sits in that place.
- Puts each leader on its render layer `LEADER_LAYER[index]` (1 or 2).
- `update(dt, now)`: adds the frame time and calls `match.step()` once per `tickMs`, at most
  `TIMING.MAX_TICKS_PER_FRAME` per frame. Copies the radius, size part, fire chance and stage into the buttons.
- `press(index)`: sends the press of a human side.
- `handle(events)`: `press` sinks the cap, `malfunction` shakes the button and shows "Button too small!",
  `restart` makes the button red again, `fired` shows the shot ring and the white screen flash,
  `killed` starts a `Blast`, makes the leader fall and shakes the camera, `end` builds the story.
- `onEnd({ winner, story, sides })` runs `TIMING.END_SCREEN_DELAY` after the end, so the blast shows first.
- `dispose()`: disposes of the buttons, the leaders and the blasts.

## Uses

`src/core/match.js`, `src/core/story.js`, `src/view/buttonModel.js`, `src/view/leaderModel.js`,
`src/view/blast.js`, `src/view/hud.js`, `src/view/strings.js`.

## Used by

`src/view/app.js`.
