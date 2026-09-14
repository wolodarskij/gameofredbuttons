# Game Of Red Buttons
Nuclear war simulator, inpired by Trump-Kim Jong Un confrontation. Press the red button before your enemy does. But remember: bigger button work better! 

## Update from the year 2025:
The joke aged like fine milk – nobody remembers the "my nuclear button is much bigger and more powerful" quote, and Trump and Kim are now best pals.

## Run locally

The game loads its texts from `data/strings.json`. Browsers block this from a `file://` URL, so the game needs a local web server.

**Windows:** double-click `play.bat`. It starts a server and opens the game in your browser. Close the window to stop it.

**Any system:** run this in the repository root:

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Edit texts

All user-visible texts are in `data/strings.json`. Player names, quotes and malfunction reasons are under `players.<id>`.
