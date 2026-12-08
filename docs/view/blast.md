# Blast

Path: `src/view/blast.js`

## Function

A nuclear blast at the place of a leader. It runs for `BLAST.TIME` seconds: a white flash sprite, a stem and a
mushroom cap that rise and turn from fire to smoke, and a shock ring on the table. It drives one of the two
blast lights of the war room, because a new light would compile the shaders again.
At the end it removes itself and disposes of its geometries and materials.

## Uses

`src/view/look.js`, three.js. The glow texture comes from the `App`.

## Used by

`src/view/matchView.js`.
