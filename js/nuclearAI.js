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

    // Waits until the own fire chance is good enough, or until the enemy button becomes dangerous.
    // aggression is the fire chance that satisfies this player. defence is the enemy fire chance
    // that makes this player press immediately. Both are parts of RULES.FIRE_ROLL_MAX.
    pressOrNot() {
        const foe = this.gameManager.otherPlayer(this);
        const own = this.fireChance(this.button.radius);
        const threat = foe ? foe.fireChance(foe.button.radius) : 0;

        // A target above the best possible chance would stop this player from pressing.
        const best = this.fireChance(this.stats.maxRadius) * RULES.AI_MAX_TARGET;
        const target = Math.min(this.aggression / RULES.FIRE_ROLL_MAX * 100, best);
        const panic = this.defence / RULES.FIRE_ROLL_MAX * 100;
        const jitter = 1 + (Math.random() - 0.5) * RULES.AI_JITTER;

        if (own >= target * jitter || threat >= panic) {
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
