# String Table (`data/strings.json`)

`data/strings.json` is the JSON locale data asset at `data/strings.json`. It holds all player-visible interface text, help text, log templates, and leader text.

## Changed Entry

- `ui.help.text` states that a red button needs about two minutes to reach full size. It also describes malfunctions, the dead hand, and the mouse and keyboard controls.

## Dependencies and Callers

`data/strings.json` uses no other file.

`js/redbutton.js` loads `data/strings.json` through `Strings.load(DATA.STRINGS)` in `js/strings.js`. `Menu` in `js/menu.js` reads `ui.help.text` through `t("ui.help.text")` to build the help screen. `GameManager`, `Player`, and `Logger` read the other `ui.*` and `players.*` keys through `t()` and `Strings.get()`.
