// A player: one leader, one button, one blast area.

class Player {
    // config: { id, name, image, country, stats } from GameManager.players.
    constructor(gameManager, button, nuclear, config) {
        const half = LAYOUT.AVATAR_SIZE / 2;
        this.gameManager = gameManager;
        this.button = button;
        this.button.player = this;
        this.nuclear = nuclear;
        this.id = config.id;
        this.name = config.name;
        this.country = config.country;
        this.stats = config.stats;
        this.button.configure(this.stats);
        this.state = PLAYER_STATE.ALIVE;

        this.avatar = gameManager.paper.image(config.image, button.x - half, button.y - half, LAYOUT.AVATAR_SIZE, LAYOUT.AVATAR_SIZE);
        this.label = new TextLabel(gameManager.paper, button.x, this.labelY(0), this.name, TEXT_SIZE.LABEL);
        this.chance = new TextLabel(gameManager.paper, button.x, this.labelY(0) + 26, "", TEXT_SIZE.SMALL).asBody();
        // The face sits on the button. Mouse events go through it to the hit area.
        this.avatar.node.style.pointerEvents = "none";
        this.button.hit.toFront();
        this.chance.label.toBack();
        this.label.label.toBack();
        this.onRadiusChange(this.button.radius);
        this.button.startGrowing();
    }

    // Y position of the name label for a given extra radius.
    labelY(r) {
        return this.button.y + LAYOUT.AVATAR_SIZE / 2 + 15 + (r > 0 ? 0.5 * r - LAYOUT.AVATAR_SIZE / 4 : 0);
    }

    // Chance in percent that a press fires at the given radius.
    fireChance(radius) {
        const chance = Math.sqrt(radius) * this.stats.reliability / RULES.FIRE_ROLL_MAX;
        return Math.min(100, Math.round(chance * 100));
    }

    onRadiusChange(radius) {
        this.chance.setText(t("ui.game.fireChance", { percent: this.fireChance(radius) }));
    }

    onButtonHidden() {
        this.chance.hide();
    }

    onButtonShown() {
        this.chance.show();
    }

    // The button was pressed. A bigger radius and a higher reliability give a higher chance to fire.
    goingNuclear(radius) {
        const speed = this.gameManager.speed;
        radius = Math.round(radius);
        const roll = Math.random() * RULES.FIRE_ROLL_MAX;
        const fired = roll < Math.sqrt(radius) * this.stats.reliability;

        if (this.state === PLAYER_STATE.ALIVE) {
            this.gameManager.logger.press(this, radius, fired);
        } else {
            this.gameManager.logger.doomsday(this, fired);
        }

        if (fired) {
            this.button.flash();
            this.button.hideButton();
            if (this.state === PLAYER_STATE.ALIVE) {
                this.label.setText(t("ui.game.buttonWorks"));
                this.state = PLAYER_STATE.WINNER;
                this.playerShot();
            }
            this.gameManager.nuclearBlast(this);
            return;
        }

        if (this.state === PLAYER_STATE.ALIVE) {
            this.button.shake();
            Button.shake([this.avatar]);
            this.label.setText(t("ui.game.buttonTooSmall"));
            setTimeout(() => this.label.setText(this.name), speed * 20);
            this.resetAvatar();
            setTimeout(() => this.reactivatePlayer(), speed * 5);
        } else {
            // The doomsday device did not fire. The game ends.
            this.gameManager.endGame();
        }
    }

    reactivatePlayer() {
        if (this.state === PLAYER_STATE.ALIVE) {
            this.button.startButton();
        }
    }

    resetAvatar() {
        const half = LAYOUT.AVATAR_SIZE / 2;
        const speed = this.gameManager.speed;
        this.avatar.animate({ "x": this.button.x - half, "y": this.button.y - half, "width": LAYOUT.AVATAR_SIZE, "height": LAYOUT.AVATAR_SIZE }, speed * 5, "bounce");
        this.label.label.animate({ "y": this.labelY(0) }, speed * 5, "bounce");
        this.chance.label.animate({ "y": this.labelY(0) + 26 }, speed * 5, "bounce");
    }

    resizeAvatar(r) {
        const half = LAYOUT.AVATAR_SIZE / 2;
        this.avatar.attr({ "x": this.button.x - half / 2 - r * 0.5, "y": this.button.y - half / 2 - r * 0.5, "width": r + half, "height": r + half });
        this.label.label.attr("y", this.labelY(r));
        this.chance.label.attr("y", this.labelY(r) + 26);
    }

    killPlayer() {
        if (this.state === PLAYER_STATE.DEAD) {
            return;
        }
        const wasAlive = this.state === PLAYER_STATE.ALIVE;
        this.state = PLAYER_STATE.DEAD;
        if (wasAlive) {
            this.doomsdayWeapon();
        }

        const speed = this.gameManager.speed;
        this.nuclear.nuclearBlast();
        this.avatar.animate({ "x": this.nuclear.x + this.nuclear.width / 2 - 110, "y": this.nuclear.y + 10, "width": 200, "height": 200 }, speed * 10, "bounce");
        this.avatar.animate({ "opacity": 0.1 }, speed * 50, "bounce");
        this.label.label.hide();
        this.chance.hide();
        this.avatar.toFront();
        this.button.fadeAway();
    }

    playerShot() {
        this.button.fadeAway();
    }

    // A dead player can fire back one time.
    doomsdayWeapon() {
        if (Math.random() < this.stats.doomsdayChance) {
            this.button.pressButton(true);
        } else {
            this.gameManager.logger.doomsday(this, false);
            this.gameManager.endGame();
        }
    }
}
