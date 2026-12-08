# LeaderModel

Path: `src/view/leaderModel.js`

## Function

A leader at one end of the table: a leather chair, a suit with shirt and tie, two sleeves on the table,
the face picture (the SVG of `players.json` drawn into a canvas texture), and a paper name plate.

## Methods

- `setLayer(layer)`: puts all parts on one render layer.
- `die()`: the body falls back and the face goes dark over `LEADER.FALL_TIME`.
- `update(dt)`: a small breath movement, or the fall.
- `dispose()`: disposes of the geometries, materials and the name texture. The face textures stay in the cache of
  `textures.js`.

## Uses

`src/view/look.js`, `src/view/textures.js`, three.js.

## Used by

`src/view/matchView.js`.
