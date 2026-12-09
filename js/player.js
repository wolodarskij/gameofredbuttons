// A player: one leader, one button, one blast area.

class Player {
    // config: { id, name, image, country, stats } from GameManager.players.
    // mirrored: true shows the leader picture flipped left to right.
    constructor(gameManager, button, nuclear, config, mirrored) {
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

        // The leader is above. The button is below, clear of the face and the labels.
        this.avatar = gameManager.paper.image(config.image, button.x - half, LAYOUT.PLAYER_AVATAR_Y, LAYOUT.AVATAR_SIZE, LAYOUT.AVATAR_SIZE);
        this.label = new TextLabel(gameManager.paper, button.x, LAYOUT.PLAYER_NAME_Y, this.name, TEXT_SIZE.LABEL);
        this.chance = new TextLabel(gameManager.paper, button.x, LAYOUT.PLAYER_CHANCE_Y, "", TEXT_SIZE.SMALL).asBody();

        // Only the button takes the mouse. The face and the labels let the clicks through.
        this.avatar.node.style.pointerEvents = "none";
        if (mirrored) {
            this.mirrorAvatar();
        }
        this.label.label.node.style.pointerEvents = "none";
        this.chance.label.node.style.pointerEvents = "none";

        this.onRadiusChange(this.button.radius);
        this.button.startGrowing();
    }

    // Flips the leader picture left to right about its own center.
    // The CSS scale property adds to the Raphael transform, thus the shake and the death animation still work.
    mirrorAvatar() {
        const style = this.avatar.node.style;
        style.transformBox = "fill-box";
        style.transformOrigin = "center";
        style.scale = LAYOUT.AVATAR_MIRROR_SCALE;
    }

    // Part from 0 to 1 that a press fires at the given radius.
    // A button at full size fires with the reliability of the player.
    firePart(radius) {
        const part = Math.pow(radius / this.stats.maxRadius, RULES.FIRE_EXPONENT);
        return Math.min(1, part * this.stats.reliability);
    }

    // The same chance in percent, for the labels and for the computer player.
    fireChance(radius) {
        return Math.round(this.firePart(radius) * 100);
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
        const fired = Math.random() < this.firePart(radius);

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
            setTimeout(() => this.label.setText(this.name), speed * RULES.MALFUNCTION_TEXT);
            setTimeout(() => this.reactivatePlayer(), speed * RULES.MALFUNCTION_COOLDOWN);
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


    killPlayer() {
        if (this.state === PLAYER_STATE.DEAD) {
            return;
        }
        this.button.cancelPress();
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
