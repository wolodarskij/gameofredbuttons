// Visual constants of the view: colors, sizes, positions and animation times.
// The game rules are in data/rules.json, not here.

export const COLOR = {
    BUNKER: 0x14191a,
    FLOOR: 0x101413,
    WALL: 0x1c2321,
    FELT: 0x2e4636,
    WOOD: 0x3b2416,
    GUNMETAL: 0x2b2f2c,
    STEEL: 0xb9bfc2,
    RED: 0xd81e1e,
    RED_DEAD: 0x4a3a38,
    BRASS: 0xb8913a,
    AMBER: 0xffb000,
    LAMP: 0xffe6b8,
    SUIT: 0x1d1f24,
    SHIRT: 0xe6dfc8,
    SMOKE: 0x5b5c58,
    FIRE: 0xff7a1a,
    FLASH: 0xffffff,
    MAP_LINE: "#3d5a4a",
    MAP_BLIP: "#d81e1e",
    HAZARD_YELLOW: "#f2c230",
    HAZARD_BLACK: "#161616",
    PLAQUE_TEXT: "#2a1d08",
    PAPER: "#e6dfc8",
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
    TABLE_LENGTH: 4.4,
    TABLE_THICKNESS: 0.08,
    BUTTON_Z: 1.35,
    LEADER_Z: 2.3,
    LAMP_Y: 2.7,
    LAMP_RADIUS: 1.6,
    WALL_Z: 4.6,
    MAP_WIDTH: 5.2,
    MAP_HEIGHT: 2.2,
    MAP_Y: 2.2
};

export const CAMERA = {
    FOV: 50,
    NEAR: 0.05,
    FAR: 40,
    // First person: behind the own button, a little above it.
    EYE_Y: 1.5,
    EYE_Z: 2.75,
    TARGET_Y: 0.8,
    TARGET_Z: -0.6,
    // Main menu: a slow circle around the table.
    ORBIT_RADIUS: 3.6,
    ORBIT_Y: 2.0,
    ORBIT_SPEED: 0.08,
    ORBIT_TARGET_Y: 0.9,
    SHAKE: 0.035,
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
    PLAQUE_Y: 1.45,
    PLAQUE_BACK: 1.75,
    // Seconds.
    POP_TIME: 0.35,
    PRESS_TIME: 0.12,
    SHAKE_TIME: 0.5,
    SHAKE_AMOUNT: 0.08,
    FLASH_TIME: 0.6,
    SMOOTH: 12
};

export const LEADER = {
    FACE_SIZE: 0.5,
    FACE_Y: 1.5,
    TORSO_WIDTH: 0.56,
    TORSO_HEIGHT: 0.62,
    TORSO_DEPTH: 0.3,
    CHAIR_HEIGHT: 1.25,
    FALL_TIME: 1.2,
    PLATE_Z: 0.62
};

export const BLAST = {
    TIME: 4.0,
    FLASH_SIZE: 1.4,
    STEM_HEIGHT: 2.2,
    CAP_SIZE: 1.1,
    RING_SIZE: 3.0
};

// Milliseconds.
export const TIMING = {
    END_SCREEN_DELAY: 2200,
    STATUS_TEXT: 3000,
    MENU_DEMO_SECONDS: 9,
    MAX_TICKS_PER_FRAME: 10
};

export const TEXTURE = {
    FACE: 512,
    STRIPE: 512,
    PLAQUE_W: 512,
    PLAQUE_H: 192,
    MAP_W: 1024,
    MAP_H: 432,
    GLOW: 128
};
