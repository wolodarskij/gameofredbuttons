# Support modules of the view

## `src/view/look.js`

The visual constants. Used by all view modules.

| Constant | Content |
| --- | --- |
| `COLOR` | The colors of the scene and of the canvas textures. |
| `FONT` | The faces of the canvas textures. |
| `ROOM` | Table, button places, leader places, lamp, walls and maps, in meters. |
| `LEADER_MAP` | The place of a leader's region on the map: `LEFT`, `RIGHT`, `PLACE_Y`. |
| `CAMERA` | Seat camera, menu orbit, the place of the camera of a dead side, shake, pixel ratio limit. |
| `BUTTON` | Scale, parts, brass plate, smoke, animation times. |
| `DEMO` | The demo button of the menu. |
| `LEADER` | Chair, body, shirt, ties, tunic, arms, photo card, movements. |
| `BLAST` | Time, sizes, number of cloud balls and embers, light. |
| `TIMING` | Milliseconds: end screen delay, focus delay, status text, tick limit per frame. |
| `PLAYER_NAME` | The longest name and the key of the typed name in `localStorage`. |
| `TEXTURE` | The sizes of the canvas textures, the line widths of the maps. |

## `src/view/strings.js`

- `loadStrings(url)`: loads `data/strings.json`.
- `lookup(key)`: the raw value of a dot key. A missing key gives a console warning and returns the key.
- `t(key, params)`: the text of a key with `{placeholders}` filled in one pass. A placeholder in a typed name stays as it is.

Used by `src/main.js`, `app.js`, `matchView.js`, `screens.js`, `hud.js`, `controls.js`.

## `src/view/dom.js`

- `el(tag, className, text)`: makes an element. The text goes in as text.
- `action(className, text, onClick)`: makes a `<button>`.
- `field(className, labelText, value, placeholder, maxLength, onInput)`: makes a text field with its label.
- `lines(className, text)`: one paragraph for each line of a text.

Used by `screens.js`, `hud.js` and `controls.js`.
