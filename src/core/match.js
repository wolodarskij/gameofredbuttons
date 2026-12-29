// One match between two sides. Each side has one red button.
// The match advances in ticks. It takes commands (press) and emits events.
// It holds no timer, no picture and no input: the view drives it with step().

import { firePart, fireChance, sizePart, stageIndex, overheatChance, keptRadius } from "./rules.js";
import { aiWantsPress } from "./ai.js";

export const SIDE_STATE = { DEAD: 0, ALIVE: 1, WINNER: 2 };

// GROWING: the button grows and takes presses. PRESSED: the result of a press is not known yet.
// COOLDOWN: the button malfunctioned or overheated and is dead for a time. GONE: the button fired, or its side is dead.
export const BUTTON_PHASE = { GROWING: "growing", PRESSED: "pressed", COOLDOWN: "cooldown", GONE: "gone" };

export class Match {
    // rules: data/rules.json. sides: two objects { id, stats, ai }. streams: a RandomStreams.
    constructor(rules, sides, streams) {
        this.rules = rules;
        this.streams = streams;
        this.tick = 0;
        this.shots = 0;
        this.over = false;
        this.winner = null;
        this.events = [];
        this.log = [];
        this.sides = sides.map((config, index) => ({
            index: index,
            id: config.id,
            stats: config.stats,
            ai: Boolean(config.ai),
            state: SIDE_STATE.ALIVE,
            phase: BUTTON_PHASE.GROWING,
            radius: rules.minRadius,
            pendingRadius: null,
            // The radius after the cooldown.
            restartRadius: rules.minRadius,
            // True while the cooldown comes from overheating.
            overheated: false,
            pressTimer: 0,
            cooldown: 0,
            thinkTimer: 0
        }));
        this.record({ type: "start", sides: this.sides.map((side) => side.id) });
    }

    // Time of the current tick in milliseconds.
    get time() {
        return this.tick * this.rules.tickMs;
    }

    other(side) {
        return this.sides[1 - side.index];
    }

    fireChance(index) {
        const side = this.sides[index];
        return fireChance(this.rules, side.stats, side.radius);
    }

    sizePart(index) {
        const side = this.sides[index];
        return sizePart(this.rules, side.stats, side.radius);
    }

    stage(index) {
        return stageIndex(this.rules, this.sizePart(index));
    }

    // True when the side can press its button now.
    canPress(index) {
        const side = this.sides[index];
        return !this.over && side.state === SIDE_STATE.ALIVE && side.phase === BUTTON_PHASE.GROWING;
    }

    // Command: the side presses its button. Returns false when the button ignores the press.
    press(index) {
        if (!this.canPress(index)) return false;
        this.startPress(this.sides[index], false);
        return true;
    }

    // Advances the match by one tick. Returns the events of this tick.
    step() {
        if (this.over) return this.drain();
        this.tick++;

        // The presses of the earlier ticks give their result first.
        for (const side of this.sides) {
            if (side.phase === BUTTON_PHASE.PRESSED) side.pressTimer--;
        }
        const ready = this.sides.filter((side) => side.phase === BUTTON_PHASE.PRESSED && side.pressTimer <= 0);
        for (const side of ready) {
            // An earlier result of this tick can cancel this press.
            if (side.phase === BUTTON_PHASE.PRESSED && side.pressTimer <= 0 && !this.over) {
                this.resolve(side);
            }
        }

        if (!this.over) {
            for (const side of this.sides) {
                this.advance(side);
            }
        }
        return this.drain();
    }

    advance(side) {
        if (side.state !== SIDE_STATE.ALIVE) return;
        if (side.phase === BUTTON_PHASE.GROWING) {
            side.radius = Math.min(side.radius + side.stats.growth, side.stats.maxRadius);
            const risk = overheatChance(this.rules, side.stats, side.radius);
            if (risk > 0 && this.streams.next("overheat") < risk) {
                this.overheat(side);
                return;
            }
            if (side.ai) {
                side.thinkTimer++;
                if (side.thinkTimer >= this.rules.aiThinkTicks) {
                    side.thinkTimer = 0;
                    const roll = this.streams.next("ai");
                    if (aiWantsPress(this.rules, side, this.other(side), roll)) {
                        this.startPress(side, false);
                    }
                }
            }
        } else if (side.phase === BUTTON_PHASE.COOLDOWN) {
            side.cooldown--;
            if (side.cooldown <= 0) {
                side.phase = BUTTON_PHASE.GROWING;
                side.radius = side.restartRadius;
                side.overheated = false;
                side.thinkTimer = 0;
                this.emit({ type: "restart", side: side.index });
            }
        }
    }

