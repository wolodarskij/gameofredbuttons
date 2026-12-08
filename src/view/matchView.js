// Connects one core Match to the 3D scene and the display.
// It drives the match with ticks, sends the presses, and shows the events.

import * as THREE from "three";
import { Match } from "../core/match.js";
import { buildStory } from "../core/story.js";
import { ButtonModel } from "./buttonModel.js";
import { LeaderModel } from "./leaderModel.js";
import { Blast } from "./blast.js";
import { Hud } from "./hud.js";
import { t, lookup } from "./strings.js";
import { ROOM, TIMING } from "./look.js";

// Side 0 sits at +z and looks to -z. Side 1 sits at -z and looks to +z.
const SIDE_Z = [1, -1];
const FACING = [0, Math.PI];
// The render layer of the leader of each side. The camera of a side does not show its own leader.
export const LEADER_LAYER = [1, 2];

export class MatchView {
    // app: the App. setup: { layout, hint, sides: two objects { id, name, image, stats, ai, human, eyebrow } }.
    constructor(app, setup, onEnd) {
        this.app = app;
        this.setup = setup;
        this.onEnd = onEnd;
        this.rules = app.rules;
        this.accumulator = 0;
        this.ended = false;
        this.endTimer = null;
        this.blasts = [];

        this.match = new Match(this.rules, setup.sides.map((side) => ({ id: side.id, stats: side.stats, ai: side.ai })), app.streams);

        const plaque = t("ui.plaque").split("\n");
        this.buttons = setup.sides.map((side, index) => {
            const model = new ButtonModel(new THREE.Vector3(0, ROOM.TABLE_TOP, SIDE_Z[index] * ROOM.BUTTON_Z), FACING[index], plaque);
            model.hit.userData.side = index;
            app.scene.add(model.root);
            return model;
        });
        // A leader without a picture is the challenger. The camera sits in that place.
        this.leaders = setup.sides.map((side, index) => {
            if (!side.image) return null;
            const leader = new LeaderModel(side.image, side.name, SIDE_Z[index] * ROOM.LEADER_Z, FACING[index]);
            leader.setLayer(LEADER_LAYER[index]);
            app.scene.add(leader.root);
            return leader;
        });

        this.hud = new Hud(app.hudRoot, setup.layout, setup.sides, setup.hint);
        this.syncButtons();
    }

    // The click targets of the sides that a person controls.
    get hitTargets() {
        return this.buttons.filter((button, index) => this.setup.sides[index].human).map((button) => button.hit);
    }

    canPress(index) {
        return this.setup.sides[index].human && this.match.canPress(index);
    }

    press(index) {
        if (!this.setup.sides[index].human) return;
        this.match.press(index);
        this.handle(this.match.drain());
    }

    update(dt, now) {
        this.accumulator += dt * 1000;
        let ticks = 0;
        while (this.accumulator >= this.rules.tickMs && ticks < TIMING.MAX_TICKS_PER_FRAME) {
            this.accumulator -= this.rules.tickMs;
            ticks++;
            this.handle(this.match.step());
        }
        if (ticks >= TIMING.MAX_TICKS_PER_FRAME) this.accumulator = 0;

        this.syncButtons();
        for (const button of this.buttons) button.update(dt);
        for (const leader of this.leaders) if (leader) leader.update(dt);
        for (const blast of this.blasts) blast.update(dt);
        this.blasts = this.blasts.filter((blast) => !blast.done);
        this.hud.update(this.match, this.rules, now);
    }

    syncButtons() {
        this.match.sides.forEach((side, index) => {
            this.buttons[index].setState(side.radius, this.match.sizePart(index), this.match.fireChance(index), this.match.stage(index));
        });
    }

    handle(events) {
        const now = performance.now();
        for (const event of events) {
            const button = this.buttons[event.side];
            switch (event.type) {
                case "press":
                    button.press();
                    if (event.forced) this.hud.status(event.side, t("ui.story.tags.doomsday"), "alarm", now + TIMING.STATUS_TEXT);
                    break;
                case "malfunction":
                    button.malfunction();
                    this.hud.status(event.side, t("ui.game.buttonTooSmall"), "bad", now + TIMING.STATUS_TEXT);
                    break;
                case "restart":
                    button.restart();
                    break;
                case "fired":
                    button.fired();
                    this.app.flashScreen();
                    if (!event.doomsday) this.hud.status(event.side, t("ui.game.buttonWorks"), "good", now + TIMING.STATUS_TEXT * 10);
                    break;
                case "killed":
                    this.kill(event.side);
                    break;
                case "end":
                    this.finish();
                    break;
            }
        }
    }

    kill(index) {
        this.buttons[index].remove();
        if (this.leaders[index]) this.leaders[index].die();
        const z = SIDE_Z[index] * ROOM.LEADER_Z;
        this.blasts.push(new Blast(this.app.scene, z, this.app.glow, this.app.warRoom.blastLights[index]));
        this.app.shake();
    }

    finish() {
        if (this.ended) return;
        this.ended = true;
        this.hud.hideHint();
        const names = this.setup.sides.map((side) => ({ id: side.id, name: side.name }));
        const story = buildStory(this.match.log, names, t, lookup, this.app.streams);
        // The blasts start now. The end screen comes after them.
        this.endTimer = setTimeout(() => {
            this.endTimer = null;
            this.onEnd({ winner: this.match.winner, story: story, sides: this.setup.sides });
        }, TIMING.END_SCREEN_DELAY);
    }

    dispose() {
        if (this.endTimer) clearTimeout(this.endTimer);
        for (const button of this.buttons) button.dispose();
        for (const leader of this.leaders) if (leader) leader.dispose();
        for (const blast of this.blasts) blast.dispose();
        this.blasts = [];
        this.hud.clear();
    }
}
