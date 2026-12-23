// The name that the player types for the own leader. The browser keeps it in localStorage.

const PlayerName = {
    // The typed text. null means that the stored text is not read yet.
    typed: null,

    // The text of the name field. It can be empty.
    get() {
        if (this.typed === null) {
            try {
                this.typed = this.clean(localStorage.getItem(DATA.PLAYER_NAME_KEY) || "");
            } catch (error) {
                // A browser can block the storage. The name then lasts until the page closes.
                this.typed = "";
            }
        }
        return this.typed;
    },

    set(text) {
        this.typed = this.clean(text);
        try {
            localStorage.setItem(DATA.PLAYER_NAME_KEY, this.typed);
        } catch (error) {
            console.warn("Cannot store the player name", error);
        }
    },

    // One line without outer spaces, at most RULES.PLAYER_NAME_MAX characters.
    clean(text) {
        const line = text.replace(/\s+/g, " ").trim();
        return Array.from(line).slice(0, RULES.PLAYER_NAME_MAX).join("").trim();
    },

    // The name in the fight and in the match log. An empty field gives the default name.
    display() {
        return this.get() || t("players.own.name");
    }
};
