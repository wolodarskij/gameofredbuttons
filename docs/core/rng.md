# RandomStreams

Path: `src/core/rng.js`

## Function

- `mulberry32(seed)`: returns a generator of numbers from 0 (included) to 1 (excluded).
- `RandomStreams(seed)`: keeps one generator for each stream name. The seed of a stream is the run seed
  XOR the FNV-1a hash of the name. A draw in one stream does not change another stream.
- `stream(name)`, `next(name)`, `pick(name, list)`.

## Stream names

| Name | User |
| --- | --- |
| `fire` | `Match.resolve()`: the fire test. |
| `doomsday` | `Match.kill()`: the dead hand roll. |
| `ai` | `Match.advance()`: the jitter of the computer player. |
| `story` | `buildStory()`: the reason phrases. |
| `draw` | `App.startAiMatch()`: the leaders of an AI Match. |

## Used by

`src/core/match.js`, `src/core/story.js`, `src/view/app.js`, `src/view/warRoom.js` (`mulberry32` for the map), `tools/play.mjs`.
