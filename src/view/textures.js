// Textures drawn on a canvas: hazard stripes, glow, the brass plate, the table felt, the wall map,
// the blast cloud and the photo cards of the leaders. The caller owns each texture and disposes of it.
// The photo cards are the exception: faceTexture() keeps them for the whole session.

import * as THREE from "three";
import { COLOR, FONT, LEADER_MAP, ROOM, TEXTURE } from "./look.js";

function canvas(width, height) {
    const element = document.createElement("canvas");
    element.width = width;
    element.height = height;
    return element;
}

function toTexture(element) {
    const texture = new THREE.CanvasTexture(element);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
}

// Yellow and black diagonal stripes for the hazard collar.
export function hazardTexture() {
    const size = TEXTURE.STRIPE;
    const element = canvas(size, size / 8);
    const g = element.getContext("2d");
    g.fillStyle = COLOR.HAZARD_YELLOW;
    g.fillRect(0, 0, element.width, element.height);
    g.fillStyle = COLOR.HAZARD_BLACK;
    const step = element.height * 2;
    for (let x = -element.height; x < element.width + element.height; x += step) {
        g.beginPath();
        g.moveTo(x, element.height);
        g.lineTo(x + element.height, 0);
        g.lineTo(x + element.height * 2, 0);
        g.lineTo(x + element.height, element.height);
        g.closePath();
        g.fill();
    }
    const texture = toTexture(element);
    texture.wrapS = THREE.RepeatWrapping;
    texture.repeat.set(3, 1);
    return texture;
}

// A soft round glow, white in the center. Material color tints it.
export function glowTexture() {
    const size = TEXTURE.GLOW;
    const element = canvas(size, size);
    const g = element.getContext("2d");
    const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.3, "rgba(255,255,255,0.45)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, size, size);
    return toTexture(element);
}

// Engraved text on a brass plate. lines: array of strings.
export function plateTexture(lines) {
    const element = canvas(TEXTURE.PLAQUE_W, TEXTURE.PLAQUE_H);
    const g = element.getContext("2d");
    const gradient = g.createLinearGradient(0, 0, element.width, element.height);
    gradient.addColorStop(0, COLOR.BRASS_LIGHT);
    gradient.addColorStop(0.5, COLOR.BRASS_MID);
    gradient.addColorStop(1, COLOR.BRASS_LIGHT);
    g.fillStyle = gradient;
    g.fillRect(0, 0, element.width, element.height);
    g.strokeStyle = COLOR.BRASS_EDGE;
    g.lineWidth = 6;
    g.strokeRect(10, 10, element.width - 20, element.height - 20);

    g.fillStyle = COLOR.PLAQUE_TEXT;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lineHeight = (element.height - 40) / lines.length;
    const fontSize = Math.min(78, lineHeight * 0.86);
    g.font = fontSize + "px " + FONT.DISPLAY + ", " + FONT.TYPE;
    // The display face has thin strokes. An outline in the text color makes them heavy enough for a plate.
    g.strokeStyle = COLOR.PLAQUE_TEXT;
    g.lineWidth = 3;
    lines.forEach((line, i) => {
        const y = 20 + lineHeight * (i + 0.5);
        g.strokeText(line.toUpperCase(), element.width / 2, y, element.width - 50);
        g.fillText(line.toUpperCase(), element.width / 2, y, element.width - 50);
    });
    return toTexture(element);
}

// The felt of the table top: a border line, a center line, and two circles at the place of each button.
// The texture covers the whole top. Its v axis runs along the table.
export function feltTexture() {
    const element = canvas(TEXTURE.FELT_W, TEXTURE.FELT_H);
    const g = element.getContext("2d");
    const w = element.width;
    const h = element.height;
    g.fillStyle = COLOR.FELT_BASE;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = COLOR.FELT_LINE;
    g.lineWidth = 4;
    const inset = w * 0.05;
    g.strokeRect(inset, inset * (h / w) * (ROOM.TABLE_WIDTH / ROOM.TABLE_LENGTH), w - inset * 2,
        h - inset * 2 * (h / w) * (ROOM.TABLE_WIDTH / ROOM.TABLE_LENGTH));
    g.beginPath();
    g.moveTo(inset, h / 2);
    g.lineTo(w - inset, h / 2);
    g.stroke();
    // The canvas is stretched over the table. The two radii make the circle round on the table.
    const perMeterX = w / ROOM.TABLE_WIDTH;
    const perMeterY = h / ROOM.TABLE_LENGTH;
    for (const end of [-1, 1]) {
        const cy = h / 2 + end * ROOM.BUTTON_Z * perMeterY;
        for (const radius of [0.4, 0.45]) {
            g.beginPath();
            g.ellipse(w / 2, cy, radius * perMeterX, radius * perMeterY, 0, 0, Math.PI * 2);
            g.stroke();
        }
    }
    return toTexture(element);
}

