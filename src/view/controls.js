// The two small buttons that stay over the 3D view: Pause and Sound.

import { t } from "./strings.js";
import { action } from "./dom.js";

export class Controls {
    constructor(root, onPause, onSound) {
        this.root = root;
        // The button loses the focus after a click, so that SPACE and ENTER stay keys of the fight.
        this.pause = action("control", t("ui.pause.button"), () => {
            this.pause.blur();
            onPause();
        });
        this.sound = action("control", "", () => {
            this.sound.blur();
            onSound();
        });
        root.replaceChildren(this.pause, this.sound);
        this.setSound(true);
        this.setFight(null);
    }

    // layout: "solo" or "split" during a fight, null on the other screens.
    setFight(layout) {
        this.root.className = "controls" + (layout ? " controls-" + layout : "");
        this.setPause(Boolean(layout));
    }

    setPause(visible) {
        this.pause.hidden = !visible;
    }

    setSound(enabled) {
        this.sound.textContent = t(enabled ? "ui.sound.on" : "ui.sound.off");
        this.sound.setAttribute("aria-pressed", String(!enabled));
    }
}
