// A player controlled by the computer.

class NuclearAI extends Player {
    constructor(gameManager, button, nuclear, config) {
        super(gameManager, button, nuclear, config);
        this.aggression = this.stats.aiAggression;
        this.defence = this.stats.aiDefence;
        this.interval = null;
        this.startInterval();
    }

    playerShot() {
        super.playerShot();
        this.stopInterval();
    }

    killPlayer() {
        super.killPlayer();
        this.stopInterval();
    }

    // Presses the button when the own button is big and the enemy button is small.
    pressOrNot() {
        const roll = Math.random();
        const offence = roll * Math.sqrt(this.button.radius);
        const defence = roll * Math.sqrt(this.gameManager.otherPlayer(this).button.radius);

        if (offence < this.aggression && defence < this.defence) {
            this.stopInterval();
            this.button.pressButton();
        }
    }

    reactivatePlayer() {
        super.reactivatePlayer();
        if (this.state === PLAYER_STATE.ALIVE) {
            this.startInterval();
        }
    }

    startInterval() {
        this.stopInterval();
        this.interval = setInterval(() => this.pressOrNot(), this.gameManager.speed * RULES.AI_THINK_TICKS);
    }

    stopInterval() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }
}
