// The overlay screens: main menu, leader choice, requisition form, help, pause card and end screen.
// Each screen is a DOM tree in #screen over the 3D view. The text comes from data/strings.json.

import { t } from "./strings.js";
import { el, action, field, lines } from "./dom.js";
import { typedName, setTypedName } from "./playerName.js";
import { UPGRADE_STATS } from "../core/campaign.js";
import { fullSizeTicks } from "../core/rules.js";
import { PLAYER_NAME, TIMING } from "./look.js";

export class Screens {
    constructor(root, rules) {
        this.root = root;
        this.rules = rules;
        this.focusTimer = null;
    }

    clear() {
        if (this.focusTimer) clearTimeout(this.focusTimer);
        this.focusTimer = null;
        this.root.replaceChildren();
        this.root.className = "";
    }

    // Shows a screen and gives the keyboard focus to its main action.
    // focusDelay: milliseconds before the focus. A screen that comes in the middle of a fight uses it,
    // so that a late press of SPACE or ENTER starts nothing.
    show(className, children, focusDelay) {
        this.clear();
        this.root.className = className;
        for (const child of children) this.root.appendChild(child);
        this.root.scrollTop = 0;
        const focus = () => {
            this.focusTimer = null;
            const first = this.root.querySelector(".selected") || this.root.querySelector(".act.primary") ||
                this.root.querySelector("button:not([disabled])");
            if (first) first.focus({ preventScroll: true });
        };
        if (focusDelay) this.focusTimer = setTimeout(focus, focusDelay); else focus();
    }

    stamp(text) {
        return el("div", "stamp", text);
    }

    // A card of paper with a title in the display face.
    card(className, title) {
        const card = el("section", "card " + (className || ""));
        if (title) card.appendChild(el("h2", "card-title", title));
        return card;
    }

    mainMenu(handlers) {
        const head = el("header", "masthead");
        head.appendChild(el("h1", "title", t("ui.title")));

        const card = this.card("menu-card");
        card.appendChild(this.stamp(t("ui.menu.stamp")));
        const list = el("nav", "menu-list");
        const items = [
            ["challenger", handlers.challenger],
            ["twoPlayers", handlers.twoPlayers],
            ["aiMatch", handlers.aiMatch],
            ["howToPlay", handlers.howToPlay]
        ];
        for (const [key, handler] of items) {
            const item = action("menu-item", null, handler);
            item.appendChild(el("span", "menu-label", t("ui.menu." + key)));
            item.appendChild(el("span", "menu-note", t("ui.menu." + key + "Note")));
            list.appendChild(item);
        }
        card.appendChild(list);

        const disclaimer = lines("disclaimer", t("ui.menu.disclaimer"));
        this.show("screen-menu", [head, card, disclaimer]);
    }

    // Formats ticks as m:ss.
    duration(ticks) {
        const seconds = Math.round(ticks * this.rules.tickMs / 1000);
        return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }

    percent(part) {
        return t("ui.stats.percent", { value: Math.round(part * 100) });
    }

    // The four values of a button, each with its name. Each screen that shows stats uses these names.
    statsBlock(stats, className) {
        const block = el("dl", "stats " + (className || ""));
        const add = (key, value) => block.append(el("dt", null, t("ui.stats." + key)), el("dd", null, value));
        add("fullTime", this.duration(fullSizeTicks(this.rules, stats)));
        add("maxRadius", String(Math.round(stats.maxRadius)));
        add("reliability", this.percent(stats.reliability));
        add("doomsday", this.percent(stats.doomsdayChance));
        return block;
    }

    leaderCard(player) {
        const card = el("article", "leader-card");
        const photo = el("div", "photo");
        const image = el("img");
        image.src = player.image;
        image.alt = "";
        photo.appendChild(image);
        card.appendChild(photo);
        card.appendChild(el("h3", "leader-name", player.name));
        card.appendChild(lines("leader-text", t("players." + player.id + ".description")));
        card.appendChild(this.statsBlock(player.stats));
        return card;
    }

    // One leader choice. selected: the index that is selected at the start.
    chooseLeader(title, players, selected, nextLabel, onNext, onBack) {
        let current = selected;
        const heading = el("h2", "screen-title", title);
        const row = el("div", "leader-row");
        const cards = players.map((player, index) => {
            const button = action("leader-pick", null, () => {
                current = index;
                cards.forEach((other, i) => other.classList.toggle("selected", i === current));
            });
            button.appendChild(this.leaderCard(player));
            button.appendChild(el("span", "pick-stamp", t("ui.menu.selected")));
            button.classList.toggle("selected", index === current);
            row.appendChild(button);
            return button;
        });
        const bar = el("div", "action-bar");
        bar.appendChild(action("act secondary", t("ui.menu.back"), onBack));
        bar.appendChild(action("act primary", nextLabel, () => onNext(current)));
        this.show("screen-choose", [heading, row, bar]);
    }

