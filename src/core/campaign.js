// The run of the Campaign: the order of the tyrants, the points and the upgrades of the button.
// config is the object of data/challenger.json.

// The stats that a point can raise. The max size is not one of them: the fire chance comes from the
// size as a part of the max size, so a larger max size only makes a button slower.
export const UPGRADE_STATS = ["growth", "reliability", "doomsdayChance"];

// A small tolerance for the sums of decimal gains.
const EPSILON = 1e-9;

export class ChallengerRun {
    constructor(config) {
        this.config = config;
        this.index = 0;
        this.points = config.startPoints;
        this.levels = {};
        for (const stat of UPGRADE_STATS) this.levels[stat] = 0;
        this.beaten = [];
    }

    get total() {
        return this.config.order.length;
    }

    // The id of the tyrant of the next fight, or null after the last tyrant.
    get opponentId() {
        return this.finished ? null : this.config.order[this.index];
    }

    get finished() {
        return this.index >= this.config.order.length;
    }

    value(stat, levels) {
        const level = (levels || this.levels)[stat];
        return this.config.startStats[stat] + level * this.config.gainPerPoint[stat];
    }

    // The stats of the challenger's button: the start stats with all upgrades.
    stats() {
        const stats = Object.assign({}, this.config.startStats);
        for (const stat of UPGRADE_STATS) stats[stat] = this.value(stat);
        return stats;
    }

    // A stat with a limit takes no point that goes above the limit.
    canRaise(stat) {
        if (this.points <= 0) return false;
        const limit = this.config.limits[stat];
        if (limit === undefined) return true;
        return this.value(stat) + this.config.gainPerPoint[stat] <= limit + EPSILON;
    }

    raise(stat) {
        if (!this.canRaise(stat)) return false;
        this.levels[stat]++;
        this.points--;
        return true;
    }

    // Takes back one point, but not below floor (the levels when the form opened).
    canLower(stat, floor) {
        return this.levels[stat] > floor[stat];
    }

    lower(stat, floor) {
        if (!this.canLower(stat, floor)) return false;
        this.levels[stat]--;
        this.points++;
        return true;
    }

    // A copy of the levels. The form keeps it as the floor for canLower().
    snapshot() {
        return Object.assign({}, this.levels);
    }

    // The challenger won the fight. The next tyrant comes, and the ministry sends points.
    recordWin() {
        this.finishTyrant(this.config.pointsPerWin);
    }

    // Both sides died. The tyrant is finished too, but the ministry sends fewer points.
    recordDraw() {
        this.finishTyrant(this.config.pointsPerDraw);
    }

    // The challenger lost the fight. The same tyrant waits, and the ministry sends points for the next try.
    recordLoss() {
        this.points += this.config.pointsPerLoss;
    }

    finishTyrant(points) {
        this.beaten.push(this.opponentId);
        this.index++;
        if (!this.finished) this.points += points;
    }
}
