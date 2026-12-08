// Textures drawn on a canvas: hazard stripes, glow, brass plates, the wall map and the leader faces.
// The caller owns each texture and disposes of it.

import * as THREE from "three";
import { COLOR, FONT, TEXTURE } from "./look.js";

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

// Engraved text on a plate. lines: array of strings. light: brass background, else paper.
export function plateTexture(lines, brass) {
    const element = canvas(TEXTURE.PLAQUE_W, TEXTURE.PLAQUE_H);
    const g = element.getContext("2d");
    if (brass) {
        const gradient = g.createLinearGradient(0, 0, element.width, element.height);
        gradient.addColorStop(0, "#d9b45a");
        gradient.addColorStop(0.5, "#a77d2c");
        gradient.addColorStop(1, "#d2a94e");
        g.fillStyle = gradient;
    } else {
        g.fillStyle = COLOR.PAPER;
    }
    g.fillRect(0, 0, element.width, element.height);
    g.strokeStyle = brass ? "rgba(60,40,10,0.7)" : COLOR.INK;
    g.lineWidth = 6;
    g.strokeRect(10, 10, element.width - 20, element.height - 20);

    g.fillStyle = brass ? COLOR.PLAQUE_TEXT : COLOR.INK;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const lineHeight = (element.height - 40) / lines.length;
    const fontSize = Math.min(64, lineHeight * 0.8);
    g.font = "bold " + fontSize + "px " + FONT.DISPLAY + ", " + FONT.TYPE;
    lines.forEach((line, i) => {
        g.fillText(line.toUpperCase(), element.width / 2, 20 + lineHeight * (i + 0.5), element.width - 50);
    });
    return toTexture(element);
}

// The situation map on the back wall: a grid, coast lines of no real place, and red blips.
export function mapTexture(random) {
    const element = canvas(TEXTURE.MAP_W, TEXTURE.MAP_H);
    const g = element.getContext("2d");
    g.fillStyle = "#0d1311";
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
    // Land masses: closed wobbly shapes.
    g.strokeStyle = "#6f9a80";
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

const faceCache = new Map();

// Loads an SVG face into a square texture with a transparent background.
export function faceTexture(url) {
    if (faceCache.has(url)) return faceCache.get(url);
    const element = canvas(TEXTURE.FACE, TEXTURE.FACE);
    const texture = toTexture(element);
    const image = new Image();
    image.onload = () => {
        const g = element.getContext("2d");
        g.clearRect(0, 0, element.width, element.height);
        g.drawImage(image, 0, 0, element.width, element.height);
        texture.needsUpdate = true;
    };
    image.src = url;
    faceCache.set(url, texture);
    return texture;
}
