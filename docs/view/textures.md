# Textures

Path: `src/view/textures.js`

## Functions

All textures are canvas textures in the sRGB color space. The caller disposes of them.

- `hazardTexture()`: yellow and black stripes, repeated three times around the collar.
- `glowTexture()`: a white radial glow for the halo, the sparks, the smoke of a malfunction and the blast flash.
- `plateTexture(lines)`: engraved text on brass, in the display face with an outline.
- `feltTexture()`: the green felt of the table with a border line, a center line and two circles at each
  button place.
- `mapTexture(random)`: a dark map with a grid and six closed coast lines of no real place.
- `leaderMapTexture(contours, placeX)`: the same dark map and grid with the contours of one entry of
  `data/maps.json`, without names. The region of the leader has a bright line, the contours around it a thin line.
  `placeX` is `LEADER_MAP.LEFT` or `LEADER_MAP.RIGHT`: the place of the center of the region on the map.
- `blipPositions(random, count)`: positions and phases of the map blips.
- `cloudTexture(random)`: light and dark patches that tile, for the cloud of a blast.
- `faceTexture(url, name)`: a photo card. It draws the SVG picture on paper and the name below it.
  The texture is cached for each picture and name and stays for the whole session, because each match uses
  the cards again.

## Used by

`src/view/buttonModel.js`, `src/view/leaderModel.js`, `src/view/warRoom.js`, `src/view/app.js`.
