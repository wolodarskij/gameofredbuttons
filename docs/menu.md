# Menu (`js/menu.js`)

`Menu` shows the main menu, the leader choice of Two Players and the help screen.

- Modes: Campaign (`GameManager.startCampaign()`), Two Players, AI Match, How to play.
- `makeChooseScreen()`, `makeAvatars()`, `rosterChoices()`: the leader choice. Each column shows one leader of `data/players.json`.
- `fullSizeText(stats)`: the time from the start size to the full size, as `m:ss`.
- `statsText(stats)`: the two lines with the stats of a leader.

## Dependencies and Callers

It uses `TextLabel`, `NuclearBlast` and `t()`. `GameManager` makes it. `RequisitionForm` uses `fullSizeText()` and `statsText()`.
