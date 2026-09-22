# Game of Red Buttons

This file tells Claude how the project works and how to change it.
This document uses ASD-STE100 Simplified Technical English.

## Project

Game of Red Buttons is a browser game. Two world leaders sit at two red nuclear buttons.
Each button grows with time. A bigger button has a higher chance to fire.
A smaller button has a higher chance to malfunction.
The idea comes from the Trump quote about a nuclear button that is "much bigger and more powerful".

The game is vanilla JavaScript with Raphael SVG. There is no build step and no package manager.

## How to run

The game loads JSON files with `fetch()`. Browsers do not permit `fetch()` from a `file://` URL.
A local HTTP server is necessary.

On Windows, start `play.bat` in the repository root. It finds Python or Node.js,
starts the server and opens the browser. Close the window to stop the server.

To start the server manually, use one of these commands in the repository root.
Then open `http://localhost:8000`.

```bash
python -m http.server 8000
```

Alternative:

```bash
npx serve -l 8000
```

The file `.claude/launch.json` has the same server for the Claude preview tool.

## Structure

| File | Function |
| --- | --- |
| `play.bat` | Windows launcher. Starts a local server and opens the browser. |
| `index.html` | Loads the scripts in the correct order. Keep the order. |
| `data/strings.json` | All user-visible text. Keys are dot paths, for example `ui.menu.back`. |
| `data/players.json` | Player configuration without text: `id`, `image`, `country`, `stats`. |
| `js/constants.js` | Game modes, player states, keys, colors, fonts, type scale, layout and game rules. |
| `js/strings.js` | Loads the string table. `t(key, params)` returns a text and fills `{placeholders}`. |
| `js/textlabel.js` | `TextLabel` text element. `makeButton()` makes a clickable text, `makePanel()` a soft panel. `asBody()` and `asLog()` change the style. |
| `js/logger.js` | `Logger` match log. Records presses and writes the end-of-match story. |
| `js/nuclearblast.js` | `NuclearBlast` explosion picture. |
| `js/button.js` | `Button` the red button. Grows each tick. An invisible hit circle keeps the click target at least `BUTTON_HIT_MIN_RADIUS`. |
| `js/player.js` | `Player` base class. Owns a button, an avatar, a blast area and a state. |
| `js/humanPlayer.js` | `HumanPlayer` uses mouse and keyboard. |
| `js/nuclearAI.js` | `NuclearAI` computer player. |
| `js/menu.js` | `Menu` main menu, player selection and help screen. |
| `js/gamemanager.js` | `GameManager` builds a match, reacts to blasts and ends the match. |
| `js/redbutton.js` | Entry point. Loads the JSON files, makes a paper that fills the window, then makes the `GameManager`. |
| `3dpart/raphael.min.js` | Raphael SVG library. Do not change. |
| `svg/`, `img/`, `font/` | Pictures and the Strangelove font. `svg/random.svg` is the icon for the Random opponent. |

## Game flow

1. `redbutton.js` loads `strings.json` and `players.json`. It joins them into a player list.
2. `Menu` shows the modes: One Player, Two Players, AI Match, How to play. The red button above the title pulses and explodes when clicked.
   One Player: the user picks a leader, then the opponent. The opponent list has a Random choice, which is the default.
   Two Players: each player picks a leader.
3. `GameManager.initGame(mode, playerIndex, player2Index)` makes two buttons, two blast areas and two players.
   When `player2Index` is not given, the opponent is random.
4. Each `Button` grows `growth` pixels per tick. A tick is `RULES.TICK_MS` milliseconds.
5. `Button.pressButton()` sinks the button, waits a short moment, then calls `Player.goingNuclear(radius)` and springs back.
   A fired button shows a white flash ring. A malfunction shakes the button and the face.
   The button ignores presses while it is down or hidden (`Button.active`).
6. `goingNuclear` rolls `Math.random() * RULES.FIRE_ROLL_MAX`. The button fires when the roll is less than `sqrt(radius) * reliability`.
   - Fired: the player becomes `WINNER`. `GameManager.nuclearBlast()` kills the other player.
   - Not fired: the label shows "Button too small!". The button starts again after a short delay.
7. A killed player that was `ALIVE` uses the doomsday device with its `doomsdayChance`.
   The doomsday device presses the button one more time. It can turn a victory into a draw.
8. `GameManager.endGame()` shows the winner or the draw text, the story from `Logger`, and the Replay and Main Menu buttons.

## Game rules and numbers

All numbers are in `js/constants.js`.

