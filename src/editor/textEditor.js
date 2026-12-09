// The editor of the texts: data/strings.json as a key tree with search, a field for each text,
// rows for each list, and the consistency checks.

import { t } from "../view/strings.js";
import { el, action } from "../view/dom.js";
import { checkStrings, walkLeaves } from "./checks.js";
import { getPath } from "./store.js";

function parentKey(key) {
    const index = key.lastIndexOf(".");
    return index < 0 ? "" : key.slice(0, index);
}

function lineCount(text) {
    return String(text).split("\n").length;
}

export class TextEditor {
    // strings, players, challenger: DataFile objects. codeKeys: the literal keys of the code, or null.
    constructor(strings, players, challenger, codeKeys) {
        this.file = strings;
        this.playersFile = players;
        this.challengerFile = challenger;
        this.codeKeys = codeKeys;
        this.selected = "ui";
        this.query = "";
        this.expanded = new Set(["ui", "players"]);
        this.issueBoxes = new Map();
        this.issues = [];
        this.root = null;
    }

    element() {
        if (!this.root) this.build();
        return this.root;
    }

    playerIds() {
        const ids = this.playersFile.value.map((entry) => entry.id);
        ids.push(this.challengerFile.value.id);
        return ids;
    }

    build() {
        this.root = el("div", "texts");
        const side = el("aside", "side");
        this.search = el("input", "search");
        this.search.type = "search";
        this.search.placeholder = t("editor.texts.search");
        this.search.addEventListener("input", () => {
            this.query = this.search.value.trim();
            this.renderContent();
        });
        side.appendChild(this.search);
        this.tree = el("div", "tree");
        side.appendChild(this.tree);
        this.root.appendChild(side);

        const main = el("section", "pane");
        this.checksBox = el("details", "checks");
        main.appendChild(this.checksBox);
        this.content = el("div", "content");
        main.appendChild(this.content);
        this.root.appendChild(main);

        this.runChecks();
        this.renderTree();
        this.renderContent();
    }

    // ---- Checks ----

    runChecks() {
        this.issues = checkStrings(this.file.value, this.file.loaded, this.codeKeys, this.playerIds());
        this.renderChecks();
        this.renderIssueBoxes();
    }

    issueText(issue) {
        if (issue.kind === "missing") return t("editor.check.missing." + issue.params.source);
        if (issue.kind === "empty") return t("editor.check.empty");
        return t("editor.check.placeholders", issue.params);
    }

    renderChecks() {
        const box = this.checksBox;
        const open = box.open || this.issues.length > 0;
        box.replaceChildren();
        box.open = open;
        const count = this.issues.length;
        box.appendChild(el("summary", count ? "checks-title bad" : "checks-title",
            count ? t("editor.texts.issues", { count: count }) : t("editor.texts.noIssues")));
        if (!this.codeKeys) box.appendChild(el("p", "note", t("editor.check.noCodeKeys")));
        const listBox = el("ul", "issue-list");
        for (const issue of this.issues) {
            const item = el("li", "issue " + issue.kind);
            item.appendChild(action("link", issue.key, () => this.reveal(issue.key)));
            item.appendChild(el("span", null, " " + this.issueText(issue)));
            if (issue.kind === "missing") {
                item.appendChild(action("small", t("editor.texts.addKey"), () => this.addKey(issue.key)));
            }
            listBox.appendChild(item);
        }
        box.appendChild(listBox);
    }

    renderIssueBoxes() {
        for (const box of this.issueBoxes.values()) box.replaceChildren();
        for (const issue of this.issues) {
            const box = this.issueBoxes.get(issue.key);
            if (box) box.appendChild(el("p", "issue " + issue.kind, this.issueText(issue)));
        }
    }

    // Adds a missing key: a list when another player has a list under this name, else an empty text.
    addKey(key) {
        const parts = key.split(".");
        let sample = "";
        if (parts[0] === "players" && parts.length === 3) {
            for (const id of this.playerIds()) {
                const other = getPath(this.file.value, "players." + id + "." + parts[2]);
                if (other !== undefined) {
                    sample = Array.isArray(other) ? [] : "";
                    break;
                }
            }
        }
        let node = this.file.value;
        for (let i = 0; i < parts.length - 1; i++) {
            if (node[parts[i]] === null || typeof node[parts[i]] !== "object") node[parts[i]] = {};
            node = node[parts[i]];
        }
        node[parts[parts.length - 1]] = sample;
        this.changed();
        this.renderTree();
        this.reveal(key);
    }

    // Shows the field of a key and scrolls to it.
    reveal(key) {
        let target = key;
        while (target && getPath(this.file.value, target) === undefined) target = parentKey(target);
        if (!target) target = Object.keys(this.file.value)[0];
        // A row of a list shows in the field of its list.
        const leaf = Array.isArray(getPath(this.file.value, parentKey(target))) ? parentKey(target) : target;
        const node = getPath(this.file.value, leaf);
        const isGroup = node !== null && typeof node === "object" && !Array.isArray(node);
        this.selected = isGroup ? leaf : (parentKey(leaf) || leaf);
        this.query = "";
        this.search.value = "";
        for (let key2 = this.selected; key2; key2 = parentKey(key2)) this.expanded.add(key2);
        this.renderTree();
        this.renderContent();
        const field = this.content.querySelector("[data-key=\"" + CSS.escape(target) + "\"]");
        if (field) {
            field.scrollIntoView({ block: "center" });
            field.classList.add("flash");
            const input = field.querySelector("textarea");
            if (input) input.focus();
        }
    }

    changed() {
        this.runChecks();
        this.file.changed();
    }

