// The name that the player types for the own leader. The browser keeps it in localStorage.

import { t } from "./strings.js";
import { PLAYER_NAME } from "./look.js";

// The typed text. null means that the stored text is not read yet.
let typed = null;

// One line without outer spaces, at most PLAYER_NAME.MAX characters.
function clean(text) {
    const line = text.replace(/\s+/g, " ").trim();
    return Array.from(line).slice(0, PLAYER_NAME.MAX).join("").trim();
}

// The text of the name field. It can be empty.
export function typedName() {
    if (typed === null) {
        try {
            typed = clean(localStorage.getItem(PLAYER_NAME.STORAGE_KEY) || "");
        } catch (error) {
            // A browser can block the storage. The name then lasts until the page closes.
            typed = "";
        }
    }
    return typed;
}

export function setTypedName(text) {
    typed = clean(text);
    try {
        localStorage.setItem(PLAYER_NAME.STORAGE_KEY, typed);
    } catch (error) {
        console.warn("Cannot store the player name", error);
    }
}

// The name in the fight and in the match story. An empty field gives the default name.
export function playerName(id) {
    return typedName() || t("players." + id + ".name");
}
