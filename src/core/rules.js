// The rules of the red button: stats, fire chance, growth stages.
// rules is the object of data/rules.json.

// Fills the missing stats of a player with the default stats.
export function makeStats(rules, stats) {
    return Object.assign({}, rules.defaultStats, stats);
}

// Part from 0 to 1 that a press fires at the given radius.
// A button at full size fires with the reliability of the player.
export function firePart(rules, stats, radius) {
    const part = Math.pow(radius / stats.maxRadius, rules.fireExponent);
    return Math.min(1, part * stats.reliability);
}

// The same chance in percent, for the labels and for the computer player.
export function fireChance(rules, stats, radius) {
    return Math.round(firePart(rules, stats, radius) * 100);
}

// Part of the way from the start size to the full size, from 0 to 1.
export function sizePart(rules, stats, radius) {
    const span = stats.maxRadius - rules.minRadius;
    if (span <= 0) return 1;
    return Math.max(0, Math.min(1, (radius - rules.minRadius) / span));
}

// Index of the growth stage for a size part. rules.stages holds the start part of each stage.
export function stageIndex(rules, part) {
    let index = 0;
    for (let i = 0; i < rules.stages.length; i++) {
        if (part >= rules.stages[i]) index = i;
    }
    return index;
}

// Ticks from the start size to the full size.
export function fullSizeTicks(rules, stats) {
    return Math.ceil((stats.maxRadius - rules.minRadius) / stats.growth);
}
