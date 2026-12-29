# MatchView

Path: `src/view/matchView.js`

## Function

Connects one core `Match` to the scene, the display and the sound.

- Makes the `Match`, two `ButtonModel` objects (side 0 at +z, side 1 at -z) and a `LeaderModel` for each side
  with a picture. The challenger has no picture: the camera sits in that place.
- Puts each leader on its render layer `LEADER_LAYER[index]` (1 or 2).
- `clock`: the time of the fight in milliseconds. The `App` does not call `update()` during a pause, so the
  clock, the match and all animations of the fight stop.
- `update(dt)`: adds the frame time and calls `match.step()` once per `tickMs`, at most
  `TIMING.MAX_TICKS_PER_FRAME` per frame. Copies the radius, size part, fire chance and stage into the buttons.
  A higher stage plays the stage sound.
- `press(index)`: sends the press of a human side. `hitTarget(index)`: the click target of a human side, or null.

## Setup

`setup.sides` holds two objects `{ id, name, image, costume, stats, ai, human, eyebrow }`. `costume` goes to the
`LeaderModel`.

## Events

| Event | View |
| --- | --- |
| `press` | The cap sinks, the leader leans to the table, the press sound. A dead hand press shows "Dead hand" on the plate. |
| `malfunction` | The button shakes and smokes, the leader shakes, a reason on the plate, the malfunction sound. |
| `overheat` | As `malfunction`, but the plate shows "Button overheated!" for `TIMING.STATUS_TEXT`. |
| `restart` | The button is red again. |
| `fired` | The shot ring and the white screen flash. |
| `deadHand` | The alarm sound. |
| `killed` | A `Blast`, the leader falls, the blast sound, the cameras shake, the camera of the dead side moves back. |
| `end` | The story. The hint and the Pause button go away. |

`onEnd({ winner, story, sides })` runs `TIMING.END_SCREEN_DELAY` of fight time after the end, so the blast shows
first. The display hides at that moment.

`dispose()`: disposes of the buttons, the leaders and the blasts.

## Malfunction reasons

- `showMalfunction(index)`: shows a reason of `players.<id>.malfunctionReasons` for `TIMING.STATUS_REASON`.
  A failed dead hand press and an empty list show "Button too small!" for `TIMING.STATUS_TEXT`.
- `nextReason(id)`: draws a reason from the `caption` stream. `App.unusedReasons` holds the reasons that no
  fight has shown, so a reason comes again only after all the others of that player.
- The story takes its malfunction reasons from the ones that the fight showed.

## Uses

`src/core/match.js`, `src/core/story.js`, `src/view/buttonModel.js`, `src/view/leaderModel.js`,
`src/view/blast.js`, `src/view/hud.js`, `src/view/sound.js` (through the `App`), `src/view/strings.js`.

## Used by

`src/view/app.js`.
