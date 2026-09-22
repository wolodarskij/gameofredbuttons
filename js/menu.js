// Main menu, player selection and help screen.

class Menu {
    constructor(gameManager, players) {
        this.gameManager = gameManager;
        this.paper = gameManager.paper;
        this.initMenu(players);
    }

    initMenu(players) {
        const gm = this.gameManager;
        const x = LAYOUT.CENTER_X;
        gm.game = false;
        this.selectedPlayer = 0;
        this.selectedPlayer2 = 0;
        // null means a random opponent. GameManager.initGame makes the choice.
        this.selectedOpponent = null;

        // Main menu: hero button, title, entries, disclaimer.
        let y = LAYOUT.MENU_FIRST_Y;
        const next = () => { const current = y; y += LAYOUT.MENU_STEP; return current; };
        this.startMenu = {
            hero: this.makeHero(x, LAYOUT.HERO_Y, LAYOUT.HERO_RADIUS),
            title: new TextLabel(this.paper, x, LAYOUT.MENU_TITLE_Y, t("ui.title"), TEXT_SIZE.TITLE),
            onePlayerMode: this.button(x, next(), t("ui.menu.onePlayer"), () => this.goTo(this.startMenu, this.choosePlayerMenu)),
            twoPlayerMode: this.button(x, next(), t("ui.menu.twoPlayers"), () => this.goTo(this.startMenu, this.choosePlayer1Menu)),
            aiMatch: this.button(x, next(), t("ui.menu.aiMatch"), () => gm.initGame(GAME_MODE.AI_MATCH, Math.floor(Math.random() * players.length))),
            help: this.button(x, next(), t("ui.menu.howToPlay"), () => this.goTo(this.startMenu, this.helpMenu)),
            disclaimer: new TextLabel(this.paper, x, LAYOUT.DISCLAIMER_Y, t("ui.menu.disclaimer"), TEXT_SIZE.SMALL).asBody()
        };

        const roster = this.rosterChoices(players);
        // The opponent list has one more choice: a random leader. It is the default.
        const opponents = roster.concat([this.randomChoice()]);

        // One player: choose your leader, then the opponent.
        this.choosePlayerMenu = this.makeChooseScreen(roster, t("ui.menu.choosePlayer"), t("ui.menu.next"), 0,
            (value) => { this.selectedPlayer = value; },
            () => this.goTo(this.choosePlayerMenu, this.chooseOpponentMenu),
            () => this.goTo(this.choosePlayerMenu, this.startMenu));

        this.chooseOpponentMenu = this.makeChooseScreen(opponents, t("ui.menu.chooseOpponent"), t("ui.menu.startGame"), roster.length,
            (value) => { this.selectedOpponent = value; },
            () => gm.initGame(GAME_MODE.ONE_PLAYER, this.selectedPlayer, this.selectedOpponent),
            () => this.goTo(this.chooseOpponentMenu, this.choosePlayerMenu));

        // Two players: each player chooses a leader.
        this.choosePlayer1Menu = this.makeChooseScreen(roster, t("ui.menu.choosePlayer1"), t("ui.menu.next"), 0,
            (value) => { this.selectedPlayer = value; },
            () => this.goTo(this.choosePlayer1Menu, this.choosePlayer2Menu),
            () => this.goTo(this.choosePlayer1Menu, this.startMenu));

        this.choosePlayer2Menu = this.makeChooseScreen(roster, t("ui.menu.choosePlayer2"), t("ui.menu.startGame"), 0,
            (value) => { this.selectedPlayer2 = value; },
            () => gm.initGame(GAME_MODE.TWO_PLAYERS, this.selectedPlayer, this.selectedPlayer2),
            () => this.goTo(this.choosePlayer2Menu, this.choosePlayer1Menu));

        this.helpMenu = {
            title: new TextLabel(this.paper, x, LAYOUT.CHOOSE_TITLE_Y, t("ui.menu.howToPlay"), TEXT_SIZE.HEADING),
            text: new TextLabel(this.paper, x, LAYOUT.HELP_TEXT_Y, t("ui.help.text"), TEXT_SIZE.BODY).asBody(COLORS.INK),
            back: this.button(x, LAYOUT.HELP_BACK_Y, t("ui.menu.back"), () => this.goTo(this.helpMenu, this.startMenu))
        };

        this.hideMenu(this.choosePlayerMenu);
        this.hideMenu(this.chooseOpponentMenu);
        this.hideMenu(this.choosePlayer1Menu);
        this.hideMenu(this.choosePlayer2Menu);
        this.hideMenu(this.helpMenu);
    }

