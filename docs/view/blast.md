# Blast

Path: `src/view/blast.js`

## Function

A nuclear blast at the place of a leader. It runs for `BLAST.TIME` seconds.

- A white flash sprite.
- A mushroom cloud: a stem, a foot ring, and a cap of one large ball with `BLAST.BILLOWS` smaller balls.
  All parts use one `MeshStandardMaterial` with the cloud texture as `map` and `emissiveMap`.
  The cloud rises, turns from fire to smoke, and the texture moves up.
  `alphaHash` dissolves the smoke at the end without a sort of transparent parts.
- A shock ring on the table, with additive blending.
- `BLAST.EMBERS` embers as `Points`. They fly up and fall.
- One of the two blast lights of the war room. A new light would compile the shaders again.

At the end it removes itself and disposes of its geometries and materials. The textures belong to the `App`.

## Methods

`new Blast(scene, z, glow, cloud, light)`, `update(dt)`, `dispose()`. `done` is true after the end.

## Uses

`src/view/look.js`, three.js. The glow texture and the cloud texture come from the `App`.

## Used by

`src/view/matchView.js`.
