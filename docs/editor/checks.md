# Checks of the string table

Path: `src/editor/checks.js`

## Function

`checkStrings(table, original, codeKeys, playerIds)` gives a list of `{ key, kind, params }` items.

| `kind` | Item |
| --- | --- |
| `missing` | A literal key of the code that the table does not have (`params.source` = `code`). A key under `players.<id>` that another player has and this player does not have (`params.source` = `players`). `playerIds` holds the ids of `data/players.json` and the id of `data/challenger.json`. |
| `empty` | A text, or a row of a list, that holds only white space. |
| `placeholders` | A text whose `{name}` set differs from the text at the load. A row of a list with a `{name}` that no row of the loaded list has. `params.now` and `params.was` give the two sets. |

Without `codeKeys` (null), the check of the code keys does not run.

`placeholders(text)` gives the set of `{name}` placeholders of a text.
`walkLeaves(node, prefix, visit)` calls `visit(key, value)` for each text and each list of texts.

## Uses

Nothing.

## Used by

`src/editor/textEditor.js`.
