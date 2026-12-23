# RequisitionForm (`js/requisitionForm.js`)

`RequisitionForm` is the screen before each fight of the Campaign mode.

`constructor(gameManager, run, tyrants, message, onFight, onBack)`

- The name field: `TextInput` with the typed name of `PlayerName`. An empty field shows the default name as a placeholder.
- The message: the introduction, or the result of the fight before.
- The upgrades: one row for each stat of `UPGRADE_STATS` with its value, its level and the - and + buttons. A button that cannot act is pale. The growth shows as size per second.
- The tyrants: each picture and name. The next tyrant shows its stats. A beaten tyrant shows "Finished".
- The actions "Main Menu" and "Start the fight!".

`refresh()` shows the points, levels and values after each change. The positions are in `FORM` in `js/constants.js`.

## Dependencies and Callers

It uses `CampaignRun`, `PlayerName`, `TextInput`, `TextLabel`, and `Menu.fullSizeText()` and `Menu.statsText()`. `GameManager.showRequisition()` makes it.