    // The requisition form of the Campaign. run: a ChallengerRun. tyrants: the players in run order.
    // defaultName: the name of the player when the name field is empty.
    requisition(run, tyrants, defaultName, about, message, onFight, onBack) {
        const floor = run.snapshot();
        const perSecond = 1000 / this.rules.tickMs;
        const format = {
            growth: (v) => (v * perSecond).toFixed(2),
            reliability: (v) => this.percent(v),
            doomsdayChance: (v) => this.percent(v)
        };

        const card = this.card("form-card", t("ui.challenger.requisition"));
        card.appendChild(this.stamp(t("ui.menu.stamp")));
        card.appendChild(field("form-name", t("ui.challenger.yourName"), typedName(), defaultName,
            PLAYER_NAME.MAX, setTypedName));
        card.appendChild(lines("form-about", about));
        card.appendChild(el("p", "form-message", message));

        const points = el("div", "points");
        const pointsValue = el("span", "led big");
        points.appendChild(el("span", "points-label", t("ui.challenger.pointsLeft")));
        points.appendChild(pointsValue);
        card.appendChild(points);

        const table = el("div", "upgrade-table");
        const rows = UPGRADE_STATS.map((stat) => {
            const name = t("ui.challenger.upgrade." + stat);
            const gain = t("ui.challenger.gain", { value: format[stat](run.config.gainPerPoint[stat]) });
            const row = el("div", "upgrade-row");
            const label = el("div", "upgrade-label");
            label.appendChild(el("span", "upgrade-name", name));
            label.appendChild(el("span", "upgrade-note", t("ui.challenger.upgrade." + stat + "Note")));
            label.appendChild(el("span", "upgrade-gain", gain));
            const value = el("span", "led");
            const pips = el("span", "pips");
            const minus = action("step", "−", () => {
                run.lower(stat, floor);
                refresh();
            });
            minus.setAttribute("aria-label", t("ui.challenger.remove", { name: name }));
            const plus = action("step", "+", () => {
                run.raise(stat);
                refresh();
            });
            plus.setAttribute("aria-label", t("ui.challenger.add", { name: name }));
            row.append(label, value, pips, minus, plus);
            table.appendChild(row);
            return { stat, value, pips, minus, plus };
        });
        card.appendChild(table);
        const fullTime = el("dl", "stats form-stats");
        const fullTimeValue = el("dd");
        fullTime.append(el("dt", null, t("ui.stats.fullTime")), fullTimeValue);
        fullTime.append(el("dt", null, t("ui.stats.maxRadius")), el("dd", null, String(Math.round(run.stats().maxRadius))));
        card.appendChild(fullTime);

        const refresh = () => {
            pointsValue.textContent = String(run.points);
            for (const row of rows) {
                row.value.textContent = format[row.stat](run.value(row.stat));
                row.pips.replaceChildren();
                for (let i = 0; i < run.levels[row.stat]; i++) {
                    row.pips.appendChild(el("i", i < floor[row.stat] ? "pip old" : "pip"));
                }
                row.minus.disabled = !run.canLower(row.stat, floor);
                row.plus.disabled = !run.canRaise(row.stat);
            }
            fullTimeValue.textContent = this.duration(fullSizeTicks(this.rules, run.stats()));
        };
        refresh();

        const ladder = this.card("ladder-card", t("ui.challenger.ladder"));
        const list = el("ol", "ladder");
        tyrants.forEach((tyrant, index) => {
            const beaten = index < run.index;
            const next = index === run.index;
            const item = el("li", "rung" + (beaten ? " beaten" : "") + (next ? " next" : ""));
            const image = el("img");
            image.src = tyrant.image;
            image.alt = "";
            item.appendChild(image);
            const text = el("div", "rung-text");
            text.appendChild(el("span", "rung-name", tyrant.name));
            text.appendChild(el("span", "rung-state", beaten ? t("ui.challenger.beaten") : (next ? t("ui.challenger.next") : "")));
            item.appendChild(text);
            // The form shows the button of the next tyrant, so that the player can compare.
            if (next) item.appendChild(this.statsBlock(tyrant.stats, "rung-stats"));
            list.appendChild(item);
        });
        ladder.appendChild(list);

        const bar = el("div", "action-bar");
        bar.appendChild(action("act secondary", t("ui.menu.mainMenu"), onBack));
        bar.appendChild(action("act primary", t("ui.challenger.fight"), onFight));

        const layout = el("div", "form-layout");
        layout.append(card, ladder);
        this.show("screen-form", [layout, bar]);
    }

    help(onBack) {
        const card = this.card("help-card", t("ui.help.title"));
        card.appendChild(this.stamp(t("ui.menu.stamp")));
        card.appendChild(lines("help-text", t("ui.help.text")));
        const bar = el("div", "action-bar");
        bar.appendChild(action("act primary", t("ui.menu.back"), onBack));
        this.show("screen-help", [card, bar]);
    }

    // The card of a fight that pauses.
    pause(onResume, onMenu) {
        const card = this.card("pause-card", t("ui.pause.title"));
        card.appendChild(el("p", "pause-note", t("ui.pause.note")));
        const bar = el("div", "action-bar");
        bar.appendChild(action("act secondary", t("ui.menu.mainMenu"), onMenu));
        bar.appendChild(action("act primary", t("ui.pause.resume"), onResume));
        card.appendChild(bar);
        this.show("screen-pause", [card], TIMING.END_FOCUS_DELAY);
    }

    // The end of a fight. story: array of { time, tag, text }. actions: array of { label, onClick, primary }.
    endScreen(title, note, story, actions) {
        const head = el("header", "result");
        head.appendChild(el("h2", "result-title", title));
        if (note) head.appendChild(lines("result-note", note));

        const tape = el("div", "teletype");
        const list = el("ol", "tape-lines");
        for (const line of story) {
            const item = el("li", "tape-line");
            item.appendChild(el("span", "tape-time", line.time));
            item.appendChild(el("span", "tape-tag", line.tag));
            item.appendChild(el("span", "tape-text", line.text));
            list.appendChild(item);
        }
        tape.appendChild(list);

        const bar = el("div", "action-bar");
        for (const item of actions) {
            bar.appendChild(action("act " + (item.primary ? "primary" : "secondary"), item.label, item.onClick));
        }
        this.show("screen-end", [head, tape, bar], TIMING.END_FOCUS_DELAY);
        list.scrollTop = list.scrollHeight;
    }
}
