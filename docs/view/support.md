# Support modules of the view

## `src/view/look.js`

The visual constants: `COLOR`, `FONT`, `ROOM` (table and room in meters), `CAMERA` (seat camera, menu orbit,
shake), `BUTTON` (scale, parts, animation times), `LEADER`, `BLAST`, `TIMING` (milliseconds) and `TEXTURE` sizes.
Used by all view modules.

## `src/view/strings.js`

- `loadStrings(url)`: loads `data/strings.json`.
- `lookup(key)`: the raw value of a dot key. A missing key gives a console warning and returns the key.
- `t(key, params)`: the text of a key with `{placeholders}` filled.

Used by `src/main.js`, `app.js`, `matchView.js`, `screens.js`, `hud.js`.

## `src/view/dom.js`

- `el(tag, className, text)`: makes an element. The text goes in as text.
- `action(className, text, onClick)`: makes a `<button>`.
- `lines(className, text)`: one paragraph for each line of a text.

Used by `screens.js` and `hud.js`.
