// The overlay screens: main menu, leader choice, requisition form, help and end screen.
// Each screen is a DOM tree in #screen over the 3D view. The text comes from data/strings.json.

import { t } from "./strings.js";
import { el, action, lines } from "./dom.js";
import { UPGRADE_STATS } from "../core/campaign.js";
import { fullSizeTicks } from "../core/rules.js";

export class Screens {
    constructor(root, rules) {
        this.root = root;
        this.rules = rules;
    }

    clear() {
        this.root.replaceChildren();
        this.root.className = "";
    }

    show(className, ...children) {
        this.clear();
        this.root.className = className;
        for (const child of children) this.root.appendChild(child);
        const first = this.root.querySelector(".act.primary") || this.root.querySelector("button:not([disabled])");
        if (first) first.focus({ preventScroll: true });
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
        head.appendChild(el("p", "subtitle", t("ui.subtitle")));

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
        this.show("screen-menu", head, card, disclaimer);
    }

    // Formats ticks as m:ss.
    duration(ticks) {
        const seconds = Math.round(ticks * this.rules.tickMs / 1000);
        return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }

    statsText(stats) {
        return t("ui.menu.stats", {
            maxRadius: stats.maxRadius,
            fullTime: this.duration(fullSizeTicks(this.rules, stats)),
            reliability: Math.round(stats.reliability * 100),
            doomsday: Math.round(stats.doomsdayChance * 100)
        });
    }

    leaderCard(player, extraClass) {
        const card = el("article", "leader-card " + (extraClass || ""));
        const photo = el("div", "photo");
        const image = el("img");
        image.src = player.image;
        image.alt = "";
        photo.appendChild(image);
        card.appendChild(photo);
        card.appendChild(el("h3", "leader-name", player.name));
        card.appendChild(lines("leader-text", t("players." + player.id + ".description")));
        card.appendChild(lines("leader-stats", this.statsText(player.stats)));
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
        this.show("screen-choose", heading, row, bar);
        cards[current].focus({ preventScroll: true });
    }

    // The requisition form of The Challenger. run: a ChallengerRun. tyrants: the players in run order.
    requisition(run, tyrants, message, onFight, onBack) {
        const floor = run.snapshot();
        const card = this.card("form-card", t("ui.challenger.requisition"));
        card.appendChild(this.stamp(t("ui.menu.stamp")));
        card.appendChild(el("p", "form-message", message));

        const points = el("div", "points");
        const pointsValue = el("span", "led big");
        points.appendChild(el("span", "points-label", t("ui.challenger.pointsLeft")));
        points.appendChild(pointsValue);
        card.appendChild(points);

        const table = el("div", "upgrade-table");
        const rows = UPGRADE_STATS.map((stat) => {
            const name = t("ui.challenger.upgrade." + stat);
            const row = el("div", "upgrade-row");
            const label = el("div", "upgrade-label");
            label.appendChild(el("span", "upgrade-name", name));
            label.appendChild(el("span", "upgrade-note", t("ui.challenger.upgrade." + stat + "Note")));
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
        const statsLine = lines("leader-stats form-stats", "");
        card.appendChild(statsLine);

        const format = {
            growth: (v) => v.toFixed(3),
            maxRadius: (v) => String(Math.round(v)),
            reliability: (v) => Math.round(v * 100) + "%",
            doomsdayChance: (v) => Math.round(v * 100) + "%"
        };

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
            const fresh = lines("leader-stats form-stats", this.statsText(run.stats()));
            statsLine.replaceChildren(...fresh.childNodes);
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
            list.appendChild(item);
        });
        ladder.appendChild(list);

        const bar = el("div", "action-bar");
        bar.appendChild(action("act secondary", t("ui.menu.mainMenu"), onBack));
        bar.appendChild(action("act primary", t("ui.challenger.fight"), onFight));

        const layout = el("div", "form-layout");
        layout.append(card, ladder);
        this.show("screen-form", layout, bar);
    }

    help(onBack) {
        const card = this.card("help-card", t("ui.help.title"));
        card.appendChild(this.stamp(t("ui.menu.stamp")));
        card.appendChild(lines("help-text", t("ui.help.text")));
        const bar = el("div", "action-bar");
        bar.appendChild(action("act primary", t("ui.menu.back"), onBack));
        this.show("screen-help", card, bar);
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
        this.show("screen-end", head, tape, bar);
        list.scrollTop = list.scrollHeight;
    }
}
