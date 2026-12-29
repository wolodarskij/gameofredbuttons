# Game of Red Buttons

This file tells Claude how the project works and how to change it.
This document uses ASD-STE100 Simplified Technical English.

## Project

Game of Red Buttons is a browser game. World leaders sit at the two ends of a table, each with a red nuclear button.
Each button grows with time. A bigger button has a higher chance to fire.
A smaller button has a higher chance to malfunction. A button near full size can overheat.
The idea comes from the Trump quote about a nuclear button that is "much bigger and more powerful".

The game is vanilla JavaScript ES modules with three.js. The browser loads the modules through an import map.
There is no build step and no package manager.

## How to run

The game loads JSON files and ES modules with `fetch()`. Browsers do not permit this from a `file://` URL.
A local HTTP server is necessary.

On Windows, start `play.bat` in the repository root. It finds Python or Node.js,
starts the server and opens the browser. Close the window to stop the server.

To start the server manually, use one of these commands in the repository root.
Then open `http://localhost:8000`. Add `?seed=<n>` to the URL to start the random streams with a seed.

```bash
python -m http.server 8000
```

Alternative:

```bash
npx serve -l 8000
```

The file `.claude/launch.json` has the same server for the Claude preview tool.

## Editors

`editor.html` edits the texts (`data/strings.json`) and the gameplay rules (`data/rules.json`, the stats in
`data/players.json`, `data/challenger.json`). Only the editor server can save: start `editor.bat`, or run
`python tools/editor_server.py` and open `http://127.0.0.1:8000/editor.html`. The editor server also serves the game.
Play-test in the editors opens the game with the saved files.

Tests and headless runs of the core use Node.js:

```bash
node tools/test.mjs
node tools/play.mjs --seed 42
node tools/play.mjs --seeds 100
```

## Structure

The documentation of each module is in `docs/`. Start with `docs/index.md`.

| File | Function |
| --- | --- |
| `play.bat` | Windows launcher. Starts a local server and opens the browser. |
| `index.html` | The import map for three.js, the overlay elements and `src/main.js`. |
| `data/strings.json` | All user-visible text. Keys are dot paths, for example `ui.menu.back`. |
| `data/players.json` | Leader configuration without text: `id`, `image`, `country`, `costume`, `stats`. |
| `data/maps.json` | The map contours behind each leader. `tools/make_maps.mjs` makes it. |
| `data/rules.json` | Game rules and numbers: tick, fire exponent, cooldown, computer player, default stats, growth stages. |
| `data/challenger.json` | The Campaign: order of the tyrants, start stats, points, gain per point, limits. |
| `src/core/` | The rules of the game. No DOM, no three.js, no `Math.random`. |
| `src/core/rng.js` | `RandomStreams`: seeded named random streams. |
| `src/core/rules.js` | Fire chance, size part, growth stage, full size time. |
| `src/core/match.js` | `Match`: one match of two sides, driven by ticks. Takes presses, emits events, keeps a log. |
| `src/core/ai.js` | `aiWantsPress()`: the decision of the computer player. |
| `src/core/campaign.js` | `ChallengerRun`: the run of the Campaign, points and upgrades. |
| `src/core/story.js` | `buildStory()`: the match log as end screen lines. |
| `src/view/` | The three.js view and the DOM overlay. It holds no game rule. |
| `src/view/app.js` | `App`: renderer, render loop, cameras, input, flow between the screens. |
| `src/view/matchView.js` | `MatchView`: connects one `Match` to the 3D models and the display. |
| `src/view/buttonModel.js` | `ButtonModel`: the 3D red button with its growth stages. |
| `src/view/leaderModel.js` | `LeaderModel`: a leader at the table. |
| `src/view/blast.js` | `Blast`: the 3D nuclear blast. |
| `src/view/warRoom.js` | `WarRoom`: table, ring lamp, maps, lights. |
| `src/view/screens.js` | `Screens`: main menu, leader choice, requisition form, help, pause card, end screen. |
| `src/view/hud.js` | `Hud`: the brass plates during a fight. |
| `src/view/controls.js` | `Controls`: the Pause and Sound buttons. |
| `src/view/sound.js` | `Sound`: the sound effects, made with the Web Audio API. The game has no sound files. |
| `src/view/playerName.js` | The name that the player types, kept in `localStorage`. |
| `src/view/look.js` | Visual constants: colors, sizes, positions, animation times. |
| `src/main.js` | Entry point. Loads the JSON files and makes the `App`. |
| `editor.html`, `editor.bat` | The editors of the texts and the rules. `editor.bat` starts the editor server and opens the page. |
| `src/editor/` | The editors: `main.js` (page), `store.js` (a data file and its save), `textEditor.js`, `checks.js`, `rulesEditor.js`. |
| `data/editor.json` | The fields of the rules editor: type, range, step, unit. |
| `tools/editor_server.py` | Serves the game and the editors, and writes the data files that the editors save. |
| `tools/` | `test.mjs` tests the core. `play.mjs` plays headless runs with bots. `make_maps.mjs` makes `data/maps.json`. |
| `3dpart/three/` | three.js 0.187.0 (`three.module.js`, `three.core.js`, `RoomEnvironment`). Do not change. |
| `svg/`, `img/`, `font/` | Pictures and the Strangelove font. |