    // The button is dead for the cooldown. Then it grows again from restartRadius.
    coolDown(side, restartRadius, overheated) {
        side.phase = BUTTON_PHASE.COOLDOWN;
        side.cooldown = this.rules.malfunctionCooldown;
        side.radius = this.rules.minRadius;
        side.restartRadius = restartRadius;
        side.overheated = overheated;
    }

    // A button that is too hot malfunctions without a press and loses all its growth.
    overheat(side) {
        const radius = Math.round(side.radius);
        this.coolDown(side, this.rules.minRadius, true);
        this.record({ type: "overheat", side: side.index, radius: radius });
        this.emit({ type: "overheat", side: side.index, radius: radius });
    }

    // The button goes down. The result comes after rules.pressDelayTicks ticks.
    // forced: the dead hand presses the button of a dead side.
    startPress(side, forced) {
        side.pendingRadius = side.radius;
        side.radius = this.rules.minRadius;
        side.phase = BUTTON_PHASE.PRESSED;
        side.pressTimer = this.rules.pressDelayTicks;
        this.emit({ type: "press", side: side.index, radius: side.pendingRadius, forced: forced });
    }

    // Compares a random number with the fire part of the radius at the press.
    resolve(side) {
        const radius = Math.round(side.pendingRadius);
        side.pendingRadius = null;
        const fired = this.streams.next("fire") < firePart(this.rules, side.stats, radius);
        const wasAlive = side.state === SIDE_STATE.ALIVE;

        if (wasAlive) {
            this.record({ type: "press", side: side.index, radius: radius, fired: fired });
        } else {
            this.record({ type: "doomsday", side: side.index, pressed: true, fired: fired });
        }

        if (fired) {
            side.phase = BUTTON_PHASE.GONE;
            if (wasAlive) side.state = SIDE_STATE.WINNER;
            this.emit({ type: "fired", side: side.index, radius: radius, doomsday: !wasAlive });
            this.blast(side);
            return;
        }

        if (wasAlive) {
            this.coolDown(side, keptRadius(this.rules, radius), false);
            this.emit({ type: "malfunction", side: side.index, radius: radius });
        } else {
            // The dead hand did not fire. The match ends.
            side.phase = BUTTON_PHASE.GONE;
            this.emit({ type: "doomsday", side: side.index, pressed: true, fired: false });
            this.finish();
        }
    }

    // A button fired. It kills the other side. The second blast ends the match.
    blast(shooter) {
        this.shots++;
        this.kill(this.other(shooter));
        if (this.shots > 1) this.finish();
    }

    kill(side) {
        if (side.state === SIDE_STATE.DEAD) return;
        // A press that has no result yet does not become a dead hand press.
        side.pendingRadius = null;
        const wasAlive = side.state === SIDE_STATE.ALIVE;
        side.state = SIDE_STATE.DEAD;
        side.phase = BUTTON_PHASE.GONE;
        this.emit({ type: "killed", side: side.index });

        if (!wasAlive) return;
        // A dead side can fire back one time.
        if (this.streams.next("doomsday") < side.stats.doomsdayChance) {
            this.emit({ type: "deadHand", side: side.index });
            this.startPress(side, true);
        } else {
            this.record({ type: "doomsday", side: side.index, pressed: false, fired: false });
            this.emit({ type: "doomsday", side: side.index, pressed: false, fired: false });
            this.finish();
        }
    }

    finish() {
        if (this.over) return;
        this.over = true;
        const winner = this.sides.find((side) => side.state === SIDE_STATE.WINNER);
        this.winner = winner ? winner.index : null;
        this.record({ type: "end", winner: this.winner });
        this.emit({ type: "end", winner: this.winner });
    }

    emit(event) {
        event.time = this.time;
        this.events.push(event);
    }

    // Adds an entry to the match log. The story of the end screen comes from this log.
    record(entry) {
        entry.time = this.time;
        this.log.push(entry);
    }

    drain() {
        const events = this.events;
        this.events = [];
        return events;
    }
}
