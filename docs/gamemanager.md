# GameManager (`js/gamemanager.js`)

`GameManager` builds a match, reacts to blasts, ends the match and controls the Campaign mode.

`constructor(paper, players, campaignConfig)`: `campaignConfig` is the object of `data/campaign.json`.

## Matches

- `initGame(mode, playerIndex, player2Index)`: a match of two leaders of the roster, for Two Players and AI Match.
- `startMatch(mode, configs, sameLeader)`: builds the match of two leader objects `{ id, name, image, country, stats }`.
- `showEndScreen(winner)`: shows the title, the note, the match log and the actions of `campaignResult()` or `versusResult()`.
- `endMenu(actions)`: one or two actions `{ label, onClick }`.
- `showMainMenu()`: clears the screen and shows the main menu.

## Campaign

- `startCampaign()`: makes a `CampaignRun` and shows the requisition form.
- `showRequisition(message)`: the screen before each fight.
- `fightTyrant()`: a fight of the own leader against the next tyrant. The name comes from `PlayerName.display()`.
- `campaignResult(winner)`: a win gives points and the next form. After the last tyrant, the final victory shows. A loss or a draw starts the fight against the same tyrant again.

## Dependencies and Callers

It uses `Menu`, `Button`, `NuclearBlast`, `HumanPlayer`, `NuclearAI`, `Logger`, `CampaignRun`, `RequisitionForm` and `PlayerName`. `js/redbutton.js` makes the one `GameManager`.
