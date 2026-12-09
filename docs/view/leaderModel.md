# LeaderModel

Path: `src/view/leaderModel.js`

## Function

A leader at one end of the table: a leather chair, a suit with shoulders, shirt and tie, two arms with hands
on the table, and a photo card above the suit. The photo card shows the picture of `players.json` and the name
of the leader (`faceTexture()`). Its material takes no light, so the picture is clear in the dark room.
The arms cast no shadow.

## Methods

- `new LeaderModel(image, name, z, facing)`.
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