    // ---- Tree ----

    countIssues(prefix) {
        return this.issues.filter((issue) => issue.key === prefix || issue.key.startsWith(prefix + ".")).length;
    }

    renderTree() {
        this.tree.replaceChildren(this.treeNode(this.file.value, ""));
    }

    treeNode(node, prefix) {
        const listBox = el("ul", "tree-list");
        for (const name of Object.keys(node)) {
            const key = prefix ? prefix + "." + name : name;
            const value = node[name];
            const item = el("li");
            const row = el("div", "tree-row" + (key === this.selected ? " selected" : ""));
            const isGroup = value !== null && typeof value === "object" && !Array.isArray(value);
            if (isGroup) {
                const open = this.expanded.has(key);
                row.appendChild(action("toggle", open ? "▾" : "▸", () => {
                    if (open) this.expanded.delete(key);
                    else this.expanded.add(key);
                    this.renderTree();
                }));
            } else {
                row.appendChild(el("span", "toggle-space"));
            }
            row.appendChild(action("tree-name" + (isGroup ? "" : " leaf"), name, () => {
                this.selected = key;
                this.query = "";
                this.search.value = "";
                if (isGroup) this.expanded.add(key);
                this.renderTree();
                this.renderContent();
            }));
            const count = this.countIssues(key);
            if (count > 0) row.appendChild(el("span", "badge", String(count)));
            item.appendChild(row);
            if (isGroup && this.expanded.has(key)) item.appendChild(this.treeNode(value, key));
            listBox.appendChild(item);
        }
        return listBox;
    }

    // ---- Fields ----

    leaves() {
        const found = [];
        if (this.query) {
            const query = this.query.toLowerCase();
            walkLeaves(this.file.value, "", (key, value) => {
                const text = Array.isArray(value) ? value.join("\n") : value;
                if (key.toLowerCase().includes(query) || text.toLowerCase().includes(query)) found.push(key);
            });
            return found;
        }
        const node = getPath(this.file.value, this.selected);
        walkLeaves(node, this.selected, (key) => found.push(key));
        return found;
    }

    renderContent() {
        this.issueBoxes.clear();
        const keys = this.leaves();
        const children = [];
        if (this.query) {
            children.push(el("p", "result-count", keys.length
                ? t("editor.texts.results", { count: keys.length, query: this.query })
                : t("editor.texts.noResults", { query: this.query })));
        } else {
            children.push(el("h2", "pane-title", this.selected));
        }
        for (const key of keys) children.push(this.field(key));
        this.content.replaceChildren(...children);
        this.renderIssueBoxes();
    }

    issueBox(key) {
        const box = el("div", "issues");
        this.issueBoxes.set(key, box);
        return box;
    }

    field(key) {
        const value = getPath(this.file.value, key);
        const block = el("div", "field");
        block.dataset.key = key;
        block.appendChild(el("div", "field-key", key));
        if (Array.isArray(value)) {
            block.appendChild(el("div", "field-note", t("editor.texts.rows", { count: value.length })));
            block.appendChild(this.rowList(key, value));
        } else {
            block.appendChild(this.textBox(value, (text) => {
                this.setText(key, text);
            }));
        }
        block.appendChild(this.issueBox(key));
        return block;
    }

    textBox(value, onInput) {
        const box = el("textarea", "text");
        box.value = value;
        box.rows = lineCount(value);
        box.spellcheck = true;
        box.addEventListener("input", () => {
            box.rows = lineCount(box.value);
            onInput(box.value);
        });
        return box;
    }

    setText(key, text) {
        const parent = getPath(this.file.value, parentKey(key));
        parent[key.slice(key.lastIndexOf(".") + 1)] = text;
        this.changed();
        this.renderTree();
    }

    rowList(key, rows) {
        const listBox = el("ol", "rows");
        rows.forEach((text, index) => {
            const row = el("li", "row");
            row.dataset.key = key + "." + index;
            const cell = el("div", "row-text");
            cell.appendChild(this.textBox(text, (value) => {
                rows[index] = value;
                this.changed();
                this.renderTree();
            }));
            cell.appendChild(this.issueBox(key + "." + index));
            row.appendChild(cell);
            const tools = el("div", "row-tools");
            const up = action("small", t("editor.texts.moveUp"), () => this.moveRow(rows, index, -1));
            up.disabled = index === 0;
            const down = action("small", t("editor.texts.moveDown"), () => this.moveRow(rows, index, 1));
            down.disabled = index === rows.length - 1;
            tools.appendChild(up);
            tools.appendChild(down);
            tools.appendChild(action("small danger", t("editor.texts.removeRow"), () => {
                rows.splice(index, 1);
                this.rowsChanged();
            }));
            row.appendChild(tools);
            listBox.appendChild(row);
        });
        const wrap = el("div", "row-block");
        wrap.appendChild(listBox);
        wrap.appendChild(action("small", t("editor.texts.addRow"), () => {
            rows.push("");
            this.rowsChanged();
            const boxes = wrap.ownerDocument.querySelectorAll("[data-key=\"" + CSS.escape(key + "." + (rows.length - 1)) + "\"] textarea");
            if (boxes.length) boxes[0].focus();
        }));
        return wrap;
    }

    moveRow(rows, index, step) {
        const [item] = rows.splice(index, 1);
        rows.splice(index + step, 0, item);
        this.rowsChanged();
    }

    rowsChanged() {
        this.changed();
        this.renderTree();
        const scroll = this.content.parentElement.scrollTop;
        this.renderContent();
        this.content.parentElement.scrollTop = scroll;
    }
}
