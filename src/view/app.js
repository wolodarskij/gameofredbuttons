// The application: one renderer, one render loop, the war room, the cameras, the input and the flow
// between the screens: main menu, The Challenger, Two Players, AI Match and How to play.

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RandomStreams } from "../core/rng.js";
import { makeStats, sizePart, stageIndex, fireChance } from "../core/rules.js";
import { ChallengerRun } from "../core/campaign.js";
import { WarRoom } from "./warRoom.js";
import { ButtonModel } from "./buttonModel.js";
import { MatchView, LEADER_LAYER } from "./matchView.js";
import { Screens } from "./screens.js";
import { glowTexture } from "./textures.js";
import { t } from "./strings.js";
import { CAMERA, ROOM, TIMING } from "./look.js";

export const MODE = { CHALLENGER: "challenger", TWO_PLAYERS: "twoPlayers", AI_MATCH: "aiMatch" };

// Values of KeyboardEvent.key.
const KEY = { ENTER: "Enter", SPACE: " " };

export class App {
    // data: { rules, players, challenger, seed }. players: joined with their names.
    constructor(data) {
        this.rules = data.rules;
        this.players = data.players;
        this.challengerConfig = data.challenger;
        this.streams = new RandomStreams(data.seed);
        this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, CAMERA.MAX_PIXEL_RATIO));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.shadowMap.enabled = true;
        document.body.prepend(this.renderer.domElement);

        this.scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
        this.scene.environment = this.environment;
        this.scene.environmentIntensity = 0.35;

        this.warRoom = new WarRoom(this.scene);
        this.glow = glowTexture();

        this.cameras = [0, 1].map(() => new THREE.PerspectiveCamera(CAMERA.FOV, 1, CAMERA.NEAR, CAMERA.FAR));
        this.orbitCamera = new THREE.PerspectiveCamera(CAMERA.FOV, 1, CAMERA.NEAR, CAMERA.FAR);
        this.placeSeatCameras();

        this.hudRoot = document.getElementById("hud");
        this.flashRoot = document.getElementById("flash");
        this.screens = new Screens(document.getElementById("screen"), this.rules);

        this.timer = new THREE.Timer();
        this.timer.connect(document);
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        this.shakeT = 0;
        this.matchView = null;
        this.split = false;
        this.demo = null;

        window.addEventListener("resize", () => this.renderer.setSize(window.innerWidth, window.innerHeight));
        this.renderer.domElement.addEventListener("pointerdown", (event) => this.onPointerDown(event));
        this.renderer.domElement.addEventListener("pointermove", (event) => this.onPointerMove(event));
        document.addEventListener("keydown", (event) => this.onKeyDown(event));

        this.renderer.setAnimationLoop(() => this.frame());
        this.showMenu();
    }

    // The two first-person cameras: behind each button, looking down the table.
    placeSeatCameras() {
        [1, -1].forEach((sign, index) => {
            const camera = this.cameras[index];
            camera.position.set(0, CAMERA.EYE_Y, sign * CAMERA.EYE_Z);
            camera.lookAt(0, CAMERA.TARGET_Y, sign * CAMERA.TARGET_Z);
            camera.userData.base = camera.position.clone();
            camera.layers.enable(LEADER_LAYER[1 - index]);
        });
        this.orbitCamera.layers.enableAll();
    }

    // ---- The render loop ----

    frame() {
        this.timer.update();
        const dt = Math.min(this.timer.getDelta(), 0.1);
        const now = performance.now();
        this.warRoom.update(dt);
        if (this.matchView) this.matchView.update(dt, now);
        if (this.demo) this.updateDemo(dt);
        this.updateShake(dt);
        this.render();
    }

    render() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const renderer = this.renderer;
        if (this.matchView && this.split) {
            renderer.setScissorTest(true);
            const half = Math.floor(width / 2);
            [[0, half], [half, width - half]].forEach(([x, w], index) => {
                const camera = this.cameras[index];
                camera.aspect = w / height;
                camera.updateProjectionMatrix();
                renderer.setViewport(x, 0, w, height);
                renderer.setScissor(x, 0, w, height);
                renderer.render(this.scene, camera);
            });
            renderer.setScissorTest(false);
            return;
        }
        const camera = this.matchView ? this.cameras[0] : this.orbitCamera;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setViewport(0, 0, width, height);
        renderer.render(this.scene, camera);
    }

    shake() {
        if (!this.reducedMotion) this.shakeT = 0.8;
    }

    updateShake(dt) {
        this.shakeT = Math.max(0, this.shakeT - dt);
        for (const camera of this.cameras) {
            camera.position.copy(camera.userData.base);
            if (this.shakeT > 0) {
                const amount = CAMERA.SHAKE * this.shakeT;
                camera.position.x += (Math.random() - 0.5) * amount;
                camera.position.y += (Math.random() - 0.5) * amount;
            }
        }
    }

    flashScreen() {
        if (this.reducedMotion) return;
        this.flashRoot.classList.remove("on");
        void this.flashRoot.offsetWidth;
        this.flashRoot.classList.add("on");
    }

    // ---- The button of the main menu: it grows through all stages, again and again ----

    startDemo() {
        if (this.demo) return;
        const model = new ButtonModel(new THREE.Vector3(0, ROOM.TABLE_TOP, 0), 0, t("ui.plaque").split("\n"));
        this.scene.add(model.root);
        this.demo = { model, time: 0, angle: 0 };
    }

    stopDemo() {
        if (!this.demo) return;
        this.demo.model.dispose();
        this.demo = null;
    }

    updateDemo(dt) {
        const demo = this.demo;
        demo.time = (demo.time + dt) % TIMING.MENU_DEMO_SECONDS;
        demo.angle += dt * CAMERA.ORBIT_SPEED;
        const stats = { maxRadius: 200, reliability: 1 };
        const radius = this.rules.minRadius + (stats.maxRadius - this.rules.minRadius) * Math.min(1, demo.time / (TIMING.MENU_DEMO_SECONDS * 0.8));
        const part = sizePart(this.rules, stats, radius);
        demo.model.setState(radius, part, fireChance(this.rules, stats, radius), stageIndex(this.rules, part));
        demo.model.update(dt);

        const camera = this.orbitCamera;
        camera.position.set(Math.sin(demo.angle) * CAMERA.ORBIT_RADIUS, CAMERA.ORBIT_Y, Math.cos(demo.angle) * CAMERA.ORBIT_RADIUS);
        camera.lookAt(0, CAMERA.ORBIT_TARGET_Y, 0);
    }

    // ---- Input ----

    // Returns the camera and the pointer position in its viewport for a pointer event.
    pick(event) {
        const width = window.innerWidth;
        let camera = this.cameras[0];
        let left = 0;
        let viewWidth = width;
        if (this.split) {
            const half = Math.floor(width / 2);
            if (event.clientX >= half) {
                camera = this.cameras[1];
                left = half;
                viewWidth = width - half;
            } else {
                viewWidth = half;
            }
        }
        this.pointer.set(((event.clientX - left) / viewWidth) * 2 - 1, -(event.clientY / window.innerHeight) * 2 + 1);
        this.raycaster.setFromCamera(this.pointer, camera);
        const hits = this.raycaster.intersectObjects(this.matchView.hitTargets, false);
        return hits.length > 0 ? hits[0].object.userData.side : null;
    }

    onPointerDown(event) {
        if (!this.matchView) return;
        const side = this.pick(event);
        if (side !== null) this.matchView.press(side);
    }

    onPointerMove(event) {
        if (!this.matchView) return;
        const side = this.pick(event);
        this.matchView.buttons.forEach((button, index) => button.setHover(index === side && this.matchView.canPress(index)));
        this.renderer.domElement.style.cursor = side !== null && this.matchView.canPress(side) ? "pointer" : "default";
    }

    onKeyDown(event) {
        if (!this.matchView || this.matchView.ended || event.repeat) return;
        if (event.key === KEY.SPACE) {
            this.matchView.press(0);
            event.preventDefault();
        } else if (event.key === KEY.ENTER && this.mode === MODE.TWO_PLAYERS) {
            this.matchView.press(1);
            event.preventDefault();
        }
    }

    // ---- The flow between the screens ----

    endMatch() {
        if (this.matchView) {
            this.matchView.dispose();
            this.matchView = null;
        }
        this.renderer.domElement.style.cursor = "default";
    }

    startMatch(mode, setup, onEnd) {
        this.endMatch();
        this.stopDemo();
        this.screens.clear();
        this.mode = mode;
        this.split = mode !== MODE.CHALLENGER;
        this.matchView = new MatchView(this, setup, onEnd);
    }

    showMenu() {
        this.endMatch();
        this.startDemo();
        this.screens.mainMenu({
            challenger: () => this.startChallenger(),
            twoPlayers: () => this.chooseTwoPlayers(),
            aiMatch: () => this.startAiMatch(),
            howToPlay: () => this.screens.help(() => this.showMenu())
        });
    }

    player(id) {
        return this.players.find((player) => player.id === id);
    }

    // ---- The Challenger ----

    startChallenger() {
        this.run = new ChallengerRun(this.challengerConfig);
        this.showRequisition(t("ui.challenger.intro"));
    }

    showRequisition(message) {
        this.endMatch();
        this.startDemo();
        const tyrants = this.challengerConfig.order.map((id) => this.player(id));
        this.screens.requisition(this.run, tyrants, message, () => this.fightChallenger(), () => this.showMenu());
    }

    fightChallenger() {
        const run = this.run;
        const tyrant = this.player(run.opponentId);
        const challenger = {
            id: this.challengerConfig.id,
            name: t("players." + this.challengerConfig.id + ".name"),
            image: null,
            stats: makeStats(this.rules, run.stats()),
            ai: false,
            human: true,
            eyebrow: t("ui.game.you")
        };
        const enemy = {
            id: tyrant.id,
            name: tyrant.name,
            image: tyrant.image,
            stats: tyrant.stats,
            ai: true,
            human: false,
            eyebrow: t("ui.challenger.tyrantOf", { n: run.index + 1, total: run.total })
        };
        this.startMatch(MODE.CHALLENGER, {
            layout: "solo",
            hint: t("ui.game.hint.challenger"),
            sides: [challenger, enemy]
        }, (result) => this.challengerEnd(result, tyrant));
    }

    challengerEnd(result, tyrant) {
        const run = this.run;
        if (result.winner === 0) {
            run.recordWin();
            if (run.finished) {
                this.screens.endScreen(t("ui.challenger.victoryTitle"), t("ui.challenger.victoryText"), result.story, [
                    { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu(), primary: true }
                ]);
                return;
            }
            const message = t("ui.challenger.afterWin", { name: tyrant.name, points: this.challengerConfig.pointsPerWin });
            this.screens.endScreen(t("ui.challenger.won", { name: tyrant.name }), null, result.story, [
                { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu() },
                { label: t("ui.challenger.continue"), onClick: () => this.showRequisition(message), primary: true }
            ]);
            return;
        }
        const title = result.winner === null ? t("ui.challenger.draw") : t("ui.challenger.lost", { name: tyrant.name });
        this.screens.endScreen(title, t("ui.challenger.lostNote", { name: tyrant.name }), result.story, [
            { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu() },
            { label: t("ui.menu.retry"), onClick: () => this.fightChallenger(), primary: true }
        ]);
    }

    // ---- Two Players and AI Match ----

    chooseTwoPlayers() {
        const roster = this.players;
        this.screens.chooseLeader(t("ui.menu.choosePlayer1"), roster, 0, t("ui.menu.next"), (first) => {
            const second = first === 0 ? 1 : 0;
            this.screens.chooseLeader(t("ui.menu.choosePlayer2"), roster, second, t("ui.menu.startGame"),
                (other) => this.startVersus(MODE.TWO_PLAYERS, first, other),
                () => this.chooseTwoPlayers());
        }, () => this.showMenu());
    }

    startAiMatch() {
        const count = this.players.length;
        const first = Math.floor(this.streams.next("draw") * count);
        const other = (first + 1 + Math.floor(this.streams.next("draw") * (count - 1))) % count;
        this.startVersus(MODE.AI_MATCH, first, other);
    }

    // Replay repeats the request, not the result. A replay of an AI Match draws the leaders again.
    startVersus(mode, first, other) {
        const human = mode === MODE.TWO_PLAYERS;
        const sides = [first, other].map((index, side) => {
            const player = this.players[index];
            return {
                id: player.id,
                name: player.name,
                image: player.image,
                stats: player.stats,
                ai: !human,
                human: human,
                eyebrow: human ? t("ui.game.player", { n: side + 1 }) : null
            };
        });
        this.startMatch(mode, {
            layout: "split",
            hint: t("ui.game.hint." + mode),
            sides: sides
        }, (result) => {
            const title = result.winner === null ? t("ui.game.draw") : t("ui.game.wins", { name: sides[result.winner].name });
            const replay = mode === MODE.AI_MATCH ? () => this.startAiMatch() : () => this.startVersus(mode, first, other);
            this.screens.endScreen(title, null, result.story, [
                { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu() },
                { label: t("ui.menu.replay"), onClick: replay, primary: true }
            ]);
        });
    }
}
