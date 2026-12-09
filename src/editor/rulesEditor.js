// The editor of the gameplay rules: data/rules.json, the stats in data/players.json and
// data/challenger.json. Each value has a field with its description, unit and allowed range.
// data/editor.json gives the fields and the ranges.

import { t } from "../view/strings.js";
import { el, action } from "../view/dom.js";
import { getPath, setPath } from "./store.js";

function joinPath(prefix, name) {
    return prefix ? prefix + "." + name : name;
}

export class RulesEditor {
    // rules, players, challenger, strings: DataFile objects. schema: the object of data/editor.json.
    constructor(rules, players, challenger, schema, strings) {
        this.rules = rules;
        this.players = players;
        this.challenger = challenger;
        this.schema = schema;
        this.strings = strings;
        this.inputErrors = new Map();
        this.ruleErrors = new Map();
        this.errorBoxes = new Map();
        this.inputs = new Map();
        this.root = null;
    }

    element() {
        if (!this.root) this.build();
        return this.root;
    }

    invalidCount() {
        const ids = new Set([...this.inputErrors.keys(), ...this.ruleErrors.keys()]);
        return ids.size;
    }

    // ---- Layout ----

    build() {
        this.root = el("div", "rules");
        this.root.appendChild(this.fileSection("rules", this.rules, this.schema.files.rules));
        this.root.appendChild(this.playersSection());
        this.root.appendChild(this.fileSection("challenger", this.challenger, this.schema.files.challenger));
        this.checkRules();
    }

    sectionHead(fileKey, file) {
        const head = el("header", "section-head");
        head.appendChild(el("h2", null, t("editor.rules.file." + fileKey)));
        head.appendChild(el("code", "file-name", file.url));
        return head;
    }

    fileSection(fileKey, file, fields) {
        const section = el("section", "card-section");
        section.appendChild(this.sectionHead(fileKey, file));
        const card = el("div", "card");
        for (const spec of fields) {
            if (spec.type === "stats") card.appendChild(this.statsGroup(file, spec.path, t("editor.field." + fileKey + "." + spec.path)));
            else if (spec.type === "stages") card.appendChild(this.stagesField(file, spec, t("editor.field." + fileKey + "." + spec.path)));
            else if (spec.type === "order") card.appendChild(this.orderField(file, spec, t("editor.field." + fileKey + "." + spec.path)));
            else card.appendChild(this.numberField(file, spec.path, spec, t("editor.field." + fileKey + "." + spec.path)));
        }
        section.appendChild(card);
        return section;
    }

    playersSection() {
        const section = el("section", "card-section");
        section.appendChild(this.sectionHead("players", this.players));
        const grid = el("div", "card-grid");
        this.players.value.forEach((entry, index) => {
            const card = el("div", "card");
            const name = getPath(this.strings.value, "players." + entry.id + ".name");
            card.appendChild(el("h3", "card-title", typeof name === "string" ? name : entry.id));
            card.appendChild(el("p", "card-note", t("editor.rules.leaderInfo", { id: entry.id, country: entry.country, image: entry.image })));
            card.appendChild(this.statsFields(this.players, index + ".stats", Object.keys(this.schema.stats)));
            grid.appendChild(card);
        });
        section.appendChild(grid);
        return section;
    }

    // A group of stats. It shows the stats that the object has, in the order of data/editor.json.
    statsGroup(file, path, description) {
        const group = el("div", "group");
        group.appendChild(el("div", "group-name", path));
        group.appendChild(el("p", "description", description));
        const object = getPath(file.value, path) || {};
        const names = Object.keys(this.schema.stats).filter((name) => name in object);
        group.appendChild(this.statsFields(file, path, names));
        return group;
    }

    statsFields(file, path, names) {
        const box = el("div", "fields");
        for (const name of names) {
            box.appendChild(this.numberField(file, joinPath(path, name), this.schema.stats[name], t("editor.stat." + name), name));
        }
        return box;
    }

    fieldId(file, path) {
        return file.name + ":" + path;
    }

    errorBox(id) {
        const box = el("p", "error");
        this.errorBoxes.set(id, box);
        return box;
    }

    rangeText(spec) {
        const range = t("editor.rules.range", { min: spec.min, max: spec.max });
        return spec.unit ? range + " " + t("editor.unit." + spec.unit) : range;
    }

    numberInput(spec, value, onValue) {
        const input = el("input", "number");
        input.type = "number";
        input.min = spec.min;
        input.max = spec.max;
        input.step = spec.step;
        input.value = value;
        input.addEventListener("input", () => onValue(input));
        return input;
    }

    // Reads an input. Returns the number, or null and an error text.
    readNumber(input, spec) {
        const text = input.value.trim();
        const value = Number(text);
        if (text === "" || !Number.isFinite(value)) return { error: t("editor.rules.notNumber") };
        if (spec.type === "int" && !Number.isInteger(value)) return { error: t("editor.rules.notInt") };
        if (value < spec.min || value > spec.max) return { error: t("editor.rules.outOfRange", { min: spec.min, max: spec.max }) };
        return { value: value };
    }

    numberField(file, path, spec, description, label) {
        const id = this.fieldId(file, path);
        const row = el("div", "field-row");
        row.dataset.id = id;
        const name = el("label", "field-name", label || path);
        const input = this.numberInput(spec, getPath(file.value, path), (box) => {
            const result = this.readNumber(box, spec);
            if (result.error) {
                this.inputErrors.set(id, result.error);
            } else {
                this.inputErrors.delete(id);
                setPath(file.value, path, result.value);
            }
            this.checkRules();
            file.changed();
        });
        input.id = "rule-" + id.replace(/[^A-Za-z0-9]/g, "-");
        name.htmlFor = input.id;
        this.inputs.set(id, [input]);
        row.appendChild(name);
        const control = el("div", "control");
        control.appendChild(input);
        control.appendChild(el("span", "range", this.rangeText(spec)));
        row.appendChild(control);
        row.appendChild(el("p", "description", description));
        row.appendChild(this.errorBox(id));
        return row;
    }

