# Textures

Path: `src/view/textures.js`

## Functions

All textures are canvas textures in the sRGB color space. The caller disposes of them.

- `hazardTexture()`: yellow and black stripes, repeated three times around the collar.
- `glowTexture()`: a white radial glow for the halo, the sparks and the blast flash.
- `plateTexture(lines, brass)`: engraved text on brass, or printed text on paper.
- `mapTexture(random)`: a dark map with a grid and six closed coast lines.
- `blipPositions(random, count)`: positions and phases of the map blips.
- `faceTexture(url)`: draws an SVG face into a 512 by 512 canvas. The texture is cached for each URL and
  stays for the whole session, because each match uses the faces again.

## Used by

`src/view/buttonModel.js`, `src/view/leaderModel.js`, `src/view/warRoom.js`, `src/view/app.js`.
