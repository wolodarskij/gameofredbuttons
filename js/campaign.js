// The run of the Campaign mode: the order of the tyrants, the points and the upgrades of the own button.
// config is the object of data/campaign.json.

// The stats that a point can raise. The max size is not one of them: the fire chance comes from the
// size as a part of the max size, so a larger max size only makes a button slower.
const UPGRADE_STATS = ["growth", "reliability", "doomsdayChance"];

class CampaignRun {
    constructor(config) {
        this.config = config;
        this.index = 0;
        this.points = config.startPoints;
        this.levels = {};
        for (const stat of UPGRADE_STATS) this.levels[stat] = 0;
    }

    get total() {
        return this.config.order.length;
    }

    get finished() {
        return this.index >= this.total;
    }

    // The id of the tyrant of the next fight, or null after the last tyrant.
    get opponentId() {
        return this.finished ? null : this.config.order[this.index];
    }

    value(stat) {
        return this.config.startStats[stat] + this.levels[stat] * this.config.gainPerPoint[stat];
    }

    // The stats of the own button: the start stats with all upgrades.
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
        return this.value(stat) + this.config.gainPerPoint[stat] <= limit + RULES.STAT_TOLERANCE;
    }

    raise(stat) {
        if (!this.canRaise(stat)) return;
        this.levels[stat]++;
        this.points--;
    }

    // Takes back one point, but not below floor (the levels when the form opened).
    canLower(stat, floor) {
        return this.levels[stat] > floor[stat];
    }

    lower(stat, floor) {
        if (!this.canLower(stat, floor)) return;
        this.levels[stat]--;
        this.points++;
    }

    // A copy of the levels. The form keeps it as the floor for canLower().
    snapshot() {
        return Object.assign({}, this.levels);
    }

    // The player won the fight. The next tyrant comes, and the ministry sends points.
    recordWin() {
        this.index++;
        if (!this.finished) this.points += this.config.pointsPerWin;
    }
}
