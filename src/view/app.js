// The application: one renderer, one render loop, the war room, the cameras, the input, the sound and
// the flow between the screens: main menu, Campaign, Two Players, AI Match and How to play.

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RandomStreams, mulberry32 } from "../core/rng.js";
import { makeStats, sizePart, stageIndex, fireChance } from "../core/rules.js";
import { ChallengerRun } from "../core/campaign.js";
import { WarRoom } from "./warRoom.js";
import { ButtonModel } from "./buttonModel.js";
import { MatchView, LEADER_LAYER } from "./matchView.js";
import { Screens } from "./screens.js";
import { Controls } from "./controls.js";
import { Sound } from "./sound.js";
import { glowTexture, cloudTexture } from "./textures.js";
import { t } from "./strings.js";
import { playerName } from "./playerName.js";
import { CAMERA, DEMO, LEADER_MAP, ROOM } from "./look.js";

export const MODE = { CHALLENGER: "challenger", TWO_PLAYERS: "twoPlayers", AI_MATCH: "aiMatch" };

// Values of KeyboardEvent.key.
const KEY = { ENTER: "Enter", SPACE: " ", ESCAPE: "Escape", MUTE: "m" };

// A fixed seed: the cloud of a blast looks the same in each session.
const CLOUD_SEED = 1945;

