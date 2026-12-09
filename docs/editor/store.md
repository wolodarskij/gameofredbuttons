# Data file of the editors

Path: `src/editor/store.js`

## Function

`DataFile` is one data file of the game in the editors.

| Member | Function |
| --- | --- |
| `name`, `url` | `strings.json` and `data/strings.json`, for example. |
| `load()` | Reads the file without the browser cache. Keeps the SHA-1 of its bytes (`hash`), its style and its value. |
| `value` | The edited value. The editors change it in place. |
| `loaded` | A copy of the value at the load. The text checks compare with it. |
| `serialize()` | The JSON text of `value` in the style of the file. |
| `isDirty()` | True when `serialize()` differs from the last saved or loaded text. |
| `onChange(listener)`, `changed()` | `changed()` calls each listener. The editors call it after each change. |
| `save()` | `PUT api/data/<name>` with the header `X-Base-SHA1: <hash>`. On success it keeps the new hash. On a failure it throws an `Error` with `status`. |

The style of a file is its indent, its line end, its last line end, and arrays of plain values on one line
(`rules.json`, `challenger.json`) or one item on each line (`strings.json`, `players.json`).
An unchanged file gives its own text again, except number forms such as `1.0` and `0.40`, which become `1` and `0.4`.

`getPath(object, path)` and `setPath(object, path, value)` read and write a value at a dot path, such as
`gainPerPoint.growth` or `2.stats.growth`.

## Uses

`fetch`, `crypto.subtle`, `tools/editor_server.py`.

## Used by

`src/editor/main.js`, `src/editor/textEditor.js`, `src/editor/rulesEditor.js`.
