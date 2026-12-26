// Visual constants of the view: colors, sizes, positions and animation times.
// The game rules are in data/rules.json, not here.

export const COLOR = {
    BUNKER: 0x14191a,
    FLOOR: 0x101413,
    WALL: 0x1c2321,
    FELT: 0x2e4636,
    FELT_LINE: "rgba(230, 223, 200, 0.22)",
    FELT_BASE: "#2e4636",
    WOOD: 0x3b2416,
    GUNMETAL: 0x2b2f2c,
    STEEL: 0xb9bfc2,
    RED: 0xd81e1e,
    RED_DEAD: 0x4a3a38,
    BRASS: 0xb8913a,
    AMBER: 0xffb000,
    LAMP: 0xffe6b8,
    SHIRT: 0xe6dfc8,
    LEATHER: 0x2a1712,
    SMOKE: 0x8d877d,
    SMOKE_GLOW: 0x2a2522,
    PUFF: 0x8a8782,
    FIRE: 0xff7a1a,
    FIRE_CORE: 0xffe9a8,
    EMBER: 0xffb347,
    FLASH: 0xffffff,
    // The leader picture: the tint while the leader lives, and after the blast.
    FACE: 0xf2efe6,
    FACE_BURNT: 0x33201c,
    MAP_BACK: "#0d1311",
    MAP_LINE: "#3d5a4a",
    MAP_COAST: "#6f9a80",
    // The contours around the region of a leader.
    MAP_AROUND: "#4a6b5a",
    MAP_BLIP: "#d81e1e",
    HAZARD_YELLOW: "#f2c230",
    HAZARD_BLACK: "#161616",
    BRASS_LIGHT: "#d9b45a",
    BRASS_MID: "#a77d2c",
    BRASS_EDGE: "rgba(60, 40, 10, 0.7)",
    PLAQUE_TEXT: "#2a1d08",
    PAPER: "#e6dfc8",
    PHOTO: "#f4efe0",
    INK: "#1b1b1b"
};

export const FONT = {
    DISPLAY: "Strangelove",
    TYPE: "'Courier New', Courier, monospace"
};

// Units are meters. The table runs along the z axis. Side 0 sits at +z, side 1 at -z.
export const ROOM = {
    TABLE_TOP: 0.75,
    TABLE_WIDTH: 1.7,
    TABLE_LENGTH: 3.4,
    TABLE_THICKNESS: 0.08,
    // Place of the two table legs, as a part of the table length from the center.
    LEG_PART: 0.27,
    BUTTON_Z: 1.0,
    LEADER_Z: 1.82,
    LAMP_Y: 2.7,
    LAMP_RADIUS: 1.6,
    WALL_Z: 4.2,
    MAP_WIDTH: 5.2,
    MAP_HEIGHT: 2.2,
    MAP_Y: 2.2
};

// The place of the center of a leader's region on the map, as parts of the map width and height.
// The card of the leader covers the middle of the map, the plate of the display covers the left or the right,
// and the view from the seat cuts the top.
export const LEADER_MAP = {
    LEFT: 0.2,
    RIGHT: 0.8,
    PLACE_Y: 0.62
};

export const CAMERA = {
    FOV: 46,
    NEAR: 0.05,
    FAR: 40,
    // First person: behind the own button, a little above it.
    EYE_Y: 1.42,
    EYE_Z: 2.45,
    TARGET_Y: 0.69,
    TARGET_Z: -0.9,
    // Main menu: a slow circle around the table.
    ORBIT_RADIUS: 3.1,
    ORBIT_Y: 1.9,
    ORBIT_SPEED: 0.08,
    ORBIT_TARGET_Y: 0.9,
    // The view of a side that died: back and up, with the blast in the picture.
    AWAY_Y: 2.5,
    AWAY_Z: 5.6,
    AWAY_TARGET_Y: 1.9,
    AWAY_TARGET_Z: 1.6,
    AWAY_SECONDS: 0.9,
    SHAKE: 0.035,
    SHAKE_SECONDS: 0.8,
    MAX_PIXEL_RATIO: 2
};

