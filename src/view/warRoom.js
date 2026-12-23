// The war room: the floor, the long table with green felt, the ring lamp above it,
// the situation map on the two end walls, and the lights. In a match, each end wall shows the map of its leader.

import * as THREE from "three";
import { COLOR, ROOM } from "./look.js";
import { feltTexture, mapTexture, leaderMapTexture, blipPositions } from "./textures.js";
import { mulberry32 } from "../core/rng.js";

// A fixed seed: the map looks the same in each session.
const MAP_SEED = 1962;
const BLIPS = 14;
const RIM = 0.06;

export class WarRoom {
    // maps: data/maps.json, the contours for each leader id.
    constructor(scene, maps) {
        this.scene = scene;
        this.maps = maps;
        this.leaderMaps = new Map();
        this.root = new THREE.Group();
        scene.add(this.root);
        this.disposables = [];
        this.time = 0;
        const track = (item) => {
            this.disposables.push(item);
            return item;
        };

        scene.background = new THREE.Color(COLOR.BUNKER);
        scene.fog = new THREE.Fog(COLOR.BUNKER, 5, 14);

        const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(30, 30)),
            track(new THREE.MeshStandardMaterial({ color: COLOR.FLOOR, roughness: 0.95 })));
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        this.root.add(floor);

        this.buildTable(track);
        this.buildLamp(track);
        this.buildMaps(track);
        this.buildLights();
    }

    buildTable(track) {
        const top = ROOM.TABLE_TOP;
        const felt = track(new THREE.MeshStandardMaterial({ map: track(feltTexture()), roughness: 1 }));
        // The wood is matt. A shiny rim would show a different reflection to each side of the table.
        const wood = track(new THREE.MeshStandardMaterial({ color: COLOR.WOOD, roughness: 0.85, metalness: 0 }));

        const slab = new THREE.Mesh(track(new THREE.BoxGeometry(ROOM.TABLE_WIDTH, ROOM.TABLE_THICKNESS, ROOM.TABLE_LENGTH)),
            [wood, wood, felt, wood, wood, wood]);
        slab.position.y = top - ROOM.TABLE_THICKNESS / 2;
        slab.receiveShadow = true;
        slab.castShadow = true;
        this.root.add(slab);

        // A wood rim around the felt.
        const rimGeometryLong = track(new THREE.BoxGeometry(RIM, 0.03, ROOM.TABLE_LENGTH + RIM));
        const rimGeometryShort = track(new THREE.BoxGeometry(ROOM.TABLE_WIDTH + RIM, 0.03, RIM));
        for (const side of [-1, 1]) {
            const long = new THREE.Mesh(rimGeometryLong, wood);
            long.position.set(side * ROOM.TABLE_WIDTH / 2, top + 0.005, 0);
            this.root.add(long);
            const short = new THREE.Mesh(rimGeometryShort, wood);
            short.position.set(0, top + 0.005, side * ROOM.TABLE_LENGTH / 2);
            this.root.add(short);
        }

        const legGeometry = track(new THREE.BoxGeometry(0.5, top - ROOM.TABLE_THICKNESS, 0.5));
        for (const end of [-1, 1]) {
            const leg = new THREE.Mesh(legGeometry, wood);
            leg.position.set(0, (top - ROOM.TABLE_THICKNESS) / 2, end * ROOM.TABLE_LENGTH * ROOM.LEG_PART);
            this.root.add(leg);
        }
    }

    // The ring lamp hangs above the table and lights it from above.
    buildLamp(track) {
        this.lampMaterial = track(new THREE.MeshStandardMaterial({ color: COLOR.LAMP, emissive: COLOR.LAMP, emissiveIntensity: 1.6 }));
        const ring = new THREE.Mesh(track(new THREE.TorusGeometry(ROOM.LAMP_RADIUS, 0.04, 12, 96)), this.lampMaterial);
        ring.rotation.x = Math.PI / 2;
        ring.scale.set(0.75, 1.3, 1);
        ring.position.y = ROOM.LAMP_Y;
        this.root.add(ring);
    }

    buildMaps(track) {
        const random = mulberry32(MAP_SEED);
        this.mapTexture = track(mapTexture(random));
        // The material of the wall behind each side. Side 0 sits at +z.
        this.mapMaterials = [0, 1].map(() => track(new THREE.MeshStandardMaterial({
            map: this.mapTexture, emissive: 0xffffff, emissiveMap: this.mapTexture, emissiveIntensity: 0.55, roughness: 0.8
        })));
        const geometry = track(new THREE.PlaneGeometry(ROOM.MAP_WIDTH, ROOM.MAP_HEIGHT));
        this.blipMaterial = track(new THREE.MeshBasicMaterial({ color: COLOR.RED, transparent: true }));
        const blipGeometry = track(new THREE.CircleGeometry(0.035, 12));
        this.blips = [];

        // One map behind each end of the table.
        for (const end of [-1, 1]) {
            const map = new THREE.Mesh(geometry, this.mapMaterials[end > 0 ? 0 : 1]);
            map.position.set(0, ROOM.MAP_Y, end * ROOM.WALL_Z);
            map.rotation.y = end > 0 ? Math.PI : 0;
            this.root.add(map);
            for (const blip of blipPositions(random, BLIPS)) {
                const mesh = new THREE.Mesh(blipGeometry, this.blipMaterial.clone());
                this.disposables.push(mesh.material);
                const x = (blip.x - 0.5) * ROOM.MAP_WIDTH;
                const y = ROOM.MAP_Y + (0.5 - blip.y) * ROOM.MAP_HEIGHT;
                mesh.position.set(end > 0 ? -x : x, y, end * (ROOM.WALL_Z - 0.01));
                mesh.rotation.y = map.rotation.y;
                mesh.userData.phase = blip.phase;
                this.root.add(mesh);
                this.blips.push(mesh);
            }
        }
    }

    // The map of a leader, or the map of no real place for an id without contours.
    leaderMap(id, placeX) {
        if (!this.maps[id]) return this.mapTexture;
        const key = id + placeX;
        if (!this.leaderMaps.has(key)) {
            const texture = leaderMapTexture(this.maps[id], placeX);
            this.leaderMaps.set(key, texture);
            this.disposables.push(texture);
        }
        return this.leaderMaps.get(key);
    }

    // Shows the map of each side on the wall behind it. ids: the ids of side 0 and side 1, or an empty list.
    // places: the place of the region on each of the two maps, LEADER_MAP.LEFT or LEADER_MAP.RIGHT.
    setMaps(ids, places) {
        this.mapMaterials.forEach((material, side) => {
            const texture = this.leaderMap(ids[side], places[side]);
            material.map = texture;
            material.emissiveMap = texture;
        });
    }

    buildLights() {
        const hemi = new THREE.HemisphereLight(0x9fb4a8, 0x1a1410, 0.6);
        this.root.add(hemi);

        const spot = new THREE.SpotLight(COLOR.LAMP, 46, 8, Math.PI / 3.6, 0.6, 1.4);
        spot.position.set(0, ROOM.LAMP_Y + 0.6, 0);
        spot.target.position.set(0, ROOM.TABLE_TOP, 0);
        spot.castShadow = true;
        spot.shadow.mapSize.set(1024, 1024);
        spot.shadow.bias = -0.0005;
        // The leaders are on their own render layers. They still cast shadows.
        spot.shadow.camera.layers.enableAll();
        this.root.add(spot);
        this.root.add(spot.target);

        // Two lights for the blasts, one for each end of the table. Their intensity is 0 at rest.
        this.blastLights = [0, 1].map(() => {
            const light = new THREE.PointLight(COLOR.FIRE, 0, 9, 1.5);
            this.root.add(light);
            return light;
        });
    }

    update(dt) {
        this.time += dt;
        for (const blip of this.blips) {
            blip.material.opacity = 0.25 + 0.75 * Math.max(0, Math.sin(this.time * 1.7 + blip.userData.phase));
        }
    }

    dispose() {
        this.root.removeFromParent();
        for (const item of this.disposables) item.dispose();
        this.disposables = [];
    }
}
