// Converts the log of a match into the sentences of the end screen.
// The text comes from the caller: text(key, params) returns a filled string,
// list(key) returns an array of strings or null. The core holds no text.

// Formats milliseconds as mm:ss.t
export function formatTime(ms) {
    const totalTenths = Math.floor(ms / 100);
    const minutes = Math.floor(totalTenths / 600);
    const seconds = Math.floor((totalTenths % 600) / 10);
    const tenths = totalTenths % 10;
    return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0") + "." + tenths;
}

// Groups the failed presses of each side into one entry, and the overheated buttons of each side into another.
// A fired button or a dead hand roll closes the open groups.
export function compressLog(log) {
    const result = [];
    let open = new Map();
    for (const entry of log) {
        const type = entry.type === "press" && !entry.fired ? "malfunctions" : (entry.type === "overheat" ? "overheats" : null);
        if (type) {
            const key = type + entry.side;
            const group = open.get(key);
            if (group) {
                group.count++;
                group.radius = Math.max(group.radius, entry.radius);
            } else {
                const item = { type: type, side: entry.side, count: 1, radius: entry.radius, time: entry.time };
                open.set(key, item);
                result.push(item);
            }
            continue;
        }
        open = new Map();
        result.push(entry);
    }
    return result;
}

// The text key of a dead hand entry: no press, a press that fired, or a press that did not fire.
function doomsdayKey(entry) {
    if (!entry.pressed) return "ui.story.doomsdaySilent";
    return entry.fired ? "ui.story.doomsdayFired" : "ui.story.doomsdayFailed";
}

// Returns the story as an array of { time, tag, text }.
// sides: two objects { id, name }. streams: a RandomStreams for the "story" stream.
export function buildStory(log, sides, text, list, streams) {
    const reason = (side, listName, genericKey) => {
        const reasons = list("players." + sides[side].id + "." + listName);
        if (Array.isArray(reasons) && reasons.length > 0) {
            return streams.pick("story", reasons);
        }
        return text(genericKey);
    };
    const line = (entry, tag, body) => ({
        time: formatTime(entry.time),
        tag: text("ui.story.tags." + tag),
        text: body
    });

    const lines = [];
    for (const entry of compressLog(log)) {
        switch (entry.type) {
            case "start":
                lines.push(line(entry, "start", text("ui.story.start", { p1: sides[0].name, p2: sides[1].name })));
                break;
            case "malfunctions":
                lines.push(line(entry, "malfunction", text(entry.count === 1 ? "ui.story.malfunction" : "ui.story.malfunctions", {
                    name: sides[entry.side].name,
                    count: entry.count,
                    radius: entry.radius,
                    reason: reason(entry.side, "malfunctionReasons", "ui.story.genericReason")
                })));
                break;
            case "overheats":
                lines.push(line(entry, "overheat", text(entry.count === 1 ? "ui.story.overheat" : "ui.story.overheats", {
                    name: sides[entry.side].name,
                    count: entry.count,
                    radius: entry.radius
                })));
                break;
            case "press":
                lines.push(line(entry, "fired", text("ui.story.fired", {
                    name: sides[entry.side].name,
                    radius: entry.radius,
                    reason: reason(entry.side, "successReasons", "ui.story.genericSuccess")
                })));
                break;
            case "doomsday":
                lines.push(line(entry, "doomsday", text(doomsdayKey(entry), { name: sides[entry.side].name })));
                break;
            case "end":
                lines.push(line(entry, "end", entry.winner === null
                    ? text("ui.story.draw")
                    : text("ui.story.win", { name: sides[entry.winner].name })));
                break;
        }
    }
    return lines;
}
