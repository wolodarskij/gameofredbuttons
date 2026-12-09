# Text editor

Path: `src/editor/textEditor.js`

## Function

`TextEditor` is the Texts tab of `editor.html`. It edits `data/strings.json`.

- The left side holds the search field and the key tree. A group opens and closes with its arrow.
  A click on a name shows the texts under that key. A badge gives the count of problems under a key.
- The search shows each text and each list whose key or text contains the search words, without case.
- A text has a text field. A new line in the field is a new line in the game (`\n`).
- A list, such as `players.<id>.malfunctionReasons`, has one row for each item: Up, Down, Remove, and Add row.
- The checks box at the top lists the problems of `checkStrings()`. A click on a key shows its field.
  Add key adds a missing key: an empty list when another player has a list under that name, else an empty text.
- Each field shows its own problems below it. The checks run again after each change.
- The editor adds no other key and removes no key.

## Uses

`src/editor/checks.js`, `src/editor/store.js` (`getPath`), `src/view/strings.js`, `src/view/dom.js`,
the `DataFile` objects of `strings.json`, `players.json` and `challenger.json`, the code keys of `tools/editor_server.py`.

## Used by

`src/editor/main.js`.