// The 3D button is built at radius 1 and scaled. Scale = BASE + radius * PER_UNIT.
export const BUTTON = {
    BASE: 0.03,
    PER_UNIT: 0.0011,
    HIT_MIN: 0.12,
    PLINTH_RADIUS: 1.25,
    PLINTH_HEIGHT: 0.35,
    CAP_HEIGHT: 0.55,
    SINK: 0.22,
    LAMPS: 4,
    LAMP_RADIUS: 0.13,
    LAMP_RING: 1.13,
    GUARD_POSTS: 4,
    GUARD_HEIGHT: 1.05,
    GUARD_RING: 1.2,
    SPARKS: 48,
    SPARK_SPEED: 2.2,
    HALO_SIZE: 4.2,
    // The brass plate is a low tent on the table, on the far side of the button. Each side reads one face.
    // The distance lets the owner read the plate above the cap of the button.
    PLAQUE_WIDTH: 2.5,
    PLAQUE_HEIGHT: 0.72,
    PLAQUE_FAR: 2.9,
    PLAQUE_LEAN: 0.5,
    // The start radius of the model, before the match gives the first value.
    START_RADIUS: 10,
    // The smoke of a malfunction.
    PUFFS: 3,
    PUFF_SIZE: 0.22,
    PUFF_RISE: 0.55,
    // Seconds.
    POP_TIME: 0.35,
    PRESS_TIME: 0.12,
    SHAKE_TIME: 0.5,
    SHAKE_AMOUNT: 0.08,
    FLASH_TIME: 0.6,
    PUFF_TIME: 1.4,
    SMOOTH: 12
};

// The button of the main menu: its size limit and the part of the cycle in which it grows.
export const DEMO = {
    MAX_RADIUS: 200,
    RELIABILITY: 1,
    GROW_PART: 0.8,
    SECONDS: 9
};

export const LEADER = {
    // The photo card: the picture above, the name below.
    CARD_WIDTH: 0.62,
    CARD_HEIGHT: 0.775,
    CARD_Y: 1.5,
    CARD_Z: -0.14,
    SHOULDER_RADIUS: 0.3,
    WAIST_RADIUS: 0.25,
    TORSO_HEIGHT: 0.56,
    TORSO_FLAT: 0.58,
    TORSO_Z: 0.08,
    ARM_LENGTH: 0.34,
    ARM_RADIUS: 0.055,
    ARM_X: 0.33,
    ARM_Z: -0.2,
    ARM_TURN: 0.35,
    HAND_RADIUS: 0.065,
    SHIRT_WIDTH: 0.15,
    SHIRT_HEIGHT: 0.34,
    // The top of the shirt and of the tie, below the shoulders.
    SHIRT_DROP: 0.03,
    TIE_DROP: 0.07,
    // Width and length of the tie of each costume style with a tie.
    TIE: { suit: [0.05, 0.3], longTie: [0.065, 0.44] },
    // The costume style "tunic": a closed jacket with a row of buttons and a badge, no shirt and no tie.
    TUNIC_STYLE: "tunic",
    TUNIC_BUTTONS: 4,
    TUNIC_BUTTON_RADIUS: 0.014,
    TUNIC_BUTTON_DROP: 0.12,
    TUNIC_BUTTON_STEP: 0.1,
    BADGE_RADIUS: 0.022,
    BADGE_X: 0.12,
    BADGE_DROP: 0.28,
    CHAIR_WIDTH: 0.8,
    CHAIR_HEIGHT: 1.2,
    CHAIR_DEPTH: 0.12,
    CHAIR_Z: 0.3,
    FALL_TIME: 1.2,
    // Seconds and meters of the small movements.
    LEAN_TIME: 0.45,
    LEAN_ANGLE: 0.1,
    SHAKE_TIME: 0.5,
    SHAKE_AMOUNT: 0.025
};

export const BLAST = {
    TIME: 4.2,
    FLASH_SIZE: 1.6,
    STEM_HEIGHT: 2.1,
    CAP_SIZE: 0.95,
    BILLOWS: 7,
    RING_SIZE: 2.0,
    EMBERS: 70,
    EMBER_SPEED: 3.2,
    LIGHT: 60
};

// The typed name of the player. The 2D game uses the same key and the same length.
export const PLAYER_NAME = {
    MAX: 20,
    STORAGE_KEY: "gameofredbuttons.playerName"
};

// Milliseconds.
export const TIMING = {
    END_SCREEN_DELAY: 2400,
    // The end screen takes the keyboard focus after this time, so that a late press starts nothing.
    END_FOCUS_DELAY: 1200,
    STATUS_TEXT: 3000,
    // The reason of a malfunction is a sentence, so it stays longer than the other status texts.
    STATUS_REASON: 7000,
    MAX_TICKS_PER_FRAME: 10
};

export const TEXTURE = {
    FACE_W: 512,
    FACE_H: 640,
    STRIPE: 512,
    PLAQUE_W: 512,
    PLAQUE_H: 192,
    MAP_W: 1024,
    MAP_H: 432,
    // Line widths of the map: the region of the leader, and the contours around it.
    MAP_FOCUS_LINE: 4,
    MAP_AROUND_LINE: 2,
    FELT_W: 512,
    FELT_H: 1024,
    CLOUD: 256,
    GLOW: 128
};
