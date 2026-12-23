// String table. All user-visible text comes from data/strings.json.

const Strings = {
    data: null,
    missing: new Set(),

    async load(url) {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Cannot load " + url + ": " + response.status);
        }
        this.data = await response.json();
    },

    get(key) {
        let node = this.data;
        for (const part of key.split(".")) {
            if (node === null || node === undefined || !(part in node)) {
                if (!this.missing.has(key)) {
                    this.missing.add(key);
                    console.warn("Missing string: " + key);
                }
                return key;
            }
            node = node[part];
        }
        return node;
    }
};

// Returns the text for a key. Replaces {placeholders} with the values in params.
function t(key, params) {
    let text = Strings.get(key);
    if (typeof text !== "string") {
        return text;
    }
    if (params) {
        // One pass, so that a placeholder in a value, such as a typed name, stays as it is.
        text = text.replace(/\{(\w+)\}/g, (match, name) => Object.hasOwn(params, name) ? params[name] : match);
    }
    return text;
}