- Button radius: `LAYOUT.BUTTON_MIN_RADIUS` (10) to the player `maxRadius` (default 200).
- Tick: `RULES.TICK_MS` (100 ms). All animation times are multiples of the tick.
- Fire test: `random * RULES.FIRE_ROLL_MAX (20) < sqrt(radius) * reliability`.
- A button needs about five minutes to grow from the start size to its maximum.
- After a malfunction, the button is dead for `RULES.MALFUNCTION_COOLDOWN` (50) ticks, then it starts again from the start size.
- The computer player thinks each `RULES.AI_THINK_TICKS` (10) ticks. It presses when its own fire chance is
  more than its target, or when the enemy fire chance is more than its panic value.
  `RULES.AI_JITTER` changes the target a little each time. `RULES.AI_MAX_TARGET` keeps the target below the
  best possible chance, thus a computer player always presses at some time.
- Per-player stats come from `data/players.json`. `DEFAULT_STATS` in `constants.js` fills missing values.
  - `growth`: radius gain per tick. `maxRadius`: size limit.
  - `reliability`: multiplies `sqrt(radius)` in the fire test. Russia has 0.5.
  - `doomsdayChance`: chance of one automatic press after death.
  - `aiAggression`: the fire chance that satisfies the computer player, as a part of `FIRE_ROLL_MAX`.
    `aiDefence`: the enemy fire chance that makes the computer player press immediately.
- The player selection screen shows `players.<id>.description` and the stats line `ui.menu.stats`.
- A selection screen gets its columns from `Menu.rosterChoices()`. `Menu.randomChoice()` adds the Random column,
  which has the value null. `GameManager.initGame()` makes the choice when the opponent is null.
  More than `LAYOUT.CHOOSE_WIDE_COUNT` columns give a smaller column width and the `TEXT_SIZE.TINY` font.
- Replay repeats the request, not the result (`GameManager.lastRequest`). A replay of a random match draws again.
- In a match, each side shows the leader at the top (`LAYOUT.PLAYER_AVATAR_Y`), then the name, then the
  current fire chance (`ui.game.fireChance`). The button is below them (`LAYOUT.BUTTON_Y`), clear of the face.
  The face does not move or change size while the button grows.
- A control hint for the mode (`ui.game.hint.<mode>`) sits between the two leaders during play.
- Keys: SPACE presses button 1. ENTER presses button 2 in Two Players mode.
- Modes: `GAME_MODE.ONE_PLAYER` (1), `GAME_MODE.TWO_PLAYERS` (2), `GAME_MODE.AI_MATCH` (3).
- Player states: `PLAYER_STATE.DEAD` (0), `ALIVE` (1), `WINNER` (2).

## Match log and story

`Logger` records these events: `start`, `press` (radius, fired), `doomsday` (fired), `end` (winner).
`Logger.buildStory()` converts the events into sentences. The sentences come from `ui.story.*` in `strings.json`.
Consecutive failed presses of one player become one sentence with a count.
`Logger.storyLines(maxLines)` cuts long entries at `LAYOUT.STORY_WRAP_CHARS` and indents the continuation.
It drops the oldest entries until the log fits in `LAYOUT.STORY_MAX_LINES` lines.
The log panel grows with the number of lines. The end screen comes after the blast animations start.
A failed press takes a random phrase from `players.<id>.malfunctionReasons`. A press that fires takes one from
`players.<id>.successReasons`. When a list is empty, the story uses `ui.story.genericReason` or `ui.story.genericSuccess`.
The failure lists are long, because they carry the joke. Two success lines for each leader are sufficient.
`Player.killPlayer()` calls `Button.cancelPress()` first, so a press that has no result yet does not become a dead hand press.

## Rules for code changes

- Put all user-visible text in `data/strings.json`. Do not write text in JavaScript files.
- Get text with `t("key")` or `t("key", { name: value })`.
- Put all text of one player under `players.<id>` in `strings.json`.
- Put player configuration without text in `data/players.json`.
- Use the constants in `js/constants.js`. Do not write magic numbers or color codes in the game files.
- Use the type scale `TEXT_SIZE` for all font sizes. Use `FONT.FAMILY` for headings and `asBody()` for longer text.
- The stage is a fixed 1200x700 view box. The SVG fills the window and scales with `xMidYMid meet`. Keep all positions in stage units.
- Keep vanilla JavaScript. Do not add a build step, a bundler or ES modules.
- Keep the script order in `index.html`. A file can use only the classes that load before it.
- Use `const` and `let`. Do not use `var`.
- Use arrow functions for callbacks. Do not use `var self = this`.
- Use four spaces for indentation.
- Write comments, commit messages and documents in ASD-STE100 Simplified Technical English.
- Keep the game logic identical when you refactor. Do not change the random rolls or the timings.

## Roadmap

1. Quotes of the politicians. Put them in `players.<id>.quotes` in `strings.json`.
   Show a random quote when the player presses the button.
2. Balance for a person. The fire chance is `sqrt(radius)`, thus a button of the start size still fires in
   one press of six. A person who presses again after each cooldown wins more quickly than a person who waits.
   To correct this, make the fire chance a steeper function of the size, for example `(radius / maxRadius)^2`.
   The computer player is not affected, because it waits for its target chance.
3. A second language. Copy `strings.json` to a new file with the same keys. Add a language switch to `Strings.load()`.
