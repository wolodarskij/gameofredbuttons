// Controls one match: builds the players, reacts to blasts, ends the game.

class GameManager {
    // players: array of { id, name, image, country, stats }, joined from data/players.json and data/strings.json.
    // campaignConfig: the object of data/campaign.json.
    constructor(paper, players, campaignConfig) {
        this.paper = paper;
        this.players = players;
        this.campaignConfig = campaignConfig;
        this.run = null;
        this.speed = RULES.TICK_MS;
        this.game = false;
        this.mode = null;
        this.matchPlayers = [];
        this.logger = new Logger();

        this.menu = new Menu(this, this.players);

        document.addEventListener("keydown", (event) => {
            if (!this.game || event.repeat) return;
            if (event.key === KEY.ENTER && this.mode === GAME_MODE.TWO_PLAYERS) {
                this.buttons[1].pressButton();
                event.preventDefault();
            }
            if (event.key === KEY.SPACE && this.mode !== GAME_MODE.AI_MATCH) {
                this.buttons[0].pressButton();
                event.preventDefault();
            }
        });
    }

    // Picks a random opponent that is not the given player index.
    randomOpponent(playerIndex) {
        const others = [];
        for (let i = 0; i < this.players.length; i++) {
            if (i !== playerIndex) others.push(i);
        }
        return others[Math.floor(Math.random() * others.length)];
    }

    // A match of two leaders of the roster: Two Players and AI Match.
    initGame(mode, playerIndex, player2Index) {
        // Keep the request, not the result. A replay of a random match draws again.
        this.lastRequest = [mode, playerIndex, player2Index];
        if (player2Index === null || player2Index === undefined) {
            player2Index = this.randomOpponent(playerIndex);
        }

        // Two players with the same leader: the second picture is the mirror image of the first.
        const sameLeader = mode === GAME_MODE.TWO_PLAYERS && playerIndex === player2Index;
        this.startMatch(mode, [this.players[playerIndex], this.players[player2Index]], sameLeader);
    }

    // Builds the match. configs: the leader of each side. sameLeader: mirrors the second picture.
    startMatch(mode, configs, sameLeader) {
        this.clearScreen();

        this.nuclear = [
            new NuclearBlast(this, LAYOUT.BLAST_X[0], LAYOUT.BLAST_Y, LAYOUT.BLAST_SIZE, LAYOUT.BLAST_SIZE),
            new NuclearBlast(this, LAYOUT.BLAST_X[1], LAYOUT.BLAST_Y, LAYOUT.BLAST_SIZE, LAYOUT.BLAST_SIZE)
        ];

        this.buttons = [
            new Button(this, LAYOUT.BUTTON_MIN_RADIUS, LAYOUT.BUTTON_MAX_RADIUS, LAYOUT.BUTTON_X[0], LAYOUT.BUTTON_Y),
            new Button(this, LAYOUT.BUTTON_MIN_RADIUS, LAYOUT.BUTTON_MAX_RADIUS, LAYOUT.BUTTON_X[1], LAYOUT.BUTTON_Y)
        ];

        this.mode = mode;
        this.shots = 0;

        const PLAYER_TYPES = {
            [GAME_MODE.CAMPAIGN]: [HumanPlayer, NuclearAI],
            [GAME_MODE.TWO_PLAYERS]: [HumanPlayer, HumanPlayer],
            [GAME_MODE.AI_MATCH]: [NuclearAI, NuclearAI]
        };
        const types = PLAYER_TYPES[mode];

        this.matchPlayers = [];
        for (let i = 0; i < 2; i++) {
            this.matchPlayers.push(new types[i](this, this.buttons[i], this.nuclear[i], configs[i], sameLeader && i === 1));
        }

        this.label = new TextLabel(this.paper, LAYOUT.CENTER_X, LAYOUT.GAME_TITLE_Y, t("ui.title"), TEXT_SIZE.TITLE);
        this.hint = new TextLabel(this.paper, LAYOUT.CENTER_X, LAYOUT.HINT_Y, t("ui.game.hint." + GAME_MODE_KEY[mode]), TEXT_SIZE.SMALL).asBody();
        this.logger.start(this.matchPlayers);

        this.game = true;
    }

    clearScreen() {
        this.paper.clear();
    }

    showMainMenu() {
        this.clearScreen();
        this.menu.initMenu(this.players);
    }

    // ---- The Campaign mode: the player's own leader against each tyrant ----

    startCampaign() {
        this.run = new CampaignRun(this.campaignConfig);
        this.showRequisition(t("ui.campaign.intro"));
    }

    // The screen before each fight.
    showRequisition(message) {
        this.clearScreen();
        const tyrants = this.campaignConfig.order.map((id) => this.leader(id));
        new RequisitionForm(this, this.run, tyrants, message, () => this.fightTyrant(), () => this.showMainMenu());
    }

    leader(id) {
        return this.players.find((player) => player.id === id);
    }

