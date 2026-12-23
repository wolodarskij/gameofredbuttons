# Constants (`js/constants.js`)

`js/constants.js` is the configuration script at `js/constants.js`. It defines the global constants for game modes, layout, rules, and default leader statistics.

## Changed Constants

### `RULES`

`RULES` holds the time and probability constants for a match:

- `TICK_MS`: `100`. One tick lasts 100 milliseconds.
- `FIRE_EXPONENT`: `2.2`. `Player.firePart` raises `radius / maxRadius` to this power. A small button has a very low fire chance.
- `AI_THINK_TICKS`: `10`. `NuclearAI` evaluates its decision once every 10 ticks.
- `MALFUNCTION_COOLDOWN`: `45`. A button stays inactive for 45 ticks (4.5 seconds) after a malfunction.
- `MALFUNCTION_TEXT`: `30`. The malfunction text stays on the leader label for 30 ticks.
- `AI_JITTER`: `0.3`. `NuclearAI` varies its target fire chance up or down by up to half of this part.
- `AI_MAX_TARGET`: `0.9`. `NuclearAI` caps its target at `0.9` of its full-size fire chance.
- `PLAYER_NAME_MAX`: `20`. The longest name that the player can type.
- `STAT_TOLERANCE`: `1e-9`. `CampaignRun` compares the sums of decimal gains with this tolerance.

### `FORM`

`FORM` holds the positions of the requisition form (`js/requisitionForm.js`) in stage units.

### Campaign

- `GAME_MODE.CAMPAIGN`: `1`. `DATA.CAMPAIGN`: the path of `data/campaign.json`.
- `DATA.PLAYER_NAME_KEY`: the key of the typed name in `localStorage`.
- `LAYOUT.NOTE_PANEL`, `NOTE_Y`, `END_MENU_SINGLE_Y`: the note and the single action of a Campaign end screen.

### `DEFAULT_STATS`

`DEFAULT_STATS` provides fallback values when an entry in `data/players.json` omits a field:

- `growth`: `0.18` pixels per tick.
- `maxRadius`: `200` pixels.
- `reliability`: `0.85` fire chance at full size.
- `doomsdayChance`: `0.5` automatic press chance after death.
- `aiAggression`: `60` percent target fire chance.
- `aiDefence`: `65` percent enemy fire chance for an immediate press.

## Dependencies and Callers

`js/constants.js` uses no other project file. It loads immediately after `3dpart/raphael.min.js` in `index.html`.

These scripts read `RULES` and `DEFAULT_STATS`:

- `js/redbutton.js` merges `DEFAULT_STATS` with each entry from `data/players.json`.
- `js/button.js` reads `DEFAULT_STATS.growth` before leader configuration.
- `js/player.js` reads `RULES.FIRE_EXPONENT`, `RULES.MALFUNCTION_TEXT`, and `RULES.MALFUNCTION_COOLDOWN`.
- `js/nuclearAI.js` reads `RULES.AI_THINK_TICKS`, `RULES.AI_MAX_TARGET`, and `RULES.AI_JITTER`.
- `js/menu.js` reads `RULES.TICK_MS` to format the full-size time.
- `js/gamemanager.js` reads `RULES.TICK_MS` to set the match tick speed.

### `LAYOUT.AVATAR_MIRROR_SCALE`

`LAYOUT.AVATAR_MIRROR_SCALE`: `"-1 1"`. `Player.mirrorAvatar()` writes this value to the CSS `scale` property of the leader picture. The picture flips left to right.
