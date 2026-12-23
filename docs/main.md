# Entry point

Path: `src/main.js`

## Function

- Loads `data/strings.json` with `loadStrings()`, then `data/players.json`, `data/rules.json`, `data/challenger.json`
  and `data/maps.json`.
- Joins each leader of `players.json` with `players.<id>.name` and fills the stats with `makeStats()`.
- Reads `?seed=<n>` from the page URL. Without it, the seed comes from `crypto.getRandomValues()`.
- Waits for the Strangelove font, because the canvas textures use it.
- Makes the `App`. The browser console reaches it through `window.app`.
- When a file does not load, shows the one text that lives in code: the hint to use a local HTTP server.

## Uses

`src/view/strings.js`, `src/core/rules.js`, `src/view/app.js`.

## Used by

`index.html` loads it as a module.