export class App {
    // data: { rules, players, challenger, maps, seed }. players: joined with their names.
    constructor(data) {
        this.rules = data.rules;
        this.players = data.players;
        this.challengerConfig = data.challenger;
        this.streams = new RandomStreams(data.seed);
        // Player id -> the malfunction reasons that no fight has shown yet.
        this.unusedReasons = new Map();
        this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, CAMERA.MAX_PIXEL_RATIO));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.shadowMap.enabled = true;
        document.body.prepend(this.renderer.domElement);

        this.scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(this.renderer);
        const room = new RoomEnvironment();
        this.environment = pmrem.fromScene(room, 0.04).texture;
        room.dispose();
        pmrem.dispose();
        this.scene.environment = this.environment;
        this.scene.environmentIntensity = 0.35;

        this.warRoom = new WarRoom(this.scene, data.maps);
        this.glow = glowTexture();
        this.cloud = cloudTexture(mulberry32(CLOUD_SEED));

        this.lookTarget = new THREE.Vector3();
        this.shakeT = 0;
        this.cameras = [0, 1].map(() => new THREE.PerspectiveCamera(CAMERA.FOV, 1, CAMERA.NEAR, CAMERA.FAR));
        this.orbitCamera = new THREE.PerspectiveCamera(CAMERA.FOV, 1, CAMERA.NEAR, CAMERA.FAR);
        this.orbitCamera.layers.enableAll();
        this.placeSeatCameras();

        this.hudRoot = document.getElementById("hud");
        this.flashRoot = document.getElementById("flash");
        this.screens = new Screens(document.getElementById("screen"), this.rules);
        this.sound = new Sound();
        this.controls = new Controls(document.getElementById("controls"), () => this.pause(), () => this.toggleSound());

        this.timer = new THREE.Timer();
        this.timer.connect(document);
        this.raycaster = new THREE.Raycaster();
        this.pointer = new THREE.Vector2();
        this.matchView = null;
        this.split = false;
        this.paused = false;
        this.demo = null;

        window.addEventListener("resize", () => {
            this.renderer.setSize(window.innerWidth, window.innerHeight);
            this.placeMaps();
        });
        this.renderer.domElement.addEventListener("pointerdown", (event) => this.onPointerDown(event));
        this.renderer.domElement.addEventListener("pointermove", (event) => this.onPointerMove(event));
        document.addEventListener("keydown", (event) => this.onKeyDown(event));
        // The browser permits sound only after an action of the user.
        document.addEventListener("pointerdown", () => this.sound.unlock(), true);
        document.addEventListener("keydown", () => this.sound.unlock(), true);

        this.renderer.setAnimationLoop(() => this.frame());
        this.showMenu();
    }

    // ---- The cameras ----

    // The two first-person cameras: behind each button, looking down the table.
    // Each camera has a second place for the time after the death of its side.
    placeSeatCameras() {
        [1, -1].forEach((sign, index) => {
            const camera = this.cameras[index];
            camera.layers.set(0);
            camera.layers.enable(LEADER_LAYER[1 - index]);
            camera.userData = {
                seat: new THREE.Vector3(0, CAMERA.EYE_Y, sign * CAMERA.EYE_Z),
                seatTarget: new THREE.Vector3(0, CAMERA.TARGET_Y, sign * CAMERA.TARGET_Z),
                away: new THREE.Vector3(0, CAMERA.AWAY_Y, sign * CAMERA.AWAY_Z),
                awayTarget: new THREE.Vector3(0, CAMERA.AWAY_TARGET_Y, sign * CAMERA.AWAY_TARGET_Z),
                blown: 0,
                blownTarget: 0
            };
        });
        this.updateCameras(0);
    }

    // The side died. Its camera goes back and up, so that the view shows the blast and not only its fire.
    blowBack(index) {
        const camera = this.cameras[index];
        camera.userData.blownTarget = 1;
        if (this.reducedMotion) camera.userData.blown = 1;
    }

    shake() {
        if (!this.reducedMotion) this.shakeT = CAMERA.SHAKE_SECONDS;
    }

    updateCameras(dt) {
        this.shakeT = Math.max(0, this.shakeT - dt);
        for (const camera of this.cameras) {
            const data = camera.userData;
            if (data.blown < data.blownTarget) data.blown = Math.min(data.blownTarget, data.blown + dt / CAMERA.AWAY_SECONDS);
            const k = THREE.MathUtils.smoothstep(data.blown, 0, 1);
            camera.position.lerpVectors(data.seat, data.away, k);
            this.lookTarget.lerpVectors(data.seatTarget, data.awayTarget, k);
            camera.lookAt(this.lookTarget);
            if (this.shakeT > 0) {
                const amount = CAMERA.SHAKE * this.shakeT;
                camera.position.x += (Math.random() - 0.5) * amount;
                camera.position.y += (Math.random() - 0.5) * amount;
            }
        }
    }

    // The parts of the window that show a camera, in CSS pixels from the top left corner.
    // One view, or two views for the split screen: side by side in a wide window, one above the other in a tall window.
    views() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        if (!this.matchView) return [{ camera: this.orbitCamera, side: null, x: 0, y: 0, w: width, h: height }];
        if (!this.split) return [{ camera: this.cameras[0], side: 0, x: 0, y: 0, w: width, h: height }];
        if (height >= width) {
            const half = Math.floor(height / 2);
            return [
                { camera: this.cameras[1], side: 1, x: 0, y: 0, w: width, h: half },
                { camera: this.cameras[0], side: 0, x: 0, y: half, w: width, h: height - half }
            ];
        }
        const half = Math.floor(width / 2);
        return [
            { camera: this.cameras[0], side: 0, x: 0, y: 0, w: half, h: height },
            { camera: this.cameras[1], side: 1, x: half, y: 0, w: width - half, h: height }
        ];
    }

    // Puts the map of each leader on the wall behind it. The region is on the side of the view that the plate
    // of the display does not cover. The plate is on the right only in the right half of a wide split screen.
    placeMaps() {
        const ids = this.matchView ? this.matchView.setup.sides.map((side) => side.id) : [];
        const sideBySide = this.split && window.innerHeight < window.innerWidth;
        this.warRoom.setMaps(ids, [sideBySide ? LEADER_MAP.LEFT : LEADER_MAP.RIGHT, LEADER_MAP.RIGHT]);
    }

    // ---- The render loop ----

    frame() {
        this.timer.update();
        const dt = Math.min(this.timer.getDelta(), 0.1);
        this.warRoom.update(dt);
        if (this.matchView && !this.paused) {
            this.matchView.update(dt);
            this.updateCameras(dt);
        }
        if (this.demo) this.updateDemo(dt);
        this.render();
    }

    render() {
        const renderer = this.renderer;
        const views = this.views();
        const height = window.innerHeight;
        renderer.setScissorTest(views.length > 1);
        for (const view of views) {
            view.camera.aspect = view.w / view.h;
            view.camera.updateProjectionMatrix();
            // The renderer counts y from the bottom of the window.
            const bottom = height - view.y - view.h;
            renderer.setViewport(view.x, bottom, view.w, view.h);
            renderer.setScissor(view.x, bottom, view.w, view.h);
            renderer.render(this.scene, view.camera);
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
        demo.time = (demo.time + dt) % DEMO.SECONDS;
        demo.angle += dt * CAMERA.ORBIT_SPEED;
        const stats = { maxRadius: DEMO.MAX_RADIUS, reliability: DEMO.RELIABILITY };
        const grown = Math.min(1, demo.time / (DEMO.SECONDS * DEMO.GROW_PART));
        const radius = this.rules.minRadius + (stats.maxRadius - this.rules.minRadius) * grown;
        const part = sizePart(this.rules, stats, radius);
        demo.model.setState(radius, part, fireChance(this.rules, stats, radius), stageIndex(this.rules, part));
        demo.model.update(dt);

        const camera = this.orbitCamera;
        camera.position.set(Math.sin(demo.angle) * CAMERA.ORBIT_RADIUS, CAMERA.ORBIT_Y, Math.cos(demo.angle) * CAMERA.ORBIT_RADIUS);
        camera.lookAt(0, CAMERA.ORBIT_TARGET_Y, 0);
    }

    // ---- Input ----

    // Returns the side whose button is below the pointer, or null.
    // A view takes clicks only for the button of its own side.
    pick(event) {
        const view = this.views().find((item) => event.clientX >= item.x && event.clientX < item.x + item.w &&
            event.clientY >= item.y && event.clientY < item.y + item.h);
        if (!view || view.side === null) return null;
        const target = this.matchView.hitTarget(view.side);
        if (!target) return null;
        this.pointer.set(((event.clientX - view.x) / view.w) * 2 - 1, -((event.clientY - view.y) / view.h) * 2 + 1);
        this.raycaster.setFromCamera(this.pointer, view.camera);
        return this.raycaster.intersectObject(target, false).length > 0 ? view.side : null;
    }

    fightRuns() {
        return Boolean(this.matchView) && !this.matchView.ended && !this.paused;
    }

    onPointerDown(event) {
        if (!this.fightRuns()) return;
        const side = this.pick(event);
        if (side !== null) this.matchView.press(side);
    }

    onPointerMove(event) {
        if (!this.matchView) return;
        const side = this.fightRuns() ? this.pick(event) : null;
        this.matchView.buttons.forEach((button, index) => button.setHover(index === side && this.matchView.canPress(index)));
        this.renderer.domElement.style.cursor = side !== null && this.matchView.canPress(side) ? "pointer" : "default";
    }

    onKeyDown(event) {
        // A key that the player types in the name field is no key of the game.
        if (event.repeat || event.target instanceof HTMLInputElement) return;
        if (event.key.toLowerCase() === KEY.MUTE) {
            this.toggleSound();
            return;
        }
        if (event.key === KEY.ESCAPE) {
            if (this.paused) this.resume(); else this.pause();
            return;
        }
        if (!this.fightRuns()) return;
        if (event.key === KEY.SPACE) {
            this.matchView.press(0);
            event.preventDefault();
        } else if (event.key === KEY.ENTER && this.mode === MODE.TWO_PLAYERS) {
            this.matchView.press(1);
            event.preventDefault();
        }
    }

    // ---- Sound and pause ----

    toggleSound() {
        this.sound.setEnabled(!this.sound.enabled);
        this.controls.setSound(this.sound.enabled);
    }

    // Stops the fight and shows the pause card. A fight that ended does not pause.
    pause() {
        if (!this.fightRuns()) return;
        this.paused = true;
        this.sound.hold(true);
        this.controls.setPause(false);
        this.renderer.domElement.style.cursor = "default";
        this.screens.pause(() => this.resume(), () => this.showMenu());
    }

    resume() {
        if (!this.paused) return;
        this.paused = false;
        this.sound.hold(false);
        this.screens.clear();
        this.controls.setPause(true);
    }

    // The match ended. The end screen comes after the blasts.
    fightOver() {
        this.controls.setPause(false);
    }

    // ---- The flow between the screens ----

    endMatch() {
        if (this.matchView) {
            this.matchView.dispose();
            this.matchView = null;
            this.placeMaps();
        }
        if (this.paused) {
            this.paused = false;
            this.sound.hold(false);
        }
        this.controls.setFight(null);
        this.renderer.domElement.style.cursor = "default";
    }

    startMatch(mode, setup, onEnd) {
        this.endMatch();
        this.stopDemo();
        this.screens.clear();
        this.mode = mode;
        this.split = setup.layout === "split";
        this.shakeT = 0;
        this.placeSeatCameras();
        this.sound.setLayout(setup.layout);
        this.controls.setFight(setup.layout);
        this.matchView = new MatchView(this, setup, (result) => {
            this.controls.setFight(null);
            onEnd(result);
        });
        this.placeMaps();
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

    // ---- Campaign: the challenger is the own leader of the player ----

    startChallenger() {
        this.run = new ChallengerRun(this.challengerConfig);
        this.showRequisition(t("ui.challenger.intro"));
    }

    showRequisition(message) {
        this.endMatch();
        this.startDemo();
        const tyrants = this.challengerConfig.order.map((id) => this.player(id));
        const text = "players." + this.challengerConfig.id;
        this.screens.requisition(this.run, tyrants, t(text + ".name"), t(text + ".description"), message, () => this.fightChallenger(), () => this.showMenu());
    }

    fightChallenger() {
        const run = this.run;
        const tyrant = this.player(run.opponentId);
        const challenger = {
            id: this.challengerConfig.id,
            name: playerName(this.challengerConfig.id),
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
            costume: tyrant.costume,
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
        const config = this.challengerConfig;
        const params = { name: tyrant.name };
        let title;
        let message;
        let victory = null;
        if (result.winner === 0) {
            run.recordWin();
            title = t("ui.challenger.won", params);
            message = t("ui.challenger.afterWin", { name: tyrant.name, points: config.pointsPerWin });
            victory = t("ui.challenger.victoryText");
        } else if (result.winner === null) {
            run.recordDraw();
            title = t("ui.challenger.draw");
            message = t("ui.challenger.afterDraw", { name: tyrant.name, points: config.pointsPerDraw });
            victory = t("ui.challenger.victoryDrawText");
        } else {
            run.recordLoss();
            title = t("ui.challenger.lost", params);
            message = t("ui.challenger.afterLoss", { name: tyrant.name, points: config.pointsPerLoss });
        }
        if (run.finished) {
            this.screens.endScreen(t("ui.challenger.victoryTitle"), victory, result.story, [
                { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu(), primary: true }
            ]);
            return;
        }
        // The form shows the message of a win again. A draw and a loss need it on the end screen too.
        this.screens.endScreen(title, result.winner === 0 ? null : message, result.story, [
            { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu() },
            { label: t("ui.challenger.continue"), onClick: () => this.showRequisition(message), primary: true }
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

    // The title of the end screen. Two Players names the player, as the plates of the fight do.
    versusTitle(mode, result, sides) {
        if (result.winner === null) return t("ui.game.draw");
        const name = sides[result.winner].name;
        if (mode === MODE.TWO_PLAYERS) return t("ui.game.playerWins", { n: result.winner + 1, name: name });
        return t("ui.game.wins", { name: name });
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
                costume: player.costume,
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
            const replay = mode === MODE.AI_MATCH ? () => this.startAiMatch() : () => this.startVersus(mode, first, other);
            this.screens.endScreen(this.versusTitle(mode, result, sides), null, result.story, [
                { label: t("ui.menu.mainMenu"), onClick: () => this.showMenu() },
                { label: t("ui.menu.replay"), onClick: replay, primary: true }
            ]);
        });
    }
}
