# Campaign Data (`data/campaign.json`)

`data/campaign.json` holds the numbers of the Campaign mode and the player's own leader. It holds no text.

| Key | Function |
| --- | --- |
| `id` | `own`. The text of the own leader is under `players.own` in `data/strings.json`. |
| `image`, `country` | `svg/own.svg`, a leader silhouette with no face. The own leader has no country code. |
| `order` | The ids of the tyrants, in the order of the fights: `kim`, `putin`, `trump`, `agi`. |
| `startStats` | Growth 0.098, max size 120, reliability 0.4, dead hand 0.3. |
| `startPoints`, `pointsPerWin` | 3 points before the first fight, 3 points after each win. |
| `gainPerPoint` | +0.0224 growth, +0.08 reliability, +0.15 dead hand. |
| `limits` | Reliability and dead hand stop at 1. |

## Dependencies and Callers

`js/redbutton.js` loads the file and gives it to `GameManager`. `CampaignRun`, `RequisitionForm` and `GameManager` read it. Each id of `order` is a leader of `data/players.json`.
