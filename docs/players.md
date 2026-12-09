# Leader Data (`data/players.json`)

`data/players.json` is the JSON data asset at `data/players.json`. It defines the roster of playable leaders and their per-leader balance statistics.

## Leader Balance Values

Each object in `data/players.json` sets `id`, `image`, `country`, and `stats`:

| `id` | `growth` | `maxRadius` | Full-Size Time | `reliability` | `doomsdayChance` | `aiAggression` | `aiDefence` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `trump` | `0.185` | `200` | `1:43` | `0.85` | `0.3` | `62` | `64` |
| `kim` | `0.098` | `120` | `1:52` | `0.65` | `0.7` | `46` | `54` |
| `putin` | `0.135` | `120` | `1:21` | `0.45` | `0.5` | `32` | `56` |
| `agi` | `0.205` | `200` | `1:33` | `0.95` | `1` | `70` | `70` |

- `growth` sets the radius gain per 100-millisecond tick from `LAYOUT.BUTTON_MIN_RADIUS` (`10`) up to `maxRadius`.
- `reliability` sets the probability from `0` to `1` that a press at `maxRadius` fires.
- `doomsdayChance` sets the probability from `0` to `1` that a killed leader triggers one automatic press.
- `aiAggression` sets the own fire chance in percent that satisfies `NuclearAI`.
- `aiDefence` sets the enemy fire chance in percent that triggers an immediate `NuclearAI` press.

## Dependencies and Callers

`data/players.json` references `svg/trump.svg`, `svg/kim.svg`, `svg/putin.svg`, and `svg/agi.svg`. Each entry pairs by `id` with `players.<id>` in `data/strings.json`.

`js/redbutton.js` loads `data/players.json` with `fetch()` and merges each `stats` object with `DEFAULT_STATS` from `js/constants.js`. `GameManager`, `Menu`, `Player`, `Button`, and `NuclearAI` read the merged leader objects.
