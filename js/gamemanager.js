// Controls one match: builds the players, reacts to blasts, ends the game.

class GameManager {
    // players: array of { id, name, image, country, stats }, joined from data/players.json and data/strings.json.
    constructor(paper, players) {
        this.paper = paper;
        this.players = players;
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

    initGame(mode, playerIndex, player2Index) {
        this.clearScreen();

        // Keep the request, not the result. A replay of a random match draws again.
        this.lastRequest = [mode, playerIndex, player2Index];
        if (player2Index === null || player2Index === undefined) {
            player2Index = this.randomOpponent(playerIndex);
        }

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
            [GAME_MODE.ONE_PLAYER]: [HumanPlayer, NuclearAI],
            [GAME_MODE.TWO_PLAYERS]: [HumanPlayer, HumanPlayer],
            [GAME_MODE.AI_MATCH]: [NuclearAI, NuclearAI]
        };
        const types = PLAYER_TYPES[mode];
        const configs = [this.players[playerIndex], this.players[player2Index]];

        // Two players with the same leader: the second picture is the mirror image of the first.
        const sameLeader = mode === GAME_MODE.TWO_PLAYERS && playerIndex === player2Index;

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

        // A panel keeps the result readable over the explosions.
        TextLabel.makePanel(this.paper, LAYOUT.TITLE_PANEL);
        this.label.label.toFront();
        this.label.setText(winner ? t("ui.game.wins", { name: winner.name }) : t("ui.game.draw"));

        this.showStory();
        this.endMenu();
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

    endMenu() {
        TextLabel.makePanel(this.paper, LAYOUT.END_PANEL);
        this.replay = TextLabel.makeButton(this.paper, LAYOUT.CENTER_X, LAYOUT.END_MENU_Y[0], t("ui.menu.replay"), TEXT_SIZE.MENU,
            () => this.initGame(this.lastRequest[0], this.lastRequest[1], this.lastRequest[2]));

        this.menuB = TextLabel.makeButton(this.paper, LAYOUT.CENTER_X, LAYOUT.END_MENU_Y[1], t("ui.menu.mainMenu"), TEXT_SIZE.MENU,
            () => {
                this.clearScreen();
                this.menu.initMenu(this.players);
            });
    }

    otherPlayer(player) {
        for (const other of this.matchPlayers) {
            if (other !== player) return other;
        }
        return null;
    }
}
