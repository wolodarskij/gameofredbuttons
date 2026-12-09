// Game constants. Change game rules and layout here, not in the game files.

const GAME_MODE = { ONE_PLAYER: 1, TWO_PLAYERS: 2, AI_MATCH: 3 };
// String keys for each mode, used for ui.game.hint.<key>.
const GAME_MODE_KEY = { 1: "onePlayer", 2: "twoPlayers", 3: "aiMatch" };

const PLAYER_STATE = { DEAD: 0, ALIVE: 1, WINNER: 2 };

// Values of KeyboardEvent.key.
const KEY = { ENTER: "Enter", SPACE: " " };

const COLORS = {
    BACKGROUND: "#faf7f2",
    INK: "#1b1b1b",
    MUTED: "#5f5a55",
    RED: "#d81e1e",
    RED_DARK: "#800000",
    PANEL: "#ffffff",
    BUTTON_FILL: "r(0.4, 0.35)#ff6a6a-#e01010:70-#a80000",
    BUTTON_STROKE: "#7a0000",
    BUTTON_STROKE_HOVER: "#ffb0b0",
    BUTTON_SHADOW: "#000000",
    FLASH: "#ffffff",
    TEXT: "#1b1b1b",
    TEXT_HOVER: "#d81e1e",
    SELECT_RING: "#d81e1e"
};

const FONT = {
    FAMILY: "Strangelove",
    WEIGHT: "bold",
    BODY: "'Segoe UI', Helvetica, Arial, sans-serif",
    MONO: "Consolas, 'Courier New', monospace"
};

// Type scale. Use these sizes, do not invent new ones.
const TEXT_SIZE = {
    TITLE: 56,
    HEADING: 40,
    MENU: 36,
    LABEL: 26,
    BODY: 20,
    SMALL: 16,
    LOG: 15,
    TINY: 13
};

const LAYOUT = {
    STAGE_WIDTH: 1200,
    STAGE_HEIGHT: 700,
    CENTER_X: 600,
    BUTTON_MIN_RADIUS: 10,
    BUTTON_MAX_RADIUS: 200,
    BUTTON_HIT_MIN_RADIUS: 28,
    HOVER_DOT_RADIUS: 6,
    HOVER_DOT_GAP: 22,
    BUTTON_Y: 470,
    PLAYER_AVATAR_Y: 80,
    PLAYER_NAME_Y: 212,
    PLAYER_CHANCE_Y: 240,
    SHADOW_OFFSET: { x: 4, y: 6 },
    PRESS_SINK: 0.9,
    FLASH_SCALE: 2.2,
    SHAKE_PX: 8,
    SHAKE_STEPS: 5,
    HINT_Y: 120,
    BUTTON_X: [300, 900],
    BLAST_X: [50, 650],
    BLAST_Y: 50,
    BLAST_SIZE: 500,
    AVATAR_SIZE: 100,
    AVATAR_MIRROR_SCALE: "-1 1",
    // Main menu
    HERO_Y: 120,
    HERO_RADIUS: 60,
    HERO_PULSE: 1.08,
    HERO_PULSE_MS: 700,
    HERO_BLAST_SIZE: 360,
    HERO_BLAST_MS: 1600,
    MENU_TITLE_Y: 225,
    MENU_FIRST_Y: 305,
    MENU_STEP: 58,
    DISCLAIMER_Y: 660,
    // Player selection
    CHOOSE_TITLE_Y: 110,
    CHOOSE_AVATAR_Y: 190,
    CHOOSE_AVATAR_PITCH: 290,
    CHOOSE_MARGIN: 80,
    CHOOSE_WIDE_COUNT: 4,
    CHOOSE_RING_RADIUS: 64,
    CHOOSE_ACTION_Y: 560,
    CHOOSE_BACK_Y: 615,
    // Help
    HELP_TEXT_Y: 330,
    HELP_BACK_Y: 560,
    // In game
    GAME_TITLE_Y: 40,
    TITLE_PANEL: { x: 200, y: 8, w: 800, h: 64, r: 12 },
    END_MENU_Y: [400, 455],
    END_PANEL: { x: 440, y: 362, w: 320, h: 130, r: 14 },
    STORY_X: 230,
    STORY_BOTTOM: 682,
    STORY_PANEL: { x: 200, w: 800, r: 10 },
    STORY_PAD: 14,
    STORY_LINE_HEIGHT: 18,
    STORY_MAX_LINES: 7,
    STORY_TAG_WIDTH: 9,
    STORY_WRAP_CHARS: 84,
    STORY_INDENT: 20,
    PANEL_OPACITY: 0.88
};

const RULES = {
    TICK_MS: 100,
    // The fire chance is reliability * (radius / maxRadius) to this power.
    // A value above 1 makes a small button almost useless.
    FIRE_EXPONENT: 2.2,
    AI_THINK_TICKS: 10,
    // Ticks between a malfunction and the start of the new button.
    MALFUNCTION_COOLDOWN: 45,
    // Ticks that the malfunction text stays on the label.
    MALFUNCTION_TEXT: 30,
    // Changes the target of the computer player by this part, up or down.
    AI_JITTER: 0.3,
    // The target of the computer player stays below this part of its best possible chance.
    AI_MAX_TARGET: 0.9
};

// Per-player stats. data/players.json can override each value.
// growth: radius gain per tick. maxRadius: button size limit.
// reliability: fire chance when the button is at full size.
// doomsdayChance: chance of one automatic press after death.
// aiAggression / aiDefence: fire chance thresholds in percent for the computer player.
const DEFAULT_STATS = {
    growth: 0.18,
    maxRadius: 200,
    reliability: 0.85,
    doomsdayChance: 0.5,
    aiAggression: 60,
    aiDefence: 65
};

const DATA = {
    STRINGS: "data/strings.json",
    PLAYERS: "data/players.json",
    RANDOM_IMAGE: "svg/random.svg",
    NUCLEAR_IMAGE: "svg/nuclear-explosions.svg"
};
