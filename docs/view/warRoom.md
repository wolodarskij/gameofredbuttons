# WarRoom

Path: `src/view/warRoom.js`

## Function

The static scene: dark background and fog, the floor, the long table with green felt (`feltTexture()`) and a
matt wood rim, the oval ring lamp above the table, a situation map on each end wall with blinking red blips,
and the lights. The rim has the same color in each view.

## Lights

- A hemisphere light.
- A spot light from the ring lamp with shadows. Its shadow camera sees all layers, so the leaders cast shadows.
- `blastLights`: two point lights at intensity 0. `Blast` uses one of them.

## Methods

`update(dt)` blinks the blips. `dispose()` disposes of all resources.

## Uses

`src/view/look.js`, `src/view/textures.js`, `mulberry32` of `src/core/rng.js` with a fixed seed for the map.

## Used by

`src/view/app.js`.
