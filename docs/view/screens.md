# Screens

Path: `src/view/screens.js`

## Function

Builds the overlay screens in `#screen`. Each screen replaces the one before it and puts the focus on its
selected item, its primary action or its first button.

| Method | Screen |
| --- | --- |
| `mainMenu(handlers)` | Title, the menu card with the four modes, the disclaimer. |
| `chooseLeader(title, players, selected, nextLabel, onNext, onBack)` | Leader cards with picture, description and stats. |
| `requisition(run, tyrants, defaultName, about, message, onFight, onBack)` | The form and the tyrant ladder. |
| `help(onBack)` | The operating manual. |
| `pause(onResume, onMenu)` | The pause card with Continue and Main menu. |
| `endScreen(title, note, story, actions)` | The result, the teletype tape with the story, the actions. |

## Stats

`statsBlock(stats, className)` shows the four values of a button with the names of `ui.stats`: the time to
full size, the max size, the reliability and the dead hand chance. The leader cards and the tyrant ladder use it.
Thus each screen shows the same names and the same units.

## Requisition form

- The name field. Each change goes to `setTypedName()`. An empty field shows `defaultName` as a placeholder.
- The description of the challenger (`players.challenger.description`) and the points left.
- One row for each stat of `UPGRADE_STATS`: the name, a note, the gain of one point (`ui.challenger.gain`),
  the value, one pip for each point, and the - and + buttons. The growth shows as size per second.
- The time to full size and the max size of the challenger's button.
- The tyrant ladder. The next tyrant shows its stats.

## Focus

The pause card and the end screen get the focus after `TIMING.END_FOCUS_DELAY`. A key that a player presses
for the button at that moment does not start an action of the screen.

All text comes from `t()`. Text goes into the DOM as text, never as HTML.

## Uses

`src/view/strings.js`, `src/view/dom.js`, `src/view/playerName.js`, `src/view/look.js` (`TIMING`, `PLAYER_NAME`), `src/core/campaign.js`
(`UPGRADE_STATS`), `src/core/rules.js` (`fullSizeTicks`).

## Used by

`src/view/app.js`.
