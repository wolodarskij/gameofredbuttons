# Player name

Path: `src/view/playerName.js`

## Function

The name that the player types for the own leader. The browser keeps it in `localStorage`.

- `typedName()`: the typed name. It can be empty. The first call reads it from the storage.
- `setTypedName(text)`: cleans the text (one line, at most `PLAYER_NAME.MAX` characters) and stores it.
  When the browser blocks the storage, the name lasts until the page closes.
- `playerName(id)`: the name in the fight and in the story. An empty name gives `players.<id>.name`.

## Uses

`src/view/strings.js`, `src/view/look.js` (`PLAYER_NAME`).

## Used by

`src/view/app.js`, `src/view/screens.js`.
