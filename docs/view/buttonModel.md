# ButtonModel

Path: `src/view/buttonModel.js`

## Function

The 3D red button. The model is built at radius 1 and scaled to `BUTTON.BASE + radius * BUTTON.PER_UNIT` meters.
The front of the button faces its owner (`facing`).

## Growth stages

The stage comes from `Match.stage()`, which uses `rules.stages`. Each part appears with a short spring.

| Stage | Name | Graphics |
| --- | --- | --- |
| 0 | Toy | A red cap on a dark metal plinth. |
| 1 | Armed | A yellow and black hazard collar. The stripes move faster as the button grows. |
| 2 | Hot | Four amber warning lamps. They blink faster as the button grows. |
| 3 | Guarded | A steel guard of four posts and a ring. |
| 4 | Glowing | A red halo, a red point light and a pulse of the cap. |
| 5 | Much bigger | Sparks and a brass plate with `ui.plaque`. |

The brass plate is a low tent of two faces on the table, on the far side of the button (`BUTTON.PLAQUE_FAR`).
The owner reads one face above the cap. The other side reads the second face. The plate hides no leader.

The cap glows more with a higher fire chance. A hover adds glow.

## Methods

- `setState(radius, part, chance, stage)`: the values of the match. A higher stage starts a pop.
- `setHover(hover)`, `press()` (the cap sinks), `fired()` (a white ring, then the button goes into the table).
- `malfunction()`: shake, `BUTTON.PUFFS` smoke sprites that rise, and a grey cap until `restart()`.
- `remove()`: the side died, and the button goes into the table.
- `update(dt)`: animation. `hit` is the invisible click target, at least `BUTTON.HIT_MIN` wide.
- `dispose()`: disposes of all geometries, materials and textures of the model.

## Uses

`src/view/look.js`, `src/view/textures.js`, three.js.

## Used by

`src/view/matchView.js`, `src/view/app.js` (the demo button of the menu).