    fightTyrant() {
        const own = {
            id: this.campaignConfig.id,
            name: PlayerName.display(),
            image: this.campaignConfig.image,
            country: this.campaignConfig.country,
            stats: Object.assign({}, DEFAULT_STATS, this.run.stats())
        };
        this.startMatch(GAME_MODE.CAMPAIGN, [own, this.leader(this.run.opponentId)], false);
    }

    // The end of a Campaign fight: the title, a note and the actions. A win brings the next tyrant.
    // After a loss or a draw, the same tyrant waits again.
    campaignResult(winner) {
        const run = this.run;
        const [own, tyrant] = this.matchPlayers;
        const mainMenu = { label: t("ui.menu.mainMenu"), onClick: () => this.showMainMenu() };

        if (winner !== own) {
            return {
                title: winner ? t("ui.campaign.lost", { name: tyrant.name }) : t("ui.game.draw"),
                note: t("ui.campaign.lostNote", { name: tyrant.name }),
                actions: [{ label: t("ui.campaign.retry"), onClick: () => this.fightTyrant() }, mainMenu]
            };
        }

        run.recordWin();
        if (run.finished) {
            return { title: t("ui.campaign.victoryTitle"), note: t("ui.campaign.victoryText"), actions: [mainMenu] };
        }
        const message = t("ui.campaign.afterWin", { name: tyrant.name, points: this.campaignConfig.pointsPerWin });
        return {
            title: t("ui.campaign.won", { name: tyrant.name }),
            note: message,
            actions: [{ label: t("ui.campaign.continue"), onClick: () => this.showRequisition(message) }, mainMenu]
        };
    }

    // The end of a match of Two Players or AI Match.
    versusResult(winner) {
        return {
            title: winner ? t("ui.game.wins", { name: winner.name }) : t("ui.game.draw"),
            note: null,
            actions: [
                { label: t("ui.menu.replay"), onClick: () => this.initGame(this.lastRequest[0], this.lastRequest[1], this.lastRequest[2]) },
                { label: t("ui.menu.mainMenu"), onClick: () => this.showMainMenu() }
            ]
        };
    }

    // A button fired. Kills all other players. The second blast ends the game.
    nuclearBlast(player) {
        this.shots++;
        const shots = this.shots;

        for (const other of this.matchPlayers) {
            if (other !== player) other.killPlayer();
        }

        if (shots > 1) {
            this.endGame();
        }
    }

    endGame() {
        if (!this.game) return;
        this.game = false;

        let winner = null;
        for (const player of this.matchPlayers) {
            if (player.state === PLAYER_STATE.WINNER) {
                winner = player;
                break;
            }
        }
        if (winner) winner.playerShot();
        this.logger.end(winner);

        // The explosions start now. The end screen comes after them, and stays on top.
        setTimeout(() => this.showEndScreen(winner), this.speed * 4);
    }

    showEndScreen(winner) {
        this.hint.hide();
        const result = this.mode === GAME_MODE.CAMPAIGN ? this.campaignResult(winner) : this.versusResult(winner);

        // A panel keeps the result readable over the explosions.
        TextLabel.makePanel(this.paper, LAYOUT.TITLE_PANEL);
        this.label.label.toFront();
        this.label.setText(result.title);
        if (result.note) {
            TextLabel.makePanel(this.paper, LAYOUT.NOTE_PANEL);
            new TextLabel(this.paper, LAYOUT.CENTER_X, LAYOUT.NOTE_Y, result.note, TEXT_SIZE.SMALL).asBody(COLORS.INK);
        }

        this.showStory();
        this.endMenu(result.actions);
    }

    // Shows the match log above the lower edge. The panel grows with the number of lines.
    showStory() {
        const lines = this.logger.storyLines(LAYOUT.STORY_MAX_LINES);
        const pad = LAYOUT.STORY_PAD;
        const height = lines.length * LAYOUT.STORY_LINE_HEIGHT;
        const top = LAYOUT.STORY_BOTTOM - height;

        TextLabel.makePanel(this.paper, {
            x: LAYOUT.STORY_PANEL.x,
            y: top - pad,
            w: LAYOUT.STORY_PANEL.w,
            h: height + 2 * pad,
            r: LAYOUT.STORY_PANEL.r
        });
        this.story = new TextLabel(this.paper, LAYOUT.STORY_X, top + height / 2, lines.join("\n"), TEXT_SIZE.LOG).asLog();
    }

    // actions: one or two of { label, onClick }.
    endMenu(actions) {
        TextLabel.makePanel(this.paper, LAYOUT.END_PANEL);
        const places = actions.length === 1 ? [LAYOUT.END_MENU_SINGLE_Y] : LAYOUT.END_MENU_Y;
        actions.forEach((action, index) => {
            TextLabel.makeButton(this.paper, LAYOUT.CENTER_X, places[index], action.label, TEXT_SIZE.MENU, action.onClick);
        });
    }

    otherPlayer(player) {
        for (const other of this.matchPlayers) {
            if (other !== player) return other;
        }
        return null;
    }
}
