// The decision of the computer player.

import { fireChance } from "./rules.js";

// Returns true when the computer player presses now.
// It waits until the own fire chance is good enough, or until the enemy button becomes dangerous.
// stats.aiAggression is the fire chance in percent that satisfies this player. stats.aiDefence is
// the enemy fire chance in percent that makes this player press immediately.
// roll is a number from 0 to 1 that changes the target a little each time.
export function aiWantsPress(rules, own, foe, roll) {
    const ownChance = fireChance(rules, own.stats, own.radius);
    const threat = foe ? fireChance(rules, foe.stats, foe.radius) : 0;

    // A target above the best possible chance would stop this player from pressing.
    const best = fireChance(rules, own.stats, own.stats.maxRadius) * rules.aiMaxTarget;
    const target = Math.min(own.stats.aiAggression, best);
    const jitter = 1 + (roll - 0.5) * rules.aiJitter;

    return ownChance >= target * jitter || threat >= own.stats.aiDefence;
}
