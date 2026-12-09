# Story

Path: `src/core/story.js`

## Functions

- `formatTime(ms)`: `mm:ss.t`.
- `compressLog(log)`: puts the consecutive failed presses of one side into one entry with a count.
- `buildStory(log, sides, text, list, streams)`: returns lines `{ time, tag, text }`.
  `text(key, params)` and `list(key)` come from the view, so the core holds no text.
  The reason phrases come from `players.<id>.malfunctionReasons` and `successReasons`, drawn from the `story` stream.
- `doomsdayKey(entry)`: the text key of a dead hand entry: `ui.story.doomsdaySilent` (no press),
  `ui.story.doomsdayFailed` (a press that did not fire) or `ui.story.doomsdayFired`.

## Used by

`src/view/matchView.js`.
