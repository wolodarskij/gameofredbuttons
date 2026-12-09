// A nuclear blast at the place of a leader: a flash, a mushroom cloud of fire that turns to smoke,
// embers, and a shock ring on the table.
// The blast removes itself and disposes of its GPU resources when it ends.
// The light is a light of the war room. A new light in the scene would compile the shaders again.

import * as THREE from "three";
import { BLAST, COLOR, ROOM } from "./look.js";

const FIRE = new THREE.Color(COLOR.FIRE);
const CORE = new THREE.Color(COLOR.FIRE_CORE);
const SMOKE = new THREE.Color(COLOR.SMOKE);
const SMOKE_GLOW = new THREE.Color(COLOR.SMOKE_GLOW);

// The part of the blast time at which the smoke starts to go away.
const FADE_START = 0.68;
const GRAVITY = 2.4;

export class Blast {
    // glow: the glow texture. cloud: the cloud texture. light: a blast light of the war room.
    constructor(scene, z, glow, cloud, light) {
        this.scene = scene;
        this.t = 0;
        this.done = false;
        this.root = new THREE.Group();
        this.root.position.set(0, ROOM.TABLE_TOP, z);
        scene.add(this.root);
        this.disposables = [];
        const track = (item) => {
            this.disposables.push(item);
            return item;
        };

        // The cloud takes the light of the room and glows by itself while it is hot.
        // alphaHash lets it dissolve without a sort of transparent parts.
        this.cloudMaterial = track(new THREE.MeshStandardMaterial({
            map: cloud, emissiveMap: cloud, color: COLOR.FIRE, emissive: COLOR.FIRE_CORE,
            emissiveIntensity: 3, roughness: 1, alphaHash: true
        }));

        this.flashMaterial = track(new THREE.SpriteMaterial({
            map: glow, color: COLOR.FLASH, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        this.flash = new THREE.Sprite(this.flashMaterial);
        this.flash.position.y = 0.6;
        this.root.add(this.flash);

        this.stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.2, 0.36, 1, 24, 6, true)), this.cloudMaterial);
        this.root.add(this.stem);
        this.foot = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.2, 12, 32)), this.cloudMaterial);
        this.foot.rotation.x = Math.PI / 2;
        this.root.add(this.foot);

        // The cap: one big ball with smaller balls around it.
        this.capGroup = new THREE.Group();
        const ball = track(new THREE.SphereGeometry(1, 24, 16));
        const center = new THREE.Mesh(ball, this.cloudMaterial);
        center.scale.set(0.95, 0.62, 0.95);
        this.capGroup.add(center);
        this.billows = [];
        for (let i = 0; i < BLAST.BILLOWS; i++) {
            const angle = (i / BLAST.BILLOWS) * Math.PI * 2;
            const billow = new THREE.Mesh(ball, this.cloudMaterial);
            billow.position.set(Math.cos(angle) * 0.72, -0.16, Math.sin(angle) * 0.72);
            billow.userData.size = 0.42 + 0.1 * Math.sin(i * 2.4);
            billow.userData.phase = i * 1.7;
            this.capGroup.add(billow);
            this.billows.push(billow);
        }
        this.root.add(this.capGroup);

        this.ringMaterial = track(new THREE.MeshBasicMaterial({
            color: COLOR.LAMP, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
        }));
        this.ring = new THREE.Mesh(track(new THREE.RingGeometry(0.86, 1, 64)), this.ringMaterial);
        this.ring.rotation.x = -Math.PI / 2;
        this.ring.position.y = 0.012;
        this.root.add(this.ring);

        this.buildEmbers(track, glow);

        this.light = light;
        this.light.position.set(0, ROOM.TABLE_TOP + 1, z);
    }

    buildEmbers(track, glow) {
        const positions = new Float32Array(BLAST.EMBERS * 3);
        this.emberVelocity = new Float32Array(BLAST.EMBERS * 3);
        for (let i = 0; i < BLAST.EMBERS; i++) {
            const angle = Math.random() * Math.PI * 2;
            const out = BLAST.EMBER_SPEED * (0.25 + 0.75 * Math.random());
            const k = i * 3;
            positions[k + 1] = 0.2;
            this.emberVelocity[k] = Math.cos(angle) * out * 0.6;
            this.emberVelocity[k + 1] = out * (0.4 + 0.8 * Math.random());
            this.emberVelocity[k + 2] = Math.sin(angle) * out * 0.6;
        }
        const geometry = track(new THREE.BufferGeometry());
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        this.emberMaterial = track(new THREE.PointsMaterial({
            map: glow, color: COLOR.EMBER, size: 0.07, transparent: true,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
        this.embers = new THREE.Points(geometry, this.emberMaterial);
        this.embers.frustumCulled = false;
        this.root.add(this.embers);
    }

    update(dt) {
        if (this.done) return;
        this.t += dt / BLAST.TIME;
        const t = Math.min(1, this.t);

        const flash = Math.max(0, 1 - t * 5);
        this.flash.scale.setScalar(BLAST.FLASH_SIZE * (0.5 + t * 8));
        this.flashMaterial.opacity = flash;

        const rise = 1 - Math.pow(1 - Math.min(1, t * 1.5), 3);
        const height = 0.1 + BLAST.STEM_HEIGHT * rise;
        this.stem.scale.set(0.5 + 0.7 * rise, height, 0.5 + 0.7 * rise);
        this.stem.position.y = height / 2;
        this.foot.scale.setScalar(0.4 + 1.1 * rise);
        this.foot.position.y = 0.12 * rise;
        this.capGroup.position.y = height;
        this.capGroup.scale.setScalar(BLAST.CAP_SIZE * (0.2 + rise));
        this.capGroup.rotation.y += dt * 0.35;
        for (const billow of this.billows) {
            // The balls of the cap roll: each one changes its size a little.
            billow.scale.setScalar(billow.userData.size * (1 + 0.14 * Math.sin(this.t * 14 + billow.userData.phase)));
        }
        // The cloud texture moves up the stem and around the cap.
        this.cloudMaterial.map.offset.y -= dt * 0.25;

        // Fire turns to smoke, then the smoke dissolves.
        const cool = Math.min(1, t * 2.6);
        this.cloudMaterial.color.copy(FIRE).lerp(SMOKE, cool);
        this.cloudMaterial.emissive.copy(CORE).lerp(FIRE, Math.min(1, cool * 2)).lerp(SMOKE_GLOW, cool);
        this.cloudMaterial.opacity = t < FADE_START ? 1 : 1 - (t - FADE_START) / (1 - FADE_START);

        this.ring.scale.setScalar(0.1 + BLAST.RING_SIZE * Math.min(1, t * 2.6));
        this.ringMaterial.opacity = Math.max(0, 0.5 - t * 1.6);
        this.light.intensity = BLAST.LIGHT * Math.max(0, 1 - t * 2.2);

        this.updateEmbers(dt, t);
        if (this.t >= 1) this.dispose();
    }

    updateEmbers(dt, t) {
        const positions = this.embers.geometry.attributes.position.array;
        const v = this.emberVelocity;
        for (let i = 0; i < BLAST.EMBERS; i++) {
            const k = i * 3;
            v[k + 1] -= GRAVITY * dt;
            positions[k] += v[k] * dt;
            positions[k + 1] = Math.max(0.01, positions[k + 1] + v[k + 1] * dt);
            positions[k + 2] += v[k + 2] * dt;
        }
        this.embers.geometry.attributes.position.needsUpdate = true;
        this.emberMaterial.opacity = Math.max(0, 1 - t * 1.6);
    }

    dispose() {
        if (this.done) return;
        this.done = true;
        this.light.intensity = 0;
        this.root.removeFromParent();
        for (const item of this.disposables) item.dispose();
        this.disposables = [];
    }
}