## Game flow

1. `main.js` loads the five JSON files. It joins `players.json` with the names in `strings.json`.
2. The main menu shows Campaign, Two Players, AI Match and How to play. A demo button in the middle of the
   table grows through all stages again and again.
3. Campaign: the player fights the tyrants in the order of `challenger.json` (Kim, Putin, Xi, Trump, AGI).
   The camera is first person, behind the own button. The tyrant sits at the other end of the table.
   - A requisition form comes before each fight. The player spends points on growth,
     reliability and dead hand. A point can be taken back on the same form, not later.
     The max size takes no points, because a larger max size only makes a button slower.
   - The player types their own name on the form. The fight and the story show it. The browser keeps it.
     An empty field gives `players.challenger.name` ("Player").
   - A draw finishes the tyrant too, but gives fewer points than a win.
   - A loss gives a point. The form opens again, then the fight starts against the same tyrant. Beaten tyrants stay beaten.
   - The run ends after AGI.
4. Two Players: each player picks a leader. AI Match: the leaders are drawn from the `draw` stream.
   Both modes use a split screen: each half shows the first-person view of one side.
   The halves are side by side in a wide window, and one above the other in a tall window.
   The camera of a side does not show its own leader (render layers `LEADER_LAYER`).
   A click counts only for the button of the half under the pointer.
5. `Match.step()` advances one tick of `rules.tickMs`. Each growing button gains `growth`.
   A press sinks the button. The result comes after `pressDelayTicks`.
6. The fire test compares the `fire` stream with the fire part of the radius at the press.
   - Fired: the side becomes `WINNER`. The other side is killed.
   - Not fired: the button is dead for `malfunctionCooldown` ticks, then grows again with `malfunctionKeep` of its growth.
   - A button above `overheatStart` can overheat without a press (`overheat` stream). It is dead for the same time and
     starts again from the start size.
7. A killed side that was `ALIVE` uses the dead hand with its `doomsdayChance` (`doomsday` stream).
   The dead hand presses the button one more time. It can turn a victory into a draw.
   The camera of a killed side moves back, so the view shows the blast.
8. The end screen shows the result, the story of the match on a teletype tape, and the actions.
   It takes the focus after a short delay, so a key for the button does not start an action.
9. ESC or the Pause button opens the pause card with Continue and Main menu. The match, its clock and its
   sound stop while the card is open.
10. Each press, malfunction, new growth stage, dead hand alarm and blast has a sound. M or the Sound button
    turns the sound off and on.

## Game rules and numbers

All numbers are in `data/rules.json` and `data/challenger.json`.

- Button radius: `minRadius` (10) to the player `maxRadius`.
- Tick: `tickMs` (100 ms).
- Fire test: `random < reliability * (radius / maxRadius) ^ fireExponent (2.2)`.
  A button at full size fires with the reliability of the side. A button at the start size almost never fires.
- A button of a leader needs one to two minutes to grow to full size. Each screen shows this time as "Full size in".
- After a malfunction, the button is dead for `malfunctionCooldown` (80) ticks, then it keeps `malfunctionKeep` (0.4) of its growth.
- Overheating: from the size part `overheatStart` (0.6) on, each tick has a chance to overheat. It rises to `overheatRate`
  (0.005) at full size. The button loses all its growth. The meter shows this part with stripes.
  `overheatStart` is the start of the stage "Glowing". Keep the two values equal, because the help text names the red glow.
