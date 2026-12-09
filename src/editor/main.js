// Entry point of editor.html: the editors of the texts and of the gameplay rules.
// The editors load the data files of the game, and tools/editor_server.py writes them on Save.

import { loadStrings, t } from "../view/strings.js";
import { el, action } from "../view/dom.js";
import { DataFile } from "./store.js";
import { TextEditor } from "./textEditor.js";
import { RulesEditor } from "./rulesEditor.js";

const GAME_PAGE = "index.html";
const SCHEMA_URL = "data/editor.json";
const CODE_KEYS_URL = "api/code-keys";
const NAMES = { strings: "strings.json", rules: "rules.json", players: "players.json", challenger: "challenger.json" };

async function loadJson(url) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("Cannot load " + url + ": " + response.status);
    return response.json();
}

// The literal string keys of the code. Only tools/editor_server.py gives them.
async function loadCodeKeys() {
    try {
        const reply = await loadJson(CODE_KEYS_URL);
        return Array.isArray(reply.keys) ? reply.keys : null;
    } catch (error) {
        return null;
    }
}

class EditorApp {
    constructor(files, schema, codeKeys) {
        this.files = files;
        this.list = Object.values(files);
        this.root = document.getElementById("editor");
        this.status = el("p", "status");
        this.textEditor = new TextEditor(files.strings, files.players, files.challenger, codeKeys);
        this.rulesEditor = new RulesEditor(files.rules, files.players, files.challenger, schema, files.strings);
        this.tabs = { texts: this.textEditor, rules: this.rulesEditor };
        this.build();
        for (const file of this.list) file.onChange(() => this.update());
        window.addEventListener("beforeunload", (event) => {
            if (this.dirtyFiles().length > 0) event.preventDefault();
        });
        this.show("texts");
        this.update();
    }

    build() {
        const header = el("header", "bar");
        header.appendChild(el("h1", "bar-title", t("editor.title")));
        const tabs = el("nav", "tabs");
        this.tabButtons = {};
        for (const name of Object.keys(this.tabs)) {
            const button = action("tab", t("editor.tab." + name), () => this.show(name));
            this.tabButtons[name] = button;
            tabs.appendChild(button);
        }
        header.appendChild(tabs);
        header.appendChild(this.status);
        this.saveButton = action("primary", t("editor.save"), () => this.saveAll());
        header.appendChild(this.saveButton);
        header.appendChild(action("secondary", t("editor.playTest"), () => this.playTest()));
        this.root.appendChild(header);

        this.body = el("main", "body");
        this.root.appendChild(this.body);
    }

    show(name) {
        this.current = name;
        for (const [key, button] of Object.entries(this.tabButtons)) button.classList.toggle("active", key === name);
        this.body.replaceChildren(this.tabs[name].element());
    }

    dirtyFiles() {
        return this.list.filter((file) => file.isDirty());
    }

    update() {
        const dirty = this.dirtyFiles();
        const invalid = this.rulesEditor.invalidCount();
        this.saveButton.disabled = dirty.length === 0 || invalid > 0 || this.busy;
        if (this.message) {
            this.status.textContent = this.message;
            this.status.className = "status error";
        } else if (invalid > 0) {
            this.status.textContent = t("editor.invalid", { count: invalid });
            this.status.className = "status error";
        } else if (dirty.length > 0) {
            this.status.textContent = t("editor.unsaved", { files: dirty.map((file) => file.name).join(", ") });
            this.status.className = "status dirty";
        } else {
            this.status.textContent = t("editor.saved");
            this.status.className = "status";
        }
    }

    // Saves each changed file. Returns true when every file is saved.
    async saveAll() {
        if (this.rulesEditor.invalidCount() > 0) return false;
        this.busy = true;
        this.message = null;
        this.update();
        let done = true;
        for (const file of this.dirtyFiles()) {
            try {
                await file.save();
            } catch (error) {
                done = false;
                if (error.status === 409) {
                    this.message = t("editor.conflict", { file: file.name });
                } else if (error.status === 501 || error.status === 404 || error.status === 405) {
                    this.message = t("editor.noServer");
                } else {
                    this.message = t("editor.saveFailed", { file: file.name, reason: error.message });
                }
                break;
            }
        }
        this.busy = false;
        this.update();
        return done;
    }

    // Opens the game in a new tab. The game reads the files on the disk, thus unsaved changes need a save first.
    async playTest() {
        if (this.dirtyFiles().length === 0 || !window.confirm(t("editor.confirmSave"))) {
            window.open(GAME_PAGE, "_blank");
            return;
        }
        // The tab opens before the save, while the click still permits a new tab.
        const tab = window.open("", "_blank");
        const saved = await this.saveAll();
        if (!tab) return;
        if (saved) tab.location.href = GAME_PAGE;
        else tab.close();
    }
}

async function start() {
    let files;
    let schema;
    let codeKeys;
    try {
        await loadStrings("data/" + NAMES.strings);
        files = {};
        for (const [key, name] of Object.entries(NAMES)) files[key] = new DataFile(name);
        await Promise.all(Object.values(files).map((file) => file.load()));
        schema = await loadJson(SCHEMA_URL);
        codeKeys = await loadCodeKeys();
    } catch (error) {
        console.error(error);
        // The string table did not load, so this is the one text that lives in code.
        const message = document.createElement("p");
        message.id = "error";
        message.textContent = "Could not load game data. Start tools/editor_server.py and open http://127.0.0.1:8000/editor.html.";
        document.body.appendChild(message);
        return;
    }
    window.editor = new EditorApp(files, schema, codeKeys);
}

start();
