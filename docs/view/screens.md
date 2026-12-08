# Screens

Path: `src/view/screens.js`

## Function

Builds the overlay screens in `#screen`. Each screen replaces the one before it and puts the focus on its
primary action.

| Method | Screen |
| --- | --- |
| `mainMenu(handlers)` | Title, the menu card with the four modes, the disclaimer. |
| `chooseLeader(title, players, selected, nextLabel, onNext, onBack)` | Leader cards with picture, description and stats. |
| `requisition(run, tyrants, message, onFight, onBack)` | The form with points left, a +/- row for each stat, the stats line and the tyrant ladder. |
| `help(onBack)` | The operating manual. |
| `endScreen(title, note, story, actions)` | The result, the teletype tape with the story, the actions. |

All text comes from `t()`. Text goes into the DOM as text, never as HTML.

## Uses

`src/view/strings.js`, `src/view/dom.js`, `src/core/campaign.js` (`UPGRADE_STATS`), `src/core/rules.js` (`fullSizeTicks`).

## Used by

`src/view/app.js`.
