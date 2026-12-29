# App

Path: `src/view/app.js`

## Function

The application. It owns the one `WebGLRenderer`, the render loop (`setAnimationLoop`), the scene, the cameras,
the input, the sound, the pause and the flow between the screens.

## Parts

- Renderer: antialias, pixel ratio at most `CAMERA.MAX_PIXEL_RATIO`, ACES tone mapping, shadows.
  `scene.environment` is a PMREM of `RoomEnvironment`.
- Cameras: `cameras[0]` sits behind the button of side 0 (+z), `cameras[1]` behind the button of side 1 (-z).
  Each seat camera shows the leader layer of the other side only. `orbitCamera` circles the table in the menu.
- `placeSeatCameras()`: puts the two cameras on their seats at the start of each match.
  `blowBack(index)`: the side died, and its camera moves back and up in `CAMERA.AWAY_SECONDS`, so the view shows
  the whole blast. `shake()` shakes both cameras for `CAMERA.SHAKE_SECONDS`.
- `views()`: the parts of the window that show a camera. One view (menu, Campaign), or two views
  (Two Players, AI Match): side by side in a wide window, side 1 above side 0 in a tall window.
- `placeMaps()`: gives the war room the maps of the two sides, at the start and the end of a match and after a
  change of the window size. The region of a leader is on the side of the view that the plate does not cover.
- `render()`: draws each view with its scissor and viewport.
- `frame()`: updates the war room, the match view, the menu demo button and the cameras, then renders.
  A fight with an open pause card gets no update.
- `cloud`: the one cloud texture of all blasts. `glow`: the one glow texture.
- `flashScreen()`, `shake()` and the camera move of `blowBack()` are off when the user asks for reduced motion.

## Input

- `pick(event)`: finds the view under the pointer and raycasts the click target of that side only.
  A side without a person has no click target. Thus a view takes a click only for its own button.
- `pointerdown` presses the picked button. `pointermove` sets the hover look and the cursor.
- Keys: SPACE presses side 0. ENTER presses side 1 in Two Players. ESC opens and closes the pause card.
  M turns the sound off and on. A held key does not repeat.
- A key that the player types in the name field is no key of the game.
- `fightRuns()`: a match exists, has no end yet and has no pause. Only then a press counts.

## Sound and pause

- `toggleSound()`: changes `Sound.enabled` and the text of the sound button.
- `pause()`: stops the fight clock, holds the sound and shows the pause card. `resume()` continues.
  A fight that ended does not pause.
- `fightOver()`: the match ended; the Pause button goes away.

## Flow

| Method | Screen |
| --- | --- |
| `showMenu()` | Main menu with the demo button. |
| `startChallenger()` | Makes a `ChallengerRun`, then the requisition form. |
| `showRequisition(message)` | Requisition form and tyrant ladder. |
| `fightChallenger()` | A fight against the next tyrant, first person, the challenger presses. Its name comes from `playerName()`. |
| `challengerEnd()` | Win or draw: points and the form for the next tyrant, or the final victory. Loss: a point and the form for the same tyrant. |
| `chooseTwoPlayers()` | Leader choice for Player 1, then Player 2. |
| `startAiMatch()` | Two different leaders from the `draw` stream. |
| `startVersus(mode, first, other)` | A split screen match. Replay repeats the request. |
| `startMatch(mode, setup, onEnd)` | Ends the match before, places the cameras, sets the sound layout and the controls, makes the `MatchView`. |
| `endMatch()` | Disposes of the match view and ends a pause. |

`versusTitle()` gives the result title. Two Players names the player: `ui.game.playerWins`.

## Uses

`src/core/rng.js`, `src/core/rules.js`, `src/core/campaign.js`, all modules of `src/view/`, three.js and `RoomEnvironment`.

## Used by

`src/main.js`.
