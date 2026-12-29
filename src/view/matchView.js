// Connects one core Match to the 3D scene, the display and the sound.
// It drives the match with ticks, sends the presses, and shows the events.

import * as THREE from "three";
import { Match, BUTTON_PHASE, SIDE_STATE } from "../core/match.js";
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
    // app: the App. setup: { layout, hint, sides: two objects { id, name, image, costume, stats, ai, human, eyebrow } }.
    constructor(app, setup, onEnd) {
        this.app = app;
        this.setup = setup;
        this.onEnd = onEnd;
        this.rules = app.rules;
        this.accumulator = 0;
        // The time of the fight in milliseconds. It stops while the fight pauses.
        this.clock = 0;
        this.ended = false;
        this.endAt = null;
        this.story = null;
        this.blasts = [];
        // The key of a reason list -> the reasons that this fight has shown. The story uses the same ones.
        this.shownReasons = new Map();

        this.match = new Match(this.rules, setup.sides.map((side) => ({ id: side.id, stats: side.stats, ai: side.ai })), app.streams);
        this.stages = setup.sides.map(() => 0);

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
            const leader = new LeaderModel(side.image, side.name, side.costume, SIDE_Z[index] * ROOM.LEADER_Z, FACING[index]);
            leader.setLayer(LEADER_LAYER[index]);
            app.scene.add(leader.root);
            return leader;
        });

        this.hud = new Hud(app.hudRoot, setup.layout, setup.sides, setup.hint, this.rules);
        this.syncButtons();
    }

    // The click target of one side, or null when no person controls that side.
    hitTarget(index) {
        return this.setup.sides[index].human ? this.buttons[index].hit : null;
    }

    canPress(index) {
        return this.setup.sides[index].human && this.match.canPress(index);
    }

    press(index) {
        if (!this.setup.sides[index].human) return;
        this.match.press(index);
        this.handle(this.match.drain());
    }

    update(dt) {
        this.clock += dt * 1000;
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
        this.hud.update(this.match, this.rules, this.clock);

        // The blasts start at the end of the match. The end screen comes after them.
        if (this.endAt !== null && this.clock >= this.endAt) {
            this.endAt = null;
            this.hud.hide();
            this.onEnd({ winner: this.match.winner, story: this.story, sides: this.setup.sides });
        }
    }

    syncButtons() {
        this.match.sides.forEach((side, index) => {
            const stage = this.match.stage(index);
            this.buttons[index].setState(side.radius, this.match.sizePart(index), this.match.fireChance(index), stage);
            if (side.phase !== BUTTON_PHASE.GROWING) return;
            if (stage > this.stages[index]) this.app.sound.stage(index, stage);
            this.stages[index] = stage;
        });
    }

    handle(events) {
        const sound = this.app.sound;
        for (const event of events) {
            const button = this.buttons[event.side];
            const leader = this.leaders[event.side];
            switch (event.type) {
                case "press":
                    button.press();
                    sound.press(event.side);
                    if (leader && !event.forced) leader.press();
                    if (event.forced) this.hud.status(event.side, t("ui.story.tags.doomsday"), "alarm", this.clock + TIMING.STATUS_TEXT);
                    break;
                case "malfunction":
                    button.malfunction();
                    sound.malfunction(event.side);
                    if (leader) leader.flinch();
                    this.stages[event.side] = 0;
                    this.showMalfunction(event.side);
                    break;
                case "overheat":
                    button.malfunction();
                    sound.malfunction(event.side);
                    if (leader) leader.flinch();
                    this.stages[event.side] = 0;
                    this.hud.status(event.side, t("ui.game.buttonOverheated"), "bad", this.clock + TIMING.STATUS_TEXT);
                    break;
                case "restart":
                    button.restart();
                    break;
                case "deadHand":
                    sound.alarm(event.side);
                    break;
                case "fired":
                    button.fired();
                    this.app.flashScreen();
                    if (!event.doomsday) this.hud.status(event.side, t("ui.game.buttonWorks"), "good", this.clock + TIMING.STATUS_TEXT * 10);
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

    // Shows why the button of a side malfunctioned.
    // The end screen comes soon after a failed dead hand press, so that press gets the short text.
    showMalfunction(index) {
        const reason = this.match.sides[index].state === SIDE_STATE.DEAD ? null : this.nextReason(this.setup.sides[index].id);
        if (reason === null) {
            this.hud.status(index, t("ui.game.buttonTooSmall"), "bad", this.clock + TIMING.STATUS_TEXT);
        } else {
            this.hud.status(index, reason, "bad reason", this.clock + TIMING.STATUS_REASON);
        }
    }

    // Draws a malfunction reason of a player, or returns null when the player has none.
    // A reason comes again only after all the other reasons of that player.
    nextReason(id) {
        const key = "players." + id + ".malfunctionReasons";
        const reasons = lookup(key);
        if (!Array.isArray(reasons) || reasons.length === 0) return null;
        let unused = this.app.unusedReasons.get(id) || [];
        if (unused.length === 0) unused = reasons;
        const reason = this.app.streams.pick("caption", unused);
        this.app.unusedReasons.set(id, unused.filter((item) => item !== reason));
        this.shownReasons.set(key, (this.shownReasons.get(key) || []).concat(reason));
        return reason;
    }

    kill(index) {
        this.buttons[index].remove();
        if (this.leaders[index]) this.leaders[index].die();
        const z = SIDE_Z[index] * ROOM.LEADER_Z;
        this.blasts.push(new Blast(this.app.scene, z, this.app.glow, this.app.cloud, this.app.warRoom.blastLights[index]));
        this.app.sound.blast(index);
        this.app.shake();
        this.app.blowBack(index);
    }

    finish() {
        if (this.ended) return;
        this.ended = true;
        this.hud.hideHint();
        this.app.fightOver();
        const names = this.setup.sides.map((side) => ({ id: side.id, name: side.name }));
        const list = (key) => this.shownReasons.get(key) || lookup(key);
        this.story = buildStory(this.match.log, names, t, list, this.app.streams);
        this.endAt = this.clock + TIMING.END_SCREEN_DELAY;
    }

    dispose() {
        for (const button of this.buttons) button.dispose();
        for (const leader of this.leaders) if (leader) leader.dispose();
        for (const blast of this.blasts) blast.dispose();
        this.blasts = [];
        this.hud.clear();
    }
}
