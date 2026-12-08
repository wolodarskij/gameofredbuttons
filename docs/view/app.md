# App

Path: `src/view/app.js`

## Function

The application. It owns the one `WebGLRenderer`, the render loop (`setAnimationLoop`), the scene, the cameras,
the input and the flow between the screens.

## Parts

- Renderer: antialias, pixel ratio at most `CAMERA.MAX_PIXEL_RATIO`, ACES tone mapping, shadows.
  `scene.environment` is a PMREM of `RoomEnvironment`.
- Cameras: `cameras[0]` sits behind the button of side 0 (+z), `cameras[1]` behind the button of side 1 (-z).
  Each seat camera shows the leader layer of the other side only. `orbitCamera` circles the table in the menu.
- `render()`: one full view (menu, The Challenger) or a split screen with scissor viewports (Two Players, AI Match).
- `frame()`: updates the war room, the match view, the menu demo button and the camera shake, then renders.
- Input: `pointerdown` raycasts the click targets of the human sides in the viewport under the pointer.
  `pointermove` sets the hover look and the cursor. SPACE presses side 0, ENTER presses side 1 in Two Players.
- `flashScreen()` and `shake()` are off when the user asks for reduced motion.

## Flow

| Method | Screen |
| --- | --- |
| `showMenu()` | Main menu with the demo button. |
| `startChallenger()` | Makes a `ChallengerRun`, then the requisition form. |
| `showRequisition(message)` | Requisition form and tyrant ladder. |
| `fightChallenger()` | A fight against the next tyrant, first person, the challenger presses. |
| `challengerEnd()` | Win: points and next form, or the final victory. Loss or draw: fight the same tyrant again. |
| `chooseTwoPlayers()` | Leader choice for Player 1, then Player 2. |
| `startAiMatch()` | Two different leaders from the `draw` stream. |
| `startVersus(mode, first, other)` | A split screen match. Replay repeats the request. |

## Uses

`src/core/rng.js`, `src/core/rules.js`, `src/core/campaign.js`, all modules of `src/view/`, three.js and `RoomEnvironment`.

## Used by

`src/main.js`.
