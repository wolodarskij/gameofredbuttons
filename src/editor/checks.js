// Consistency checks of the string table. Each check gives { key, kind, params } items.
// kind is one of: missing, empty, placeholders.

const PLACEHOLDER = /\{([A-Za-z0-9_]+)\}/g;

export function placeholders(text) {
    const names = new Set();
    for (const match of String(text).matchAll(PLACEHOLDER)) names.add(match[1]);
    return names;
}

function sameSet(a, b) {
    if (a.size !== b.size) return false;
    for (const item of a) if (!b.has(item)) return false;
    return true;
}

function list(set) {
    return Array.from(set).sort().map((name) => "{" + name + "}").join(" ") || "-";
}

function lookup(table, key) {
    let node = table;
    for (const part of key.split(".")) {
        if (node === null || typeof node !== "object" || !(part in node)) return undefined;
        node = node[part];
    }
    return node;
}

// Calls visit(key, value) for each string and each string list of the table.
export function walkLeaves(node, prefix, visit) {
    if (typeof node === "string" || Array.isArray(node)) {
        visit(prefix, node);
        return;
    }
    if (node && typeof node === "object") {
        for (const name of Object.keys(node)) walkLeaves(node[name], prefix ? prefix + "." + name : name, visit);
    }
}

// table: the edited string table. original: the table as loaded.
// codeKeys: the literal keys of the code, or null. playerIds: the leaders and the challenger.
export function checkStrings(table, original, codeKeys, playerIds) {
    const issues = [];

    for (const key of codeKeys || []) {
        if (lookup(table, key) === undefined) issues.push({ key: key, kind: "missing", params: { source: "code" } });
    }

    // Each player has every key that another player has.
    const players = table.players || {};
    const expected = new Set();
    for (const id of playerIds) {
        for (const name of Object.keys(players[id] || {})) expected.add(name);
    }
    for (const id of playerIds) {
        for (const name of expected) {
            if (!players[id] || !(name in players[id])) {
                issues.push({ key: "players." + id + "." + name, kind: "missing", params: { source: "players" } });
            }
        }
    }

    walkLeaves(table, "", (key, value) => {
        const before = lookup(original, key);
        if (typeof value === "string") {
            if (value.trim() === "") issues.push({ key: key, kind: "empty", params: {} });
            if (typeof before === "string") {
                const now = placeholders(value);
                const was = placeholders(before);
                if (!sameSet(now, was)) {
                    issues.push({ key: key, kind: "placeholders", params: { now: list(now), was: list(was) } });
                }
            }
            return;
        }
        // A list: each row is not empty and uses only the placeholders of the loaded list.
        const allowed = new Set();
        if (Array.isArray(before)) for (const item of before) for (const name of placeholders(item)) allowed.add(name);
        value.forEach((item, index) => {
            const rowKey = key + "." + index;
            if (String(item).trim() === "") issues.push({ key: rowKey, kind: "empty", params: {} });
            const now = placeholders(item);
            const extra = new Set(Array.from(now).filter((name) => !allowed.has(name)));
            if (extra.size > 0) {
                issues.push({ key: rowKey, kind: "placeholders", params: { now: list(now), was: list(allowed) } });
            }
        });
    });
    return issues;
}
