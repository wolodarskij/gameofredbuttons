# Game of Red Buttons: documentation

The game is a three.js browser game with vanilla JavaScript ES modules. `index.html` maps `three` and
`three/addons/` to `3dpart/three/` with an import map and loads `src/main.js`.

## Modules

| Page | Module |
| --- | --- |
| `docs/main.md` | `src/main.js`: entry point |
| `docs/data.md` | `data/*.json`: rules, leaders, the challenger, text |
| `docs/core/rng.md` | `src/core/rng.js`: seeded random streams |
| `docs/core/rules.md` | `src/core/rules.js`: fire chance and growth stages |
| `docs/core/match.md` | `src/core/match.js`: one match |
| `docs/core/ai.md` | `src/core/ai.js`: the computer player |
| `docs/core/campaign.md` | `src/core/campaign.js`: the run of the Campaign |
| `docs/core/story.md` | `src/core/story.js`: the story of a match |
| `docs/view/app.md` | `src/view/app.js`: renderer, loop, input, flow |
| `docs/view/matchView.md` | `src/view/matchView.js`: a match in the 3D view |
| `docs/view/buttonModel.md` | `src/view/buttonModel.js`: the 3D button and its growth stages |
| `docs/view/leaderModel.md` | `src/view/leaderModel.js`: a leader at the table |
| `docs/view/blast.md` | `src/view/blast.js`: the nuclear blast |
| `docs/view/warRoom.md` | `src/view/warRoom.js`: the room, the table and the lights |
| `docs/view/screens.md` | `src/view/screens.js`: the overlay screens |
| `docs/view/playerName.md` | `src/view/playerName.js`: the name that the player types |
| `docs/view/hud.md` | `src/view/hud.js`: the display during a fight |
| `docs/view/sound.md` | `src/view/sound.js`: the sound effects |
| `docs/view/controls.md` | `src/view/controls.js`: the Pause and Sound buttons |
| `docs/view/textures.md` | `src/view/textures.js`: canvas textures |
| `docs/view/support.md` | `src/view/look.js`, `src/view/strings.js`, `src/view/dom.js` |
| `docs/editor/editor.md` | `editor.html`, `src/editor/main.js`, `style/editor.css`, `editor.bat`: the editors |
| `docs/editor/store.md` | `src/editor/store.js`: a data file in the editors |
| `docs/editor/textEditor.md` | `src/editor/textEditor.js`: the text editor |
| `docs/editor/checks.md` | `src/editor/checks.js`: the checks of the string table |
| `docs/editor/rulesEditor.md` | `src/editor/rulesEditor.js`: the rules editor |
| `docs/style.md` | `style/style.css`: the look of the overlay |
| `docs/tools.md` | `tools/test.mjs`, `tools/play.mjs`, `tools/editor_server.py` |

## Layers

- `src/core/` holds the rules. It imports no three.js, touches no DOM and never calls `Math.random`.
- `src/view/` reads the state of the core, shows it and sends commands. It holds no rule.
- `data/` holds every rule number and every user-visible text.
- `src/editor/` is the editors page. It reads and writes `data/`, and the game reads what it saves.
