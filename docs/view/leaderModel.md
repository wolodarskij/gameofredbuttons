# LeaderModel

Path: `src/view/leaderModel.js`

## Function

A leader at one end of the table: a leather chair, a costume, two arms with hands on the table, and a photo card above the suit. The photo card shows the picture of `players.json` and the name
of the leader (`faceTexture()`). Its material takes no light, so the picture is clear in the dark room.
The arms cast no shadow.

## Costume

`costume` comes from `data/players.json`. Its `style` gives the parts, its other keys give the colors.

| Style | Parts | Colors |
| --- | --- | --- |
| `suit` | Suit, shirt, tie. | `suit`, `shirt`, `tie` |
| `longTie` | As `suit`, with a wider tie that ends below the shirt. | `suit`, `shirt`, `tie` |
| `tunic` | A closed jacket with a row of buttons and a badge. No shirt and no tie. | `suit`, `button`, `badge` |

`addShirtAndTie()` and `addTunic()` make the parts. `chestZ(x, drop)` gives the surface of the body for the
buttons and the badge. The sizes are in `LEADER` of `src/view/look.js`.

## Methods

- `new LeaderModel(image, name, costume, z, facing)`.
- `setLayer(layer)`: puts all parts on one render layer.
- `press()`: the body leans to the table for `LEADER.LEAN_TIME`.
- `flinch()`: the body shakes for `LEADER.SHAKE_TIME`.
- `die()`: the body falls on the table and the card goes dark over `LEADER.FALL_TIME`.
- `update(dt)`: a small breath movement and the movements above.
- `dispose()`: disposes of the geometries and materials. The card textures stay in the cache of `textures.js`.

## Uses

`src/view/look.js`, `src/view/textures.js`, three.js.

## Used by

`src/view/matchView.js`.
