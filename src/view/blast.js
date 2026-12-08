// A nuclear blast at the place of a leader: a flash, a mushroom cloud and a shock ring on the table.
// The blast removes itself and disposes of its GPU resources when it ends.
// The light is a light of the war room. A new light in the scene would compile the shaders again.

import * as THREE from "three";
import { BLAST, COLOR, ROOM } from "./look.js";

const FIRE = new THREE.Color(COLOR.FIRE);
const SMOKE = new THREE.Color(COLOR.SMOKE);

export class Blast {
    constructor(scene, z, glow, light) {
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

        this.fireMaterial = track(new THREE.MeshBasicMaterial({ color: COLOR.FIRE, transparent: true, depthWrite: false }));
        this.flashMaterial = track(new THREE.SpriteMaterial({
            map: glow, color: COLOR.FLASH, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        this.flash = new THREE.Sprite(this.flashMaterial);
        this.flash.position.y = 0.6;
        this.root.add(this.flash);

        this.stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.32, 1, 20, 1, true)), this.fireMaterial);
        this.root.add(this.stem);

        this.capGroup = new THREE.Group();
        const capGeometry = track(new THREE.SphereGeometry(1, 28, 16));
        this.cap = new THREE.Mesh(capGeometry, this.fireMaterial);
        this.cap.scale.set(1, 0.55, 1);
        this.capGroup.add(this.cap);
        const skirt = new THREE.Mesh(track(new THREE.TorusGeometry(0.85, 0.28, 12, 36)), this.fireMaterial);
        skirt.rotation.x = Math.PI / 2;
        skirt.position.y = -0.2;
        this.capGroup.add(skirt);
        this.root.add(this.capGroup);

        this.ringMaterial = track(new THREE.MeshBasicMaterial({ color: COLOR.LAMP, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
        this.ring = new THREE.Mesh(track(new THREE.RingGeometry(0.9, 1, 64)), this.ringMaterial);
        this.ring.rotation.x = -Math.PI / 2;
        this.ring.position.y = 0.01;
        this.root.add(this.ring);

        this.light = light;
        this.light.position.set(0, ROOM.TABLE_TOP + 1, z);
    }

    update(dt) {
        if (this.done) return;
        this.t += dt / BLAST.TIME;
        const t = Math.min(1, this.t);

        const flash = Math.max(0, 1 - t * 6);
        this.flash.scale.setScalar(BLAST.FLASH_SIZE * (0.5 + t * 8));
        this.flashMaterial.opacity = flash;

        const rise = 1 - Math.pow(1 - Math.min(1, t * 1.6), 3);
        const height = 0.1 + BLAST.STEM_HEIGHT * rise;
        this.stem.scale.set(0.6 + rise, height, 0.6 + rise);
        this.stem.position.y = height / 2;
        this.capGroup.position.y = height;
        this.capGroup.scale.setScalar(BLAST.CAP_SIZE * (0.2 + rise));
        this.capGroup.rotation.y += dt * 0.4;

        // Fire turns to smoke, then fades.
        const cool = Math.min(1, t * 2.2);
        this.fireMaterial.color.copy(FIRE).lerp(SMOKE, cool);
        this.fireMaterial.opacity = t < 0.7 ? 0.95 : 0.95 * (1 - (t - 0.7) / 0.3);

        this.ring.scale.setScalar(0.1 + BLAST.RING_SIZE * Math.min(1, t * 3));
        this.ringMaterial.opacity = Math.max(0, 0.8 - t * 3);
        this.light.intensity = 30 * Math.max(0, 1 - t * 2.5);

        if (this.t >= 1) this.dispose();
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
