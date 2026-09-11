// Match log. Records what happens in one match and writes a log at the end.
// All log text comes from data/strings.json (ui.story.*).

class Logger {
    constructor() {
        this.events = [];
        this.startTime = 0;
    }

    start(players) {
        this.events = [];
        this.startTime = Date.now();
        this.add({ type: "start", players: players });
    }

    // A living player pressed the button. fired: true when the button worked.
    press(player, radius, fired) {
        this.add({ type: "press", player: player, radius: radius, fired: fired });
    }

    // A dead player fired the doomsday device. fired: true when it worked.
    doomsday(player, fired) {
        this.add({ type: "doomsday", player: player, fired: fired });
    }

    // The match ended. winner: the winning player, or null for a draw.
    end(winner) {
        this.add({ type: "end", winner: winner });
    }

    add(event) {
        event.time = Date.now() - this.startTime;
        this.events.push(event);
    }

    // Formats milliseconds as mm:ss.t
    static formatTime(ms) {
        const totalTenths = Math.floor(ms / 100);
        const minutes = Math.floor(totalTenths / 600);
        const seconds = Math.floor((totalTenths % 600) / 10);
        const tenths = totalTenths % 10;
        return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0") + "." + tenths;
    }

    // Groups the failed presses of each player into one entry.
    // A fired button or a doomsday roll closes the open groups.
    compressedEvents() {
        const result = [];
        let open = new Map();
        for (const event of this.events) {
            if (event.type === "press" && !event.fired) {
                const group = open.get(event.player);
                if (group) {
                    group.count++;
                    group.radius = Math.max(group.radius, event.radius);
                } else {
                    const entry = { type: "malfunctions", player: event.player, count: 1, radius: event.radius, time: event.time };
                    open.set(event.player, entry);
                    result.push(entry);
                }
                continue;
            }
            open = new Map();
            result.push(event);
        }
        return result;
    }

    // Picks a malfunction reason for the player, or the generic one.
    malfunctionReason(player) {
        const reasons = Strings.get("players." + player.id + ".malfunctionReasons");
        if (Array.isArray(reasons) && reasons.length > 0) {
            return reasons[Math.floor(Math.random() * reasons.length)];
        }
        return t("ui.story.genericReason");
    }

    // Returns one log line: time, tag and text. Tags are padded to one column width.
    static line(time, tag, text) {
        // SVG text collapses normal spaces, so pad with non-breaking spaces.
        const tagText = t("ui.story.tags." + tag).padEnd(LAYOUT.STORY_TAG_WIDTH, " ");
        return t("ui.story.line", { time: Logger.formatTime(time), tag: tagText, text: text });
    }

    // Returns the log as an array of lines.
    buildStory() {
        const lines = [];
        for (const event of this.compressedEvents()) {
            switch (event.type) {
                case "start":
                    lines.push(Logger.line(event.time, "start",
                        t("ui.story.start", { p1: event.players[0].name, p2: event.players[1].name })));
                    break;
                case "malfunctions":
                    lines.push(Logger.line(event.time, "malfunction",
                        t(event.count === 1 ? "ui.story.malfunction" : "ui.story.malfunctions",
                            { name: event.player.name, count: event.count, radius: event.radius, reason: this.malfunctionReason(event.player) })));
                    break;
                case "press":
                    lines.push(Logger.line(event.time, "fired",
                        t("ui.story.fired", { name: event.player.name, radius: event.radius })));
                    break;
                case "doomsday":
                    lines.push(Logger.line(event.time, "doomsday",
                        t(event.fired ? "ui.story.doomsdayFired" : "ui.story.doomsdayFailed", { name: event.player.name })));
                    break;
                case "end":
                    lines.push(Logger.line(event.time, "end",
                        event.winner ? t("ui.story.win", { name: event.winner.name }) : t("ui.story.draw")));
                    break;
            }
        }
        return lines;
    }

    // Returns the log as one text block with at most maxLines lines.
    // When the log is longer, the first lines are dropped and one line says so.
    storyText(maxLines) {
        let lines = this.buildStory();
        if (maxLines && lines.length > maxLines) {
            const dropped = lines.length - (maxLines - 1);
            lines = [t("ui.story.skipped", { count: dropped })].concat(lines.slice(dropped));
        }
        return lines.join("\n");
    }
}
