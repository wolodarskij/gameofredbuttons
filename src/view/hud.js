// The display during a fight: one brass plate for each side with the name, the fire chance and the
// growth stage, a status line, and the control hint of the mode.

import { t, lookup } from "./strings.js";
import { el } from "./dom.js";
import { BUTTON_PHASE } from "../core/match.js";

export class Hud {
    // layout: "solo" (plates top and bottom of one view) or "split" (one plate in each half).
    // sides: two objects { name, eyebrow }. hint: the text of the control hint.
    constructor(root, layout, sides, hint) {
        this.root = root;
        this.root.replaceChildren();
        this.root.className = "hud hud-" + layout;
        this.stages = lookup("ui.stages");
        this.plates = sides.map((side, index) => this.plate(side, index, layout));
        this.root.appendChild(el("p", "hint", hint));
    }

    plate(side, index, layout) {
        const position = layout === "solo" ? (index === 0 ? "own" : "enemy") : (index === 0 ? "left" : "right");
        const plate = el("div", "plate plate-" + position);
        if (side.eyebrow) plate.appendChild(el("span", "plate-eyebrow", side.eyebrow));
        plate.appendChild(el("span", "plate-name", side.name));
        const readout = el("div", "readout");
        const chance = el("span", "led");
        const stage = el("span", "stage");
        readout.append(chance, stage);
        plate.appendChild(readout);
        const meter = el("div", "meter");
        const fill = el("i", "meter-fill");
        meter.appendChild(fill);
        for (let i = 1; i < this.stages.length; i++) meter.appendChild(el("b", "tick"));
        plate.appendChild(meter);
        const status = el("span", "status");
        plate.appendChild(status);
        this.root.appendChild(plate);
        return { plate, chance, stage, fill, status, statusUntil: 0, lastStage: -1 };
    }

    // Reads the match each frame.
    update(match, rules, now) {
        match.sides.forEach((side, index) => {
            const view = this.plates[index];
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

            if (side.phase === BUTTON_PHASE.COOLDOWN && now > view.statusUntil) {
                view.status.textContent = t("ui.game.cooldown", { seconds: Math.ceil(side.cooldown * rules.tickMs / 1000) });
                view.status.className = "status dim";
            } else if (now > view.statusUntil) {
                view.status.textContent = "";
            }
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

    clear() {
        this.root.replaceChildren();
        this.root.className = "hud";
    }
}