// The empty situation map: a dark board with a grid.
function mapBoard() {
    const element = canvas(TEXTURE.MAP_W, TEXTURE.MAP_H);
    const g = element.getContext("2d");
    g.fillStyle = COLOR.MAP_BACK;
    g.fillRect(0, 0, element.width, element.height);
    g.strokeStyle = COLOR.MAP_LINE;
    g.lineWidth = 1;
    for (let x = 0; x <= element.width; x += element.width / 24) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, element.height);
        g.stroke();
    }
    for (let y = 0; y <= element.height; y += element.height / 10) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(element.width, y);
        g.stroke();
    }
    return element;
}

// The map of a leader: only contours, without names.
// contours: one entry of data/maps.json. Each line is a flat list x, y, x, y from the center of the region,
// in parts of the map height. placeX: LEADER_MAP.LEFT or LEADER_MAP.RIGHT.
export function leaderMapTexture(contours, placeX) {
    const element = mapBoard();
    const g = element.getContext("2d");
    g.lineJoin = "round";
    const x0 = placeX * element.width;
    const y0 = LEADER_MAP.PLACE_Y * element.height;
    const draw = (lines, color, width) => {
        g.strokeStyle = color;
        g.lineWidth = width;
        for (const line of lines) {
            g.beginPath();
            for (let i = 0; i < line.length; i += 2) g.lineTo(x0 + line[i] * element.height, y0 + line[i + 1] * element.height);
            g.stroke();
        }
    };
    draw(contours.around, COLOR.MAP_AROUND, TEXTURE.MAP_AROUND_LINE);
    draw(contours.focus, COLOR.MAP_COAST, TEXTURE.MAP_FOCUS_LINE);
    return toTexture(element);
}

// The situation map for a side without a map of its own: coast lines of no real place.
export function mapTexture(random) {
    const element = mapBoard();
    const g = element.getContext("2d");
    // Land masses: closed wobbly shapes.
    g.strokeStyle = COLOR.MAP_COAST;
    g.lineWidth = 3;
    for (let i = 0; i < 6; i++) {
        const cx = (0.1 + 0.8 * random()) * element.width;
        const cy = (0.2 + 0.6 * random()) * element.height;
        const r = (0.06 + 0.1 * random()) * element.width;
        g.beginPath();
        for (let a = 0; a <= 24; a++) {
            const angle = (a / 24) * Math.PI * 2;
            const wobble = 0.65 + 0.35 * random();
            const x = cx + Math.cos(angle) * r * wobble;
            const y = cy + Math.sin(angle) * r * wobble * 0.55;
            if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.closePath();
        g.stroke();
    }
    return toTexture(element);
}

// Positions of the red blips on the map, as parts of the map size. The blips are meshes, so they can blink.
export function blipPositions(random, count) {
    const result = [];
    for (let i = 0; i < count; i++) {
        result.push({ x: random(), y: 0.2 + 0.6 * random(), phase: random() * Math.PI * 2 });
    }
    return result;
}

// Light and dark patches for the cloud of a blast. The texture tiles in both directions.
// random: a function that gives numbers from 0 to 1.
export function cloudTexture(random) {
    const size = TEXTURE.CLOUD;
    const element = canvas(size, size);
    const g = element.getContext("2d");
    g.fillStyle = "#a8a8a8";
    g.fillRect(0, 0, size, size);
    for (let i = 0; i < 220; i++) {
        const x = random() * size;
        const y = random() * size;
        const r = (0.03 + 0.07 * random()) * size;
        const light = random() > 0.5;
        // Each patch is drawn nine times, so that it continues across the edges.
        for (const dx of [-size, 0, size]) {
            for (const dy of [-size, 0, size]) {
                const gradient = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
                gradient.addColorStop(0, light ? "rgba(255,255,255,0.4)" : "rgba(0,0,0,0.3)");
                gradient.addColorStop(1, light ? "rgba(255,255,255,0)" : "rgba(0,0,0,0)");
                g.fillStyle = gradient;
                g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
            }
        }
    }
    const texture = toTexture(element);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

const faceCache = new Map();

// The photo card of a leader: the SVG picture on light paper, and the name below it.
// The leader choice shows the same picture on the same paper.
export function faceTexture(url, name) {
    const key = url + "|" + name;
    if (faceCache.has(key)) return faceCache.get(key);
    const w = TEXTURE.FACE_W;
    const h = TEXTURE.FACE_H;
    const element = canvas(w, h);
    const texture = toTexture(element);
    const g = element.getContext("2d");
    const card = () => {
        g.fillStyle = COLOR.PHOTO;
        g.fillRect(0, 0, w, h);
        g.strokeStyle = COLOR.INK;
        g.lineWidth = 10;
        g.strokeRect(5, 5, w - 10, h - 10);
        g.fillStyle = COLOR.INK;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = "bold 50px " + FONT.TYPE;
        g.fillText(name.toUpperCase(), w / 2, (w + h) / 2 - 8, w - 50);
    };
    card();
    const image = new Image();
    image.onload = () => {
        const inset = w * 0.07;
        g.drawImage(image, inset, inset, w - inset * 2, w - inset * 2);
        texture.needsUpdate = true;
    };
    image.src = url;
    faceCache.set(key, texture);
    return texture;
}