    goTo(from, to) {
        this.hideMenu(from);
        this.showMenu(to);
    }

    // The red button above the title. It pulses, and it explodes when clicked.
    makeHero(x, y, r) {
        const shadow = this.paper.circle(x + 4, y + 6, r).attr({ "fill": COLORS.BUTTON_SHADOW, "fill-opacity": 0.18, "stroke": "none" });
        const disc = this.paper.circle(x, y, r).attr({ "fill": COLORS.BUTTON_FILL, "stroke": COLORS.BUTTON_STROKE, "stroke-width": 3, "cursor": "pointer" });
        const big = r * LAYOUT.HERO_PULSE;
        const ms = LAYOUT.HERO_PULSE_MS;

        const pulse = () => {
            if (disc.removed) return;
            shadow.animate({ "r": big }, ms, "<>");
            disc.animate({ "r": big }, ms, "<>", () => {
                if (disc.removed) return;
                shadow.animate({ "r": r }, ms, "<>");
                disc.animate({ "r": r }, ms, "<>", pulse);
            });
        };
        pulse();
        this.heroPulse = () => { shadow.stop(); disc.stop(); pulse(); };

        disc.click(() => this.explodeHero(x, y, disc));
        return [shadow, disc];
    }

    // A short press animation, then a mushroom cloud that fades away.
    explodeHero(x, y, disc) {
        if (this.heroBusy) return;
        this.heroBusy = true;
        const gm = this.gameManager;
        const size = LAYOUT.HERO_BLAST_SIZE;

        disc.stop().animate({ "r": LAYOUT.HERO_RADIUS * 0.8 }, gm.speed, "<>", () => {
            disc.animate({ "r": LAYOUT.HERO_RADIUS }, gm.speed * 3, "elastic", () => this.heroPulse());
        });

        const blast = new NuclearBlast(gm, x - size / 2, y + LAYOUT.HERO_RADIUS - size, size, size);
        blast.nuclearBlast();

        setTimeout(() => {
            if (blast.explosion.removed) { this.heroBusy = false; return; }
            blast.explosion.animate({ "opacity": 0 }, gm.speed * 6, "linear", () => {
                blast.nuclearReset();
                this.heroBusy = false;
            });
        }, LAYOUT.HERO_BLAST_MS);
    }

    // Makes one choice for each leader. The value is the index in the player list.
    rosterChoices(players) {
        return players.map((player, index) => ({
            image: player.image,
            name: player.name,
            description: t("players." + player.id + ".description"),
            stats: this.statsText(player.stats),
            value: index
        }));
    }

    // The choice for a random opponent. The value null tells GameManager to choose.
    randomChoice() {
        return {
            image: DATA.RANDOM_IMAGE,
            name: t("ui.menu.randomName"),
            description: t("ui.menu.randomDescription"),
            stats: "",
            value: null
        };
    }

    // One selection screen: title, choices with texts, main action, back.
    makeChooseScreen(choices, title, actionText, defaultIndex, onSelect, onAction, onBack) {
        const x = LAYOUT.CENTER_X;
        return {
            title: new TextLabel(this.paper, x, LAYOUT.CHOOSE_TITLE_Y, title, TEXT_SIZE.HEADING),
            avatars: this.makeAvatars(choices, defaultIndex, onSelect),
            action: this.button(x, LAYOUT.CHOOSE_ACTION_Y, actionText, onAction),
            back: this.button(x, LAYOUT.CHOOSE_BACK_Y, t("ui.menu.back"), onBack)
        };
    }

