# Rules editor

Path: `src/editor/rulesEditor.js`

## Function

`RulesEditor` is the Rules tab of `editor.html`. It edits `data/rules.json`, the stats in `data/players.json` and
`data/challenger.json`. `data/editor.json` gives the fields, their type, range, step and unit.

- Each value has a row: its key, a number field, the allowed range with the unit, and its description from
  `editor.field.<file>.<path>` or `editor.stat.<name>`.
- Rules: the numbers of `rules.json`, the group `defaultStats` and the group `stages`.
  `stages` has one field for each growth stage, with the stage name from `ui.stages`. The count of stages does not change.
- Leaders: one card for each leader of `players.json` with its six stats. The id, the country and the image are shown, not edited.
- The Challenger: `order` as rows with a leader choice (Up, Down, Remove, Add leader), the group `startStats`
  with the stats that the file has, then the points, the gains per point, the limits and the bot values.
- A value that is not a number, not a whole number for an `int` field, or out of range is not written to the file.
  The field shows the error.
- Rules that join values:
  - Each `maxRadius` (`defaultStats`, each leader, `startStats`) is more than `minRadius`.
  - The first stage starts at 0, and each stage starts after the stage before it.
  - The order has one leader at least, no leader two times, and only leaders of `players.json`.
- `invalidCount()` gives the count of fields with an error. `src/editor/main.js` disables Save while it is more than 0.

## Uses

`src/editor/store.js` (`getPath`, `setPath`), `src/view/strings.js`, `src/view/dom.js`, `data/editor.json`,
the `DataFile` objects of `rules.json`, `players.json`, `challenger.json` and `strings.json` (names of leaders and stages).

## Used by

`src/editor/main.js`.
