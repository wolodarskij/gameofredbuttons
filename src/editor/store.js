// One data file of the game in the editors: the loaded text, the edited value and the save.

async function sha1(bytes) {
    const digest = await crypto.subtle.digest("SHA-1", bytes);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function isPrimitive(value) {
    return value === null || typeof value !== "object";
}

// Writes JSON in the style of the file: its indent, its line end, and arrays of plain values
// on one line or one item on each line.
function format(value, style, depth) {
    const pad = style.indent.repeat(depth);
    const inner = style.indent.repeat(depth + 1);
    if (isPrimitive(value)) return JSON.stringify(value);
    if (Array.isArray(value)) {
        if (value.length === 0) return "[]";
        if (style.inlineArrays && value.every(isPrimitive)) {
            return "[" + value.map((item) => JSON.stringify(item)).join(", ") + "]";
        }
        const items = value.map((item) => inner + format(item, style, depth + 1));
        return "[\n" + items.join(",\n") + "\n" + pad + "]";
    }
    const keys = Object.keys(value);
    if (keys.length === 0) return "{}";
    const items = keys.map((key) => inner + JSON.stringify(key) + ": " + format(value[key], style, depth + 1));
    return "{\n" + items.join(",\n") + "\n" + pad + "}";
}

function detectStyle(text) {
    const indent = /\n([ \t]+)\S/.exec(text);
    return {
        indent: indent ? indent[1] : "    ",
        eol: text.includes("\r\n") ? "\r\n" : "\n",
        finalEol: /\r?\n$/.test(text),
        inlineArrays: !/\[[ \t]*\r?\n/.test(text)
    };
}

export class DataFile {
    constructor(name) {
        this.name = name;
        this.url = "data/" + name;
        this.value = null;
        this.savedText = "";
        this.hash = "";
        this.style = null;
        this.listeners = [];
    }

    async load() {
        const response = await fetch(this.url, { cache: "no-store" });
        if (!response.ok) throw new Error("Cannot load " + this.url + ": " + response.status);
        const bytes = await response.arrayBuffer();
        const text = new TextDecoder("utf-8").decode(bytes);
        this.hash = await sha1(bytes);
        this.style = detectStyle(text);
        this.value = JSON.parse(text);
        this.savedText = this.serialize();
        this.loaded = JSON.parse(text);
    }

    serialize() {
        const text = format(this.value, this.style, 0).split("\n").join(this.style.eol);
        return this.style.finalEol ? text + this.style.eol : text;
    }

    isDirty() {
        return this.serialize() !== this.savedText;
    }

    // Calls listener() after each change of the value.
    onChange(listener) {
        this.listeners.push(listener);
    }

    changed() {
        for (const listener of this.listeners) listener();
    }

    // Writes the file through tools/editor_server.py. Throws an Error with status and reason on a failure.
    async save() {
        const text = this.serialize();
        const response = await fetch("api/data/" + this.name, {
            method: "PUT",
            headers: { "Content-Type": "application/json; charset=utf-8", "X-Base-SHA1": this.hash },
            body: text
        });
        let reply = null;
        try {
            reply = await response.json();
        } catch (error) {
            reply = null;
        }
        if (!response.ok || !reply || !reply.hash) {
            const failure = new Error(reply && reply.error ? reply.error : String(response.status));
            failure.status = response.status;
            throw failure;
        }
        this.hash = reply.hash;
        this.savedText = text;
        this.changed();
    }
}

// Reads and writes a value at a dot path, for example "gainPerPoint.growth" or "2.stats.growth".
export function getPath(object, path) {
    let node = object;
    for (const part of path.split(".")) {
        if (node === null || node === undefined) return undefined;
        node = node[part];
    }
    return node;
}

export function setPath(object, path, value) {
    const parts = path.split(".");
    let node = object;
    for (let i = 0; i < parts.length - 1; i++) node = node[parts[i]];
    node[parts[parts.length - 1]] = value;
}
