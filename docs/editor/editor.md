# Editors page

Paths: `editor.html`, `src/editor/main.js`, `style/editor.css`, `editor.bat`

## Function

`editor.html` holds the editors of the texts and of the gameplay rules. It has two tabs: Texts and Rules.

- `src/editor/main.js` loads `data/strings.json` for its own labels (`editor.*`), then the four data files as
  `DataFile` objects, `data/editor.json` and the code keys of `GET /api/code-keys`.
- `EditorApp` builds the top bar: the title, the tabs, the status text, Save and Play-test.
- The status text shows the unsaved files, the count of invalid rule values, or the error of the last save.
- Save writes each changed file with `DataFile.save()`. Save is disabled while a rule value is invalid.
  - Status 409: the file changed on the disk after the load (`editor.conflict`).
  - Status 404, 405 or 501: the page does not come from the editor server (`editor.noServer`).
- Play-test opens `index.html` in a new tab. With unsaved changes, a dialog asks to save first.
  Cancel opens the game with the last saved files.
- The browser asks before it closes a page with unsaved changes.
- When a file does not load, the page shows the one text that lives in code: the hint to start the editor server.
- The browser console reaches the application through `window.editor`.

`editor.bat` finds Python like `play.bat`, starts `tools/editor_server.py` on port 8000 and opens
`http://127.0.0.1:8000/editor.html`. Close the window to stop the server.

`style/editor.css` holds the look of the page.

## Uses

`src/view/strings.js` (`loadStrings`, `t`), `src/view/dom.js` (`el`, `action`), `src/editor/store.js`,
`src/editor/textEditor.js`, `src/editor/rulesEditor.js`, `data/editor.json`, `tools/editor_server.py`.

## Used by

`editor.html` loads `src/editor/main.js` as a module. `editor.bat` opens `editor.html`.
