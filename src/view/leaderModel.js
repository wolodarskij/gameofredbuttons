// A leader at the table: a chair, a suit with two arms on the table, and a photo card with the
// picture and the name of the leader in the place of the head.

import * as THREE from "three";
import { COLOR, LEADER, ROOM } from "./look.js";
import { faceTexture } from "./textures.js";

const FACE = new THREE.Color(COLOR.FACE);
const BURNT = new THREE.Color(COLOR.FACE_BURNT);

export class LeaderModel {
    // costume: { style, suit, shirt, tie } or { style, suit, button, badge } of data/players.json.
    // z: the place at the table. facing: the rotation around y that turns the leader to the table.
    constructor(image, name, costume, z, facing) {
        this.root = new THREE.Group();
        this.root.position.set(0, 0, z);
        this.root.rotation.y = facing;
        this.body = new THREE.Group();
        this.root.add(this.body);
        this.disposables = [];
        this.fallT = -1;
        this.leanT = 0;
        this.shakeT = 0;
        this.time = Math.random() * 10;

        const track = (item) => {
            this.disposables.push(item);
            return item;
        };
        const top = ROOM.TABLE_TOP;

        const leather = track(new THREE.MeshStandardMaterial({ color: COLOR.LEATHER, roughness: 0.55 }));
        const chair = new THREE.Mesh(track(new THREE.BoxGeometry(LEADER.CHAIR_WIDTH, LEADER.CHAIR_HEIGHT, LEADER.CHAIR_DEPTH)), leather);
        chair.position.set(0, top - 0.25 + LEADER.CHAIR_HEIGHT / 2, LEADER.CHAIR_Z);
        chair.castShadow = true;
        this.root.add(chair);

        // The suit: a body that is wide at the shoulders, with a round top.
        const suit = track(new THREE.MeshStandardMaterial({ color: costume.suit, roughness: 0.8 }));
        const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(LEADER.SHOULDER_RADIUS, LEADER.WAIST_RADIUS, LEADER.TORSO_HEIGHT, 24)), suit);
        torso.position.set(0, top + LEADER.TORSO_HEIGHT / 2 - 0.02, LEADER.TORSO_Z);
        torso.scale.z = LEADER.TORSO_FLAT;
        torso.castShadow = true;
        this.body.add(torso);
        const shoulders = new THREE.Mesh(track(new THREE.SphereGeometry(LEADER.SHOULDER_RADIUS, 24, 12)), suit);
        shoulders.position.set(0, top + LEADER.TORSO_HEIGHT - 0.02, LEADER.TORSO_Z);
        shoulders.scale.set(1, 0.3, LEADER.TORSO_FLAT);
        this.body.add(shoulders);

        const front = LEADER.TORSO_Z - LEADER.SHOULDER_RADIUS * LEADER.TORSO_FLAT;
        const neck = top + LEADER.TORSO_HEIGHT;
        if (costume.style === LEADER.TUNIC_STYLE) this.addTunic(costume, neck, track);
        else this.addShirtAndTie(costume, neck, front, track);

        // The arms lie on the table and point to the button. They cast no shadow: the camera in the place
        // of this leader does not show the leader, and the shadow of arms that are not there looks wrong.
        const armGeometry = track(new THREE.CapsuleGeometry(LEADER.ARM_RADIUS, LEADER.ARM_LENGTH, 6, 12));
        const handGeometry = track(new THREE.SphereGeometry(LEADER.HAND_RADIUS, 16, 12));
        const skin = track(new THREE.MeshStandardMaterial({ color: COLOR.SHIRT, roughness: 0.8 }));
        for (const side of [-1, 1]) {
            const arm = new THREE.Group();
            arm.position.set(side * LEADER.ARM_X, top + LEADER.ARM_RADIUS, LEADER.ARM_Z);
            arm.rotation.y = side * LEADER.ARM_TURN;
            const sleeve = new THREE.Mesh(armGeometry, suit);
            sleeve.rotation.x = Math.PI / 2;
            arm.add(sleeve);
            const hand = new THREE.Mesh(handGeometry, skin);
            hand.position.z = -(LEADER.ARM_LENGTH / 2 + LEADER.ARM_RADIUS);
            arm.add(hand);
            this.body.add(arm);
        }

        // The card does not take light from the room, so that the other side always reads it.
        this.cardMaterial = track(new THREE.MeshBasicMaterial({ map: faceTexture(image, name), color: COLOR.FACE }));
        const card = new THREE.Mesh(track(new THREE.PlaneGeometry(LEADER.CARD_WIDTH, LEADER.CARD_HEIGHT)), this.cardMaterial);
        card.position.set(0, LEADER.CARD_Y, LEADER.CARD_Z);
        // The plane faces -z of the leader, toward the table.
        card.rotation.y = Math.PI;
        this.body.add(card);
    }

    // neck: the height of the top of the body. front: the z of the chest at the shoulders.
    addShirtAndTie(costume, neck, front, track) {
        const shirt = new THREE.Mesh(track(new THREE.BoxGeometry(LEADER.SHIRT_WIDTH, LEADER.SHIRT_HEIGHT, 0.02)),
            track(new THREE.MeshStandardMaterial({ color: costume.shirt, roughness: 0.9 })));
        shirt.position.set(0, neck - LEADER.SHIRT_DROP - LEADER.SHIRT_HEIGHT / 2, front + 0.012);
        this.body.add(shirt);
        const [width, length] = LEADER.TIE[costume.style];
        const tie = new THREE.Mesh(track(new THREE.BoxGeometry(width, length, 0.02)),
            track(new THREE.MeshStandardMaterial({ color: costume.tie, roughness: 0.6 })));
        tie.position.set(0, neck - LEADER.TIE_DROP - length / 2, shirt.position.z - 0.008);
        this.body.add(tie);
    }

    // A closed jacket: a row of buttons, and a badge on the left side of the chest.
    addTunic(costume, neck, track) {
        const disc = (radius, color, x, drop) => {
            const mesh = new THREE.Mesh(track(new THREE.SphereGeometry(radius, 12, 8)),
                track(new THREE.MeshStandardMaterial({ color: color, roughness: 0.5 })));
            mesh.position.set(x, neck - drop, this.chestZ(x, drop));
            mesh.scale.z = 0.5;
            this.body.add(mesh);
        };
        for (let i = 0; i < LEADER.TUNIC_BUTTONS; i++) {
            disc(LEADER.TUNIC_BUTTON_RADIUS, costume.button, 0, LEADER.TUNIC_BUTTON_DROP + i * LEADER.TUNIC_BUTTON_STEP);
        }
        disc(LEADER.BADGE_RADIUS, costume.badge, -LEADER.BADGE_X, LEADER.BADGE_DROP);
    }

    // The z of the surface of the body at x, below the neck by drop.
    chestZ(x, drop) {
        const radius = THREE.MathUtils.lerp(LEADER.SHOULDER_RADIUS, LEADER.WAIST_RADIUS, drop / LEADER.TORSO_HEIGHT);
        return LEADER.TORSO_Z - Math.sqrt(radius * radius - x * x) * LEADER.TORSO_FLAT;
    }

    // Puts all parts of the leader on one render layer. The camera in the place of this leader
    // does not show that layer, so the camera does not look at the back of the own chair.
    setLayer(layer) {
        this.root.traverse((object) => object.layers.set(layer));
    }

    // The leader pressed the button: the body leans to the table for a moment.
    press() {
        this.leanT = 1;
    }

    // The button malfunctioned: the body shakes.
    flinch() {
        this.shakeT = LEADER.SHAKE_TIME;
    }

    // The leader dies: the body falls on the table and the card goes dark.
    die() {
        if (this.fallT < 0) this.fallT = 0;
    }

    update(dt) {
        this.time += dt;
        if (this.fallT < 0) {
            this.leanT = Math.max(0, this.leanT - dt / LEADER.LEAN_TIME);
            this.shakeT = Math.max(0, this.shakeT - dt);
            // Breath: a small movement up and down.
            this.body.position.y = Math.sin(this.time * 1.6) * 0.006;
            this.body.rotation.x = -LEADER.LEAN_ANGLE * Math.sin(this.leanT * Math.PI);
            this.body.position.x = Math.sin(this.time * 60) * LEADER.SHAKE_AMOUNT * (this.shakeT / LEADER.SHAKE_TIME);
            return;
        }
        this.fallT = Math.min(1, this.fallT + dt / LEADER.FALL_TIME);
        const k = 1 - Math.pow(1 - this.fallT, 3);
        this.body.rotation.x = -1.0 * k;
        this.body.position.set(0, -0.35 * k, 0.25 * k);
        this.cardMaterial.color.copy(FACE).lerp(BURNT, k);
    }

    dispose() {
        this.root.removeFromParent();
        for (const item of this.disposables) item.dispose();
        this.disposables = [];
    }
}
