// A leader at the table: a chair, a suit, the face picture and a name plate.

import * as THREE from "three";
import { COLOR, LEADER, ROOM } from "./look.js";
import { faceTexture, plateTexture } from "./textures.js";

export class LeaderModel {
    // z: the place at the table. facing: the rotation around y that turns the leader to the table.
    constructor(image, name, z, facing) {
        this.root = new THREE.Group();
        this.root.position.set(0, 0, z);
        this.root.rotation.y = facing;
        this.body = new THREE.Group();
        this.root.add(this.body);
        this.disposables = [];
        this.fallT = -1;
        this.time = Math.random() * 10;

        const track = (item) => {
            this.disposables.push(item);
            return item;
        };
        const top = ROOM.TABLE_TOP;

        const leather = track(new THREE.MeshStandardMaterial({ color: 0x2a1712, roughness: 0.55 }));
        const chair = new THREE.Mesh(track(new THREE.BoxGeometry(0.78, LEADER.CHAIR_HEIGHT, 0.12)), leather);
        chair.position.set(0, top - 0.25 + LEADER.CHAIR_HEIGHT / 2, 0.28);
        chair.castShadow = true;
        this.root.add(chair);

        const suit = track(new THREE.MeshStandardMaterial({ color: COLOR.SUIT, roughness: 0.8 }));
        const torso = new THREE.Mesh(track(new THREE.BoxGeometry(LEADER.TORSO_WIDTH, LEADER.TORSO_HEIGHT, LEADER.TORSO_DEPTH)), suit);
        torso.position.set(0, top + LEADER.TORSO_HEIGHT / 2 - 0.02, 0.08);
        torso.castShadow = true;
        this.body.add(torso);

        const shirt = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.36, 0.01)), track(new THREE.MeshStandardMaterial({ color: COLOR.SHIRT })));
        shirt.position.set(0, top + LEADER.TORSO_HEIGHT - 0.2, 0.08 - LEADER.TORSO_DEPTH / 2 - 0.006);
        this.body.add(shirt);
        const tie = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.3, 0.012)), track(new THREE.MeshStandardMaterial({ color: COLOR.RED })));
        tie.position.set(0, shirt.position.y - 0.02, shirt.position.z - 0.006);
        this.body.add(tie);

        const sleeveGeometry = track(new THREE.BoxGeometry(0.13, 0.11, 0.42));
        for (const side of [-1, 1]) {
            const sleeve = new THREE.Mesh(sleeveGeometry, suit);
            sleeve.position.set(side * 0.24, top + 0.06, -0.22);
            sleeve.castShadow = true;
            this.body.add(sleeve);
        }

        this.faceMaterial = track(new THREE.MeshBasicMaterial({
            map: faceTexture(image), transparent: true, alphaTest: 0.05, color: 0xf2efe6
        }));
        this.face = new THREE.Mesh(track(new THREE.PlaneGeometry(LEADER.FACE_SIZE, LEADER.FACE_SIZE)), this.faceMaterial);
        this.face.position.set(0, LEADER.FACE_Y, 0.06);
        // The plane faces -z of the leader, toward the table.
        this.face.rotation.y = Math.PI;
        this.body.add(this.face);

        // A folded paper name plate on the table, readable from the other side.
        const plateMaterial = track(new THREE.MeshStandardMaterial({ map: track(plateTexture([name], false)), roughness: 0.9 }));
        const paper = track(new THREE.MeshStandardMaterial({ color: COLOR.PAPER, roughness: 0.9 }));
        const plate = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.17, 0.004)), [paper, paper, paper, paper, paper, plateMaterial]);
        plate.position.set(0, top + 0.08, -LEADER.PLATE_Z);
        plate.rotation.x = 0.25;
        this.root.add(plate);
    }

    // Puts all parts of the leader on one render layer. The camera in the place of this leader
    // does not show that layer, so the camera does not look at the back of the own chair.
    setLayer(layer) {
        this.root.traverse((object) => object.layers.set(layer));
    }

    // The leader dies: the body falls back and the face goes dark.
    die() {
        if (this.fallT < 0) this.fallT = 0;
    }

    update(dt) {
        this.time += dt;
        if (this.fallT < 0) {
            // Breath: a small movement up and down.
            this.body.position.y = Math.sin(this.time * 1.6) * 0.006;
            return;
        }
        this.fallT = Math.min(1, this.fallT + dt / LEADER.FALL_TIME);
        const k = 1 - Math.pow(1 - this.fallT, 3);
        this.body.rotation.x = -1.0 * k;
        this.body.position.y = -0.35 * k;
        this.body.position.z = 0.25 * k;
        this.faceMaterial.color.setRGB(0.95 - 0.75 * k, 0.94 - 0.8 * k, 0.9 - 0.8 * k);
    }

    dispose() {
        this.root.removeFromParent();
        for (const item of this.disposables) item.dispose();
        this.disposables = [];
    }
}