    // Makes one clickable avatar per choice, with name, description and stats below it.
    // The selected avatar has a red ring and full opacity. Returns a flat list of all elements.
    // More choices give a smaller column width, so the texts get a smaller font.
    makeAvatars(choices, defaultIndex, onSelect) {
        const items = [];
        const rings = [];
        const avatars = [];
        const size = LAYOUT.AVATAR_SIZE;
        const count = choices.length;
        const pitch = Math.min(LAYOUT.CHOOSE_AVATAR_PITCH, (LAYOUT.STAGE_WIDTH - LAYOUT.CHOOSE_MARGIN) / count);
        const textSize = count > LAYOUT.CHOOSE_WIDE_COUNT ? TEXT_SIZE.TINY : TEXT_SIZE.SMALL;
        const y = LAYOUT.CHOOSE_AVATAR_Y;
        const startX = LAYOUT.CENTER_X - size / 2 - (pitch / 2) * (count - 1);
        let selected = defaultIndex;

        const paint = () => {
            avatars.forEach((a, k) => a.attr("opacity", k === selected ? 1 : 0.45));
            rings.forEach((r, k) => r.attr("opacity", k === selected ? 1 : 0));
        };

        choices.forEach((choice, index) => {
            const x = startX + index * pitch;
            const centerX = x + size / 2;

            const ring = this.paper.circle(centerX, y + size / 2, LAYOUT.CHOOSE_RING_RADIUS).attr({
                "stroke": COLORS.SELECT_RING, "stroke-width": 4, "fill": "none", "opacity": 0
            });
            const avatar = this.paper.image(choice.image, x, y, size, size).attr({ "opacity": 0.45, "cursor": "pointer" });
            avatar.hover(() => avatar.attr("opacity", 1), paint);
            avatar.click(() => { selected = index; onSelect(choice.value); paint(); });

            rings.push(ring);
            avatars.push(avatar);
            items.push(ring, avatar);
            items.push(new TextLabel(this.paper, centerX, y + size + 30, choice.name, TEXT_SIZE.LABEL));
            items.push(new TextLabel(this.paper, centerX, y + size + 78, choice.description, textSize).asBody(COLORS.INK));
            items.push(new TextLabel(this.paper, centerX, y + size + 142, choice.stats, textSize).asBody());
        });

        paint();
        return items;
    }

    // Minutes and seconds that the button needs to grow from the start size to its maximum.
    fullSizeText(stats) {
        const ticks = (stats.maxRadius - LAYOUT.BUTTON_MIN_RADIUS) / stats.growth;
        const seconds = Math.round(ticks * RULES.TICK_MS / 1000);
        return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    }

    // Two short lines with the numbers that matter for the player.
    statsText(stats) {
        return t("ui.menu.stats", {
            maxRadius: stats.maxRadius,
            fullTime: this.fullSizeText(stats),
            reliability: Math.round(stats.reliability * 100),
            doomsday: Math.round(stats.doomsdayChance * 100)
        });
    }

    button(x, y, text, onClick) {
        return TextLabel.makeButton(this.paper, x, y, text, TEXT_SIZE.MENU, onClick);
    }

    showMenu(menu) {
        this.forEachItem(menu, (item) => item.show());
    }

    hideMenu(menu) {
        this.forEachItem(menu, (item) => item.hide());
    }

    // Calls fn on each TextLabel or Raphael element in a menu object or array.
    forEachItem(menu, fn) {
        for (const key in menu) {
            const item = menu[key];
            if (Array.isArray(item)) {
                this.forEachItem(item, fn);
            } else {
                fn(item);
            }
        }
    }
}
