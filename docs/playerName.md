# PlayerName (`js/playerName.js`)

`PlayerName` holds the name that the player types for the own leader in the Campaign mode.

- `get()`: the typed name. It can be empty. The first call reads it from `localStorage`.
- `set(text)`: cleans the text and stores it under `DATA.PLAYER_NAME_KEY`. When the browser blocks the storage, the name lasts until the page closes.
- `clean(text)`: one line without outer spaces, at most `RULES.PLAYER_NAME_MAX` (20) characters.
- `display()`: the name in the fight and in the match log. An empty name gives `players.own.name` ("Player").

## Dependencies and Callers

It uses `js/constants.js` and `t()` of `js/strings.js`. `RequisitionForm` calls `get()` and `set()`. `GameManager.fightTyrant()` calls `display()`.
