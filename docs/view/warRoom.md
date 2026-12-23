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

## Maps

`new WarRoom(scene, maps)` takes the contours of `data/maps.json`. Each end wall has its own material.

- `setMaps(ids, places)`: shows the map of each side on the wall behind it. `ids` holds the leader ids of side 0
  and side 1, `places` the place of the region on each map (`LEADER_MAP.LEFT` or `LEADER_MAP.RIGHT`).
  An id without contours, such as `challenger`, and an empty list show the map of no real place.
- `leaderMap(id, placeX)`: the texture of one map. It is made one time and stays until `dispose()`.

## Methods

`update(dt)` blinks the blips. `dispose()` disposes of all resources.

## Uses

`src/view/look.js`, `src/view/textures.js`, `mulberry32` of `src/core/rng.js` with a fixed seed for the map.

## Used by

`src/view/app.js`.