    // The start of each growth stage. The number of stages is fixed: the 3D button has one look per stage.
    stagesField(file, spec, description) {
        const id = this.fieldId(file, spec.path);
        const group = el("div", "group");
        group.appendChild(el("div", "group-name", spec.path));
        group.appendChild(el("p", "description", description));
        const values = getPath(file.value, spec.path);
        const names = getPath(this.strings.value, "ui.stages") || [];
        const box = el("div", "fields stages");
        const bad = new Set();
        values.forEach((value, index) => {
            const row = el("div", "field-row");
            const label = el("label", "field-name", t("editor.rules.stage", { n: index, name: names[index] || "" }));
            const input = this.numberInput(spec, value, (box2) => {
                const result = this.readNumber(box2, spec);
                box2.classList.toggle("invalid", Boolean(result.error));
                if (result.error) {
                    bad.add(index);
                    this.inputErrors.set(id, result.error);
                } else {
                    bad.delete(index);
                    values[index] = result.value;
                    if (bad.size === 0) this.inputErrors.delete(id);
                }
                this.checkRules();
                file.changed();
            });
            input.id = "rule-stage-" + index;
            label.htmlFor = input.id;
            row.appendChild(label);
            const control = el("div", "control");
            control.appendChild(input);
            control.appendChild(el("span", "range", this.rangeText(spec)));
            row.appendChild(control);
            box.appendChild(row);
        });
        // The inputs of the stages mark their own range errors. The order error marks the group.
        group.appendChild(box);
        group.appendChild(this.errorBox(id));
        return group;
    }

    // The order of the tyrants: one row with a leader choice for each fight.
    orderField(file, spec, description) {
        const id = this.fieldId(file, spec.path);
        const group = el("div", "group");
        group.appendChild(el("div", "group-name", spec.path));
        group.appendChild(el("p", "description", description));
        const rowsBox = el("ol", "order");
        group.appendChild(rowsBox);
        const order = getPath(file.value, spec.path);
        const render = () => {
            rowsBox.replaceChildren();
            order.forEach((leader, index) => {
                const row = el("li", "order-row");
                const select = el("select", "leader");
                for (const entry of this.players.value) {
                    const name = getPath(this.strings.value, "players." + entry.id + ".name");
                    const option = el("option", null, (typeof name === "string" ? name : entry.id) + " (" + entry.id + ")");
                    option.value = entry.id;
                    select.appendChild(option);
                }
                select.value = leader;
                select.addEventListener("change", () => {
                    order[index] = select.value;
                    changed();
                });
                row.appendChild(select);
                const up = action("small", t("editor.texts.moveUp"), () => move(index, -1));
                up.disabled = index === 0;
                const down = action("small", t("editor.texts.moveDown"), () => move(index, 1));
                down.disabled = index === order.length - 1;
                row.appendChild(up);
                row.appendChild(down);
                row.appendChild(action("small danger", t("editor.texts.removeRow"), () => {
                    order.splice(index, 1);
                    changed(true);
                }));
                rowsBox.appendChild(row);
            });
        };
        const changed = (again) => {
            if (again) render();
            this.checkRules();
            file.changed();
        };
        const move = (index, step) => {
            const [item] = order.splice(index, 1);
            order.splice(index + step, 0, item);
            changed(true);
        };
        render();
        group.appendChild(action("small", t("editor.rules.addLeader"), () => {
            const free = this.players.value.find((entry) => !order.includes(entry.id));
            order.push(free ? free.id : this.players.value[0].id);
            changed(true);
        }));
        group.appendChild(this.errorBox(id));
        return group;
    }

    // ---- Rules that join several values ----

    checkRules() {
        this.ruleErrors.clear();
        const minRadius = this.rules.value.minRadius;
        const maxPaths = [
            [this.rules, "defaultStats.maxRadius"],
            [this.challenger, "startStats.maxRadius"]
        ];
        this.players.value.forEach((entry, index) => maxPaths.push([this.players, index + ".stats.maxRadius"]));
        for (const [file, path] of maxPaths) {
            const value = getPath(file.value, path);
            if (typeof value === "number" && value <= minRadius) {
                this.ruleErrors.set(this.fieldId(file, path), t("editor.rules.maxBelowMin", { min: minRadius }));
            }
        }

        const stages = this.rules.value.stages;
        const ordered = stages[0] === 0 && stages.every((value, index) => index === 0 || value > stages[index - 1]);
        if (!ordered) this.ruleErrors.set(this.fieldId(this.rules, "stages"), t("editor.rules.stagesOrder"));

        const order = this.challenger.value.order;
        const orderId = this.fieldId(this.challenger, "order");
        const known = new Set(this.players.value.map((entry) => entry.id));
        if (order.length === 0) this.ruleErrors.set(orderId, t("editor.rules.orderEmpty"));
        else if (new Set(order).size !== order.length) this.ruleErrors.set(orderId, t("editor.rules.orderDuplicate"));
        else if (!order.every((leader) => known.has(leader))) this.ruleErrors.set(orderId, t("editor.rules.orderUnknown"));

        this.showErrors();
    }

    showErrors() {
        for (const [id, box] of this.errorBoxes) {
            const text = this.inputErrors.get(id) || this.ruleErrors.get(id) || "";
            box.textContent = text;
            for (const input of this.inputs.get(id) || []) input.classList.toggle("invalid", text !== "");
            const row = box.parentElement;
            if (row) row.classList.toggle("has-error", text !== "");
        }
    }
}
