// String table. All user-visible text comes from data/strings.json.

const table = { data: null, missing: new Set() };

export async function loadStrings(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Cannot load " + url + ": " + response.status);
    table.data = await response.json();
}

// Returns the raw value of a key: a string, an array or an object.
export function lookup(key) {
    let node = table.data;
    for (const part of key.split(".")) {
        if (node === null || node === undefined || !(part in node)) {
            if (!table.missing.has(key)) {
                table.missing.add(key);
                console.warn("Missing string: " + key);
            }
            return key;
        }
        node = node[part];
    }
    return node;
}

// Returns the text for a key. Replaces {placeholders} with the values in params.
export function t(key, params) {
    let text = lookup(key);
    if (typeof text !== "string") return text;
    if (params) {
        // One pass, so that a placeholder in a value, such as a typed name, stays as it is.
        text = text.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(params, name) ? params[name] : match);
    }
    return text;
}
