# Player (`js/player.js`)

`Player` is the base class of a match player, at `js/player.js`. `HumanPlayer` (`js/humanPlayer.js`) and `NuclearAI` (`js/nuclearAI.js`) extend it.
A `Player` owns one `Button`, one leader picture (`avatar`), one name label, one fire chance label and one `NuclearBlast` area.

## Constructor

`constructor(gameManager, button, nuclear, config, mirrored)`

- `config`: `{ id, name, image, country, stats }`, one entry of `GameManager.players`, or the own leader that `GameManager.fightTyrant()` makes for the Campaign mode.
- `mirrored`: when `true`, the constructor calls `mirrorAvatar()`. `HumanPlayer` and `NuclearAI` pass the value to `Player`.

## Mirrored leader picture

`mirrorAvatar()` flips the leader picture left to right about its own center:

- It sets the CSS properties `transform-box: fill-box`, `transform-origin: center` and `scale: LAYOUT.AVATAR_MIRROR_SCALE` on the SVG image node.
- The CSS `scale` property adds to the SVG `transform` attribute that Raphael writes. Thus `Button.shake()` and the death animation of `killPlayer()` move the mirrored picture correctly.

## Callers

`GameManager.initGame()` (`js/gamemanager.js`) gives `mirrored = true` to the second player only when the mode is `GAME_MODE.TWO_PLAYERS` and both players picked the same leader. The two pictures then face each other.
