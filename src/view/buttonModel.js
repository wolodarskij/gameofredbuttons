// The 3D red button on the table. It shows its growth in stages:
// 0 Toy: a bare cap on a plinth. 1 Armed: a hazard collar. 2 Hot: amber warning lamps that blink.
// 3 Guarded: a steel guard. 4 Glowing: a red halo and a red light. 5 Much bigger: sparks and a brass plate.
// A malfunction shakes the button and gives a puff of smoke. A shot gives a white ring.
// The model is built at radius 1 and scaled to the size of the button.

import * as THREE from "three";
import { BUTTON, COLOR } from "./look.js";
import { hazardTexture, glowTexture, plateTexture } from "./textures.js";

const STAGE = { ARMED: 1, HOT: 2, GUARDED: 3, GLOWING: 4, BIGGER: 5 };

function easeOutBack(x) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

// Moves value toward target. rate is per second.
function approach(value, target, rate, dt) {
    return value + (target - value) * (1 - Math.exp(-rate * dt));
}

export class ButtonModel {
    // facing: the rotation around y that turns the front of the button to its owner.
    // plaqueLines: the text of the brass plate.
    constructor(position, facing, plaqueLines) {
        this.root = new THREE.Group();
        this.root.position.copy(position);
        this.root.rotation.y = facing;
        this.scaler = new THREE.Group();
        this.root.add(this.scaler);
        this.disposables = [];

        this.radius = BUTTON.START_RADIUS;
        this.targetRadius = BUTTON.START_RADIUS;
        this.part = 0;
        this.chance = 0;
        this.stage = 0;
        this.hover = false;
        this.dead = false;
        this.gone = 0;
        this.goneTarget = 0;
        this.pressT = 0;
        this.shakeT = 0;
        this.flashT = -1;
        this.puffT = -1;
        this.popT = 1;
        this.time = 0;
        this.size = this.scaleFor(this.radius);

        this.build(plaqueLines);
    }

    track(item) {
        this.disposables.push(item);
        return item;
    }

    build(plaqueLines) {
        const metal = this.track(new THREE.MeshStandardMaterial({ color: COLOR.GUNMETAL, metalness: 0.8, roughness: 0.4 }));
        const plinth = new THREE.Mesh(this.track(new THREE.CylinderGeometry(BUTTON.PLINTH_RADIUS, BUTTON.PLINTH_RADIUS * 1.06, BUTTON.PLINTH_HEIGHT, 48)), metal);
        plinth.position.y = BUTTON.PLINTH_HEIGHT / 2;
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        this.scaler.add(plinth);

        this.capMaterial = this.track(new THREE.MeshPhysicalMaterial({
            color: COLOR.RED, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15,
            emissive: COLOR.RED, emissiveIntensity: 0.1
        }));
        const capGeometry = this.track(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2));
        this.cap = new THREE.Mesh(capGeometry, this.capMaterial);
        this.cap.scale.y = BUTTON.CAP_HEIGHT;
        this.cap.position.y = BUTTON.PLINTH_HEIGHT;
        this.cap.castShadow = true;
        this.scaler.add(this.cap);

        // Stage 1: hazard collar.
        this.hazard = this.track(hazardTexture());
        const collarMaterial = this.track(new THREE.MeshStandardMaterial({ map: this.hazard, roughness: 0.6, metalness: 0.1 }));
        this.collar = new THREE.Mesh(this.track(new THREE.CylinderGeometry(1.3, 1.34, 0.2, 48, 1, true)), collarMaterial);
        this.collar.position.y = 0.12;
        this.scaler.add(this.collar);

        // Stage 2: warning lamps.
        this.lampMaterial = this.track(new THREE.MeshStandardMaterial({ color: COLOR.AMBER, emissive: COLOR.AMBER, emissiveIntensity: 0, roughness: 0.3 }));
        const lampGeometry = this.track(new THREE.SphereGeometry(BUTTON.LAMP_RADIUS, 16, 12));
        this.lamps = [];
        for (let i = 0; i < BUTTON.LAMPS; i++) {
            const angle = (i / BUTTON.LAMPS) * Math.PI * 2 + Math.PI / 4;
            const lamp = new THREE.Mesh(lampGeometry, this.lampMaterial);
            lamp.position.set(Math.cos(angle) * BUTTON.LAMP_RING, BUTTON.PLINTH_HEIGHT, Math.sin(angle) * BUTTON.LAMP_RING);
            this.scaler.add(lamp);
            this.lamps.push(lamp);
        }