- Growth stages: `stages` holds the start of each stage as a part of the way to full size.
  0 Toy, 1 Armed (hazard collar), 2 Hot (warning lamps), 3 Guarded (steel guard), 4 Glowing (red halo, the button can overheat),
  5 Much bigger (sparks and a brass plate). The names are `ui.stages` in `strings.json`.
- The computer player thinks each `aiThinkTicks` ticks. It presses when its own fire chance is more than its
  target, or when the enemy fire chance is more than its panic value. `aiJitter` changes the target each time.
  `aiMaxTarget` (0.9) keeps the target below the best possible chance.
- Per-player stats come from `data/players.json`. `defaultStats` in `rules.json` fills missing values.
- The challenger: `startStats`, `startPoints` (3), `pointsPerWin` (3), `pointsPerDraw` (1), `pointsPerLoss` (1), `gainPerPoint` for growth, reliability and
  dead hand, and `limits` for the chances.
- The display shows a button that cannot fire with "Fire chance --" and its state: Dead (cooldown), Fired or Destroyed.
- Each screen shows the stats of a button with the names of `ui.stats` (`Screens.statsBlock()`).
- Each system draws from its own named stream: `fire`, `overheat`, `doomsday`, `ai`, `story`, `draw`, `caption`.
- Keys: SPACE presses button 1. ENTER presses button 2 in Two Players mode. ESC pauses a fight. M turns the sound off and on.

## Match log and story

`Match` records these entries: `start`, `press` (radius, fired), `overheat` (radius), `doomsday` (pressed, fired), `end` (winner).
A dead hand that made no press has its own story line (`ui.story.doomsdaySilent`).
`buildStory()` converts them into lines. The sentences come from `ui.story.*` in `strings.json`.
Consecutive failed presses of one side become one line with a count. Overheated buttons of one side do the same.
A malfunction shows a random phrase from `players.<id>.malfunctionReasons` on the plate of that side. No phrase
comes again before all the others of that player. The story uses the phrases that the fight showed.
A failed dead hand press shows `ui.game.buttonTooSmall`. A press that fires takes a phrase from
`players.<id>.successReasons`. When a list is empty, the story uses `ui.story.genericReason` or `ui.story.genericSuccess`.
The challenger has its own lists under `players.challenger`.

## Rules for code changes

- A change of a game rule applies to every mode: Campaign, Two Players and AI Match.
- Put all user-visible text in `data/strings.json`. Do not write text in JavaScript files.
- Get text with `t("key")` or `t("key", { name: value })` from `src/view/strings.js`.
- Do not use the word "Challenger" in the text of the game. It is only the name of the own leader in the code.
- Put all text of one player under `players.<id>` in `strings.json`.
- Put player configuration without text in `data/players.json`. Put rule numbers in `data/rules.json`.
- `src/core/` imports nothing from `src/view/` and no three.js. It touches no DOM and never calls `Math.random`.
- `src/view/` holds no game rule. It reads the match state and sends commands.
- Put visual numbers and colors in `src/view/look.js`. Do not write magic numbers in the view files.
  The numbers of the sounds are in the table `SOUND` of `src/view/sound.js`.
- The overlay uses `rem`. The root font size comes from the window size, so the overlay scales with the window.
- Make one `WebGLRenderer` and drive it with `renderer.setAnimationLoop()`.
- Call `dispose()` on each geometry, material and texture that the view removes.
- Keep vanilla JavaScript ES modules. Do not add a build step or a bundler.
- Use `const` and `let`. Do not use `var`.
- Use arrow functions for callbacks. Do not use `var self = this`.
- Use four spaces for indentation.
- Write comments, commit messages and documents in ASD-STE100 Simplified Technical English.
- Run `node tools/test.mjs` before you say that a change of the core works.

## Roadmap

1. Quotes of the politicians. Put them in `players.<id>.quotes` in `strings.json`.
   Show a random quote when the player presses the button.
2. A second language. Copy `strings.json` to a new file with the same keys. Add a language switch to `loadStrings()`.
