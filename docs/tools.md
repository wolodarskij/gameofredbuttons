# Tools

## `tools/test.mjs`

Run: `node tools/test.mjs`. Exits with code 1 when a test fails.

Tests: one seed twice gives the same run, two seeds differ, the fire test at full and start size, the stage
index, a shot kills and wins, the dead hand gives a draw, the log of a dead hand (no press, or a press that did
not fire) and its story line, a malfunction starts the cooldown and keeps a part of the growth,
a hot button overheats and loses all its growth, the story line of overheated buttons,
and the run of the Campaign (order, points of a win, a draw and a loss, take back, limits, end after AGI).

## `tools/play.mjs`

Headless runs of the Campaign with bots and no renderer.

- `node tools/play.mjs --seed 42`: one run, as JSON.
- `node tools/play.mjs --seeds 100`: seeds 1 to 100, a summary: finished runs, fights and minutes per run, draws, losses per tyrant.

The bot spends its points in turn on the stats of `UPGRADE_STATS` and plays as a computer player with `botAggression` and
`botDefence` of `data/challenger.json`. It exports `playRun()` and `playFight()` for `test.mjs`.

## `tools/make_maps.mjs`

Run: `node tools/make_maps.mjs <source folder>`. Writes `data/maps.json` (`docs/data.md`).

The source folder holds three GeoJSON files:

| File | Source |
| --- | --- |
| `countries.json` | Natural Earth 1:10m, `ne_10m_admin_0_countries.geojson`. |
| `states.json` | Natural Earth 1:10m, `ne_10m_admin_1_states_provinces.geojson`. |
| `counties.json` | US counties, `geojson-counties-fips.json` of `plotly/datasets`. |

The table `MAPS` gives the center, the degrees of latitude from bottom to top, the region and the contours around
it for each leader. The tool projects the contours (Lambert azimuthal equal-area), cuts them at the reach of the
map, leaves out very small islands and simplifies the lines (Douglas-Peucker).

## `tools/editor_server.py`

Run: `python tools/editor_server.py [--port 8000]` in the repository root, or start `editor.bat`.
Python standard library only. It listens on `127.0.0.1` and refuses a port that another program uses.

- Serves the repository root like `python -m http.server`, with `Cache-Control: no-store` on each response.
  Thus the game and the editors read the files on the disk at each load.
- `PUT /api/data/<name>` writes `data/<name>` for `strings.json`, `rules.json`, `players.json` and `challenger.json`.
  - 403: another file name. 400: the body is not valid JSON.
  - 409: the header `X-Base-SHA1` differs from the SHA-1 of the file on the disk.
  - 200: the file is written through a temporary file and `os.replace`. The reply is `{ "hash": <SHA-1> }`.
- `GET /api/code-keys` gives `{ "keys": [...], "prefixes": [...] }`: the literal keys of the calls
  `t("...")` and `lookup("...")` in `src/**/*.js`, and the literal starts of the keys that the code builds with `+`.

Used by `editor.html` (`src/editor/main.js`, `src/editor/store.js`) and `editor.bat`.

## Uses

`src/core/*.js`, `data/rules.json`, `data/challenger.json`, `data/players.json`.