        // Stage 3: steel guard of posts and a ring.
        const steel = this.track(new THREE.MeshStandardMaterial({ color: COLOR.STEEL, metalness: 1, roughness: 0.22 }));
        this.guard = new THREE.Group();
        const postGeometry = this.track(new THREE.CylinderGeometry(0.045, 0.045, BUTTON.GUARD_HEIGHT, 10));
        for (let i = 0; i < BUTTON.GUARD_POSTS; i++) {
            const angle = (i / BUTTON.GUARD_POSTS) * Math.PI * 2;
            const post = new THREE.Mesh(postGeometry, steel);
            post.position.set(Math.cos(angle) * BUTTON.GUARD_RING, BUTTON.GUARD_HEIGHT / 2, Math.sin(angle) * BUTTON.GUARD_RING);
            post.castShadow = true;
            this.guard.add(post);
        }
        const ring = new THREE.Mesh(this.track(new THREE.TorusGeometry(BUTTON.GUARD_RING, 0.045, 10, 64)), steel);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = BUTTON.GUARD_HEIGHT;
        this.guard.add(ring);
        this.scaler.add(this.guard);

        // Stage 4: red halo and red light.
        this.glow = this.track(glowTexture());
        this.haloMaterial = this.track(new THREE.SpriteMaterial({
            map: this.glow, color: COLOR.RED, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
        this.halo = new THREE.Sprite(this.haloMaterial);
        this.halo.position.y = 0.5;
        this.halo.scale.setScalar(BUTTON.HALO_SIZE);
        this.scaler.add(this.halo);
        this.light = new THREE.PointLight(COLOR.RED, 0, 3, 2);
        this.light.position.y = 1.2;
        this.root.add(this.light);

        // Stage 5: sparks and a brass plate.
        this.buildSparks();
        this.plaqueTexture = this.track(plateTexture(plaqueLines));
        const plaqueMaterial = this.track(new THREE.MeshStandardMaterial({ map: this.plaqueTexture, metalness: 0.6, roughness: 0.4 }));
        // The plate is a tent of two faces on the far side of the button. The owner reads one face,
        // the other side of the table reads the other face. The tent is low and hides nothing.
        this.plaque = new THREE.Group();
        const faceGeometry = this.track(new THREE.BoxGeometry(BUTTON.PLAQUE_WIDTH, BUTTON.PLAQUE_HEIGHT, 0.04));
        const rise = BUTTON.PLAQUE_HEIGHT * Math.cos(BUTTON.PLAQUE_LEAN) / 2;
        const spread = BUTTON.PLAQUE_HEIGHT * Math.sin(BUTTON.PLAQUE_LEAN) / 2;
        for (const end of [1, -1]) {
            const face = new THREE.Mesh(faceGeometry, end > 0
                ? [metal, metal, metal, metal, plaqueMaterial, metal]
                : [metal, metal, metal, metal, metal, plaqueMaterial]);
            face.position.set(0, rise, end * spread);
            face.rotation.x = -end * BUTTON.PLAQUE_LEAN;
            face.castShadow = true;
            this.plaque.add(face);
        }
        this.plaque.position.z = -BUTTON.PLAQUE_FAR;
        this.scaler.add(this.plaque);

        // The smoke of a malfunction.
        this.puffMaterial = this.track(new THREE.SpriteMaterial({ map: this.glow, color: COLOR.PUFF, transparent: true, opacity: 0, depthWrite: false }));
        this.puffs = [];
        for (let i = 0; i < BUTTON.PUFFS; i++) {
            const puff = new THREE.Sprite(this.puffMaterial);
            puff.visible = false;
            puff.userData.drift = (i - (BUTTON.PUFFS - 1) / 2) * 0.07;
            puff.userData.delay = i * 0.12;
            this.root.add(puff);
            this.puffs.push(puff);
        }

        // White ring of the shot.
        this.flashMaterial = this.track(new THREE.MeshBasicMaterial({ color: COLOR.FLASH, transparent: true, opacity: 0, depthWrite: false }));
        this.flashRing = new THREE.Mesh(this.track(new THREE.TorusGeometry(1, 0.08, 8, 64)), this.flashMaterial);
        this.flashRing.rotation.x = Math.PI / 2;
        this.flashRing.position.y = 0.4;
        this.flashRing.visible = false;
        this.root.add(this.flashRing);

        // Invisible click target. A fresh button is small, so the target stays at least HIT_MIN.
        this.hit = new THREE.Mesh(this.track(new THREE.CylinderGeometry(1, 1, 1, 16)), this.track(new THREE.MeshBasicMaterial()));
        this.hit.visible = false;
        this.root.add(this.hit);

        this.reveal = { collar: 0, lamps: 0, guard: 0, halo: 0, sparks: 0, plaque: 0 };
    }

    buildSparks() {
        const positions = new Float32Array(BUTTON.SPARKS * 3);
        this.sparkVelocity = new Float32Array(BUTTON.SPARKS * 3);
        this.sparkLife = new Float32Array(BUTTON.SPARKS);
        const geometry = this.track(new THREE.BufferGeometry());
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        this.sparkMaterial = this.track(new THREE.PointsMaterial({
            map: this.glow, color: COLOR.AMBER, size: 0.03, transparent: true, opacity: 0,
            blending: THREE.AdditiveBlending, depthWrite: false
        }));
        this.sparks = new THREE.Points(geometry, this.sparkMaterial);
        this.sparks.frustumCulled = false;
        this.scaler.add(this.sparks);
        for (let i = 0; i < BUTTON.SPARKS; i++) this.sparkLife[i] = -Math.random();
    }

    // Values from the match: radius, part of the way to full size, fire chance in percent, stage.
    setState(radius, part, chance, stage) {
        this.targetRadius = radius;
        this.part = part;
        this.chance = chance;
        if (stage > this.stage) this.popT = 0;
        this.stage = stage;
    }

    setHover(hover) {
        this.hover = hover;
    }

    press() {
        this.pressT = 1;
    }

    fired() {
        this.flashT = 0;
        this.flashRing.visible = true;
        this.goneTarget = 1;
    }

    malfunction() {
        this.shakeT = BUTTON.SHAKE_TIME;
        this.puffT = 0;
        this.dead = true;
    }

    restart() {
        this.dead = false;
        this.popT = 0;
    }

    // The side died: the button goes down into the table.
    remove() {
        this.goneTarget = 1;
    }

    scaleFor(radius) {
        return BUTTON.BASE + radius * BUTTON.PER_UNIT;
    }

    update(dt) {
        this.time += dt;
        this.radius = approach(this.radius, this.targetRadius, BUTTON.SMOOTH, dt);
        const size = this.scaleFor(this.radius);
        this.size = size;
        this.gone = approach(this.gone, this.goneTarget, 3, dt);
        const pop = this.popT < 1 ? 1 + 0.12 * Math.sin(this.popT * Math.PI) : 1;
        this.popT = Math.min(1, this.popT + dt / BUTTON.POP_TIME);
        this.scaler.scale.setScalar(Math.max(0.0001, size * pop * (1 - this.gone)));

        const hitRadius = Math.max(size * BUTTON.PLINTH_RADIUS, BUTTON.HIT_MIN);
        this.hit.scale.set(hitRadius, Math.max(size, BUTTON.HIT_MIN), hitRadius);
        this.hit.position.y = this.hit.scale.y / 2;

        // Press: the cap goes down and comes back.
        this.pressT = Math.max(0, this.pressT - dt / BUTTON.PRESS_TIME / 3);
        this.cap.position.y = BUTTON.PLINTH_HEIGHT - BUTTON.SINK * Math.sin(this.pressT * Math.PI / 2);

        // Shake after a malfunction.
        if (this.shakeT > 0) {
            this.shakeT = Math.max(0, this.shakeT - dt);
            const amount = BUTTON.SHAKE_AMOUNT * (this.shakeT / BUTTON.SHAKE_TIME);
            this.scaler.position.x = Math.sin(this.time * 70) * amount;
        } else {
            this.scaler.position.x = 0;
        }

        const heat = this.chance / 100;
        const pulse = 0.5 + 0.5 * Math.sin(this.time * (2 + 6 * this.part));
        this.capMaterial.color.setHex(this.dead ? COLOR.RED_DEAD : COLOR.RED);
        this.capMaterial.emissiveIntensity = this.dead ? 0 : 0.08 + heat * 1.1 + (this.hover ? 0.35 : 0) +
            (this.stage >= STAGE.GLOWING ? 0.25 * pulse : 0);

        this.updateStages(dt, pulse);
        this.updateFlash(dt);
        this.updatePuffs(dt);
    }

    updateStages(dt, pulse) {
        const on = (stage) => (!this.dead && this.stage >= stage ? 1 : 0);
        const r = this.reveal;
        r.collar = approach(r.collar, on(STAGE.ARMED), 8, dt);
        r.lamps = approach(r.lamps, on(STAGE.HOT), 8, dt);
        r.guard = approach(r.guard, on(STAGE.GUARDED), 8, dt);
        r.halo = approach(r.halo, on(STAGE.GLOWING), 4, dt);
        r.sparks = approach(r.sparks, on(STAGE.BIGGER), 4, dt);
        r.plaque = approach(r.plaque, on(STAGE.BIGGER), 8, dt);

        const grow = (value) => Math.max(0.0001, easeOutBack(Math.min(1, value)));
        this.collar.visible = r.collar > 0.01;
        this.collar.scale.set(grow(r.collar), 1, grow(r.collar));
        this.hazard.offset.x -= dt * 0.15 * this.part;

        const blink = Math.sin(this.time * (3 + 10 * this.part)) > 0 ? 1 : 0.15;
        this.lampMaterial.emissiveIntensity = r.lamps * 3 * blink;
        for (const lamp of this.lamps) lamp.visible = r.lamps > 0.01;

        this.guard.visible = r.guard > 0.01;
        this.guard.scale.set(1, grow(r.guard), 1);

        this.haloMaterial.opacity = r.halo * (0.35 + 0.35 * pulse);
        this.light.intensity = r.halo * (0.6 + 0.8 * pulse) * (1 - this.gone);

        this.plaque.visible = r.plaque > 0.01;
        this.plaque.scale.setScalar(grow(r.plaque));

        this.updateSparks(dt, r.sparks);
    }

    updateSparks(dt, amount) {
        this.sparks.visible = amount > 0.01;
        this.sparkMaterial.opacity = amount;
        if (!this.sparks.visible) return;
        const positions = this.sparks.geometry.attributes.position.array;
        const v = this.sparkVelocity;
        for (let i = 0; i < BUTTON.SPARKS; i++) {
            this.sparkLife[i] -= dt;
            const k = i * 3;
            if (this.sparkLife[i] <= 0) {
                const angle = Math.random() * Math.PI * 2;
                positions[k] = Math.cos(angle) * 0.6;
                positions[k + 1] = BUTTON.PLINTH_HEIGHT + 0.3;
                positions[k + 2] = Math.sin(angle) * 0.6;
                v[k] = Math.cos(angle) * BUTTON.SPARK_SPEED * Math.random();
                v[k + 1] = BUTTON.SPARK_SPEED * (0.8 + Math.random());
                v[k + 2] = Math.sin(angle) * BUTTON.SPARK_SPEED * Math.random();
                this.sparkLife[i] = 0.4 + Math.random() * 0.6;
            } else {
                v[k + 1] -= 6 * dt;
                positions[k] += v[k] * dt;
                positions[k + 1] = Math.max(0, positions[k + 1] + v[k + 1] * dt);
                positions[k + 2] += v[k + 2] * dt;
            }
        }
        this.sparks.geometry.attributes.position.needsUpdate = true;
    }

    updateFlash(dt) {
        if (this.flashT < 0) return;
        this.flashT += dt / BUTTON.FLASH_TIME;
        if (this.flashT >= 1) {
            this.flashT = -1;
            this.flashRing.visible = false;
            this.flashMaterial.opacity = 0;
            return;
        }
        this.flashRing.scale.setScalar(Math.max(this.size, BUTTON.HIT_MIN) * (1 + this.flashT * 3));
        this.flashMaterial.opacity = 1 - this.flashT;
    }

    // The smoke rises from the button, grows and goes away.
    updatePuffs(dt) {
        if (this.puffT < 0) return;
        this.puffT += dt / BUTTON.PUFF_TIME;
        if (this.puffT >= 1 + this.puffs[this.puffs.length - 1].userData.delay) {
            this.puffT = -1;
            for (const puff of this.puffs) puff.visible = false;
            return;
        }
        const base = Math.max(this.size, BUTTON.HIT_MIN);
        let opacity = 0;
        for (const puff of this.puffs) {
            const k = this.puffT - puff.userData.delay;
            puff.visible = k > 0 && k < 1;
            if (!puff.visible) continue;
            puff.position.set(puff.userData.drift * (1 + k * 2), base * 0.5 + BUTTON.PUFF_RISE * k, 0);
            puff.scale.setScalar(BUTTON.PUFF_SIZE * (0.6 + 1.8 * k) + base);
            opacity = Math.max(opacity, 0.75 * (1 - k));
        }
        this.puffMaterial.opacity = opacity;
    }

    dispose() {
        this.root.removeFromParent();
        for (const item of this.disposables) item.dispose();
        this.disposables = [];
    }
}
