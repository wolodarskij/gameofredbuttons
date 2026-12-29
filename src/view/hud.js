// The display during a fight: one brass plate for each side with the name, the fire chance and the
// growth stage, a status line, and the control hint of the mode.
// A button that does not grow shows its state in place of the fire chance and the stage.

import { t, lookup } from "./strings.js";
import { el } from "./dom.js";
import { BUTTON_PHASE, SIDE_STATE } from "../core/match.js";

// The state of a button that does not grow. The value is the last part of a ui.game.state key.
const OFF = { COOLDOWN: "cooldown", OVERHEATED: "overheated", FIRED: "fired", DESTROYED: "destroyed" };

export class Hud {
    // layout: "solo" (plates top and bottom of one view) or "split" (one plate in each view).
    // sides: two objects { name, eyebrow }. hint: the text of the control hint.
    // rules: data/rules.json, for the marks of the size meter.
    constructor(root, layout, sides, hint, rules) {
        this.root = root;
        this.rules = rules;
        this.root.replaceChildren();
        this.root.className = "hud hud-" + layout;
        this.stages = lookup("ui.stages");
        this.plates = sides.map((side, index) => this.plate(side, index, layout));
        this.root.appendChild(el("p", "hint", hint));
    }

    plate(side, index, layout) {
        const position = layout === "solo" ? (index === 0 ? "own" : "enemy") : (index === 0 ? "first" : "second");
        const plate = el("div", "plate plate-" + position);
        if (side.eyebrow) plate.appendChild(el("span", "plate-eyebrow", side.eyebrow));
        plate.appendChild(el("span", "plate-name", side.name));
        const readout = el("div", "readout");
        const chance = el("span", "led");
        const stage = el("span", "stage");
        readout.append(chance, stage);
        plate.appendChild(readout);
        const meter = el("div", "meter");
        // The part of the meter in which the button can overheat.
        const hot = el("i", "meter-hot");
        hot.style.left = this.rules.overheatStart * 100 + "%";
        const fill = el("i", "meter-fill");
        meter.append(hot, fill);
        for (const start of this.rules.stages.slice(1)) {
            const tick = el("b", "tick");
            tick.style.left = start * 100 + "%";
            meter.appendChild(tick);
        }
        plate.appendChild(meter);
        const status = el("span", "status");
        plate.appendChild(status);
        this.root.appendChild(plate);
        return { plate, chance, stage, fill, status, statusUntil: 0, lastStage: -1 };
    }

    // The state of a button that does not grow, or null for a button that grows.
    off(side) {
        if (side.state === SIDE_STATE.DEAD) return OFF.DESTROYED;
        if (side.phase === BUTTON_PHASE.GONE) return OFF.FIRED;
        if (side.phase === BUTTON_PHASE.COOLDOWN) return side.overheated ? OFF.OVERHEATED : OFF.COOLDOWN;
        return null;
    }

    // Reads the match each frame. now: the time of the fight in milliseconds.
    update(match, rules, now) {
        match.sides.forEach((side, index) => {
            const view = this.plates[index];
            const off = this.off(side);
            view.plate.classList.toggle("plate-off", off !== null);
            view.plate.classList.toggle("plate-destroyed", off === OFF.DESTROYED);
            if (off) {
                view.chance.textContent = t("ui.game.fireChanceNone");
                view.stage.textContent = t("ui.game.state." + off, { seconds: Math.ceil(side.cooldown * rules.tickMs / 1000) });
                view.fill.style.width = "0";
                view.lastStage = 0;
            } else if (side.phase === BUTTON_PHASE.GROWING) {
                // A pressed button keeps its last values until the result of the press comes.
                const stage = match.stage(index);
                view.chance.textContent = t("ui.game.fireChance", { percent: match.fireChance(index) });
                view.stage.textContent = this.stages[stage];
                view.fill.style.width = (match.sizePart(index) * 100).toFixed(1) + "%";
                if (stage > view.lastStage && view.lastStage >= 0) {
                    view.stage.classList.remove("flare");
                    // Reads the layout, so that the animation starts again.
                    void view.stage.offsetWidth;
                    view.stage.classList.add("flare");
                }
                view.lastStage = stage;
            }

            if (now > view.statusUntil) view.status.textContent = "";
        });
    }

    status(index, text, kind, until) {
        const view = this.plates[index];
        view.status.textContent = text;
        view.status.className = "status " + kind;
        view.statusUntil = until;
    }

    hideHint() {
        const hint = this.root.querySelector(".hint");
        if (hint) hint.remove();
    }

    // The end screen covers the view: the plates go away.
    hide() {
        this.root.classList.add("hud-hidden");
    }

    clear() {
        this.root.replaceChildren();
        this.root.className = "hud";
    }
}
