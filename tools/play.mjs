// Headless runs of the Campaign with bots and no renderer.
// Usage: node tools/play.mjs --seed 42
//        node tools/play.mjs --seeds 100      (seeds 1 to 100, a summary)
// The bot spends the points in turn on growth, reliability and dead hand.
// It presses as a computer player with the botAggression and botDefence of data/challenger.json.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { RandomStreams } from "../src/core/rng.js";
import { makeStats } from "../src/core/rules.js";
import { Match } from "../src/core/match.js";
import { ChallengerRun, UPGRADE_STATS } from "../src/core/campaign.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = (name) => JSON.parse(readFileSync(join(root, "data", name), "utf8"));

export const rules = load("rules.json");
export const challenger = load("challenger.json");
export const players = load("players.json");

// Limit of fights in one run, so that a run always ends.
const MAX_FIGHTS = 200;
// Limit of ticks in one fight.
const MAX_TICKS = 100000;

function spendAll(run, turn) {
    let guard = 0;
    while (run.points > 0 && guard < 100) {
        run.raise(UPGRADE_STATS[turn.next % UPGRADE_STATS.length]);
        turn.next++;
        guard++;
    }
}

// Plays one fight to its end. Returns the match.
export function playFight(stats0, stats1, streams) {
    const match = new Match(rules, [
        { id: challenger.id, stats: stats0, ai: true },
        { id: "tyrant", stats: stats1, ai: true }
    ], streams);
    while (!match.over && match.tick < MAX_TICKS) match.step();
    return match;
}

// Plays one run of the Campaign. Returns { won, fights, ticks, draws, losses }.
export function playRun(seed) {
    const streams = new RandomStreams(seed);
    const run = new ChallengerRun(challenger);
    const turn = { next: 0 };
    let fights = 0;
    let ticks = 0;
    let draws = 0;
    const losses = {};
    while (!run.finished && fights < MAX_FIGHTS) {
        spendAll(run, turn);
        const tyrant = players.find((player) => player.id === run.opponentId);
        const own = makeStats(rules, Object.assign({
            aiAggression: challenger.botAggression,
            aiDefence: challenger.botDefence
        }, run.stats()));
        const match = playFight(own, makeStats(rules, tyrant.stats), streams);
        fights++;
        ticks += match.tick;
        if (match.winner === 0) {
            run.recordWin();
        } else if (match.winner === null) {
            draws++;
            run.recordDraw();
        } else {
            run.recordLoss();
            losses[tyrant.id] = (losses[tyrant.id] || 0) + 1;
        }
    }
    return { won: run.finished, fights: fights, ticks: ticks, draws: draws, losses: losses, finalHash: hashLog(streams, run) };
}

// A short hash of the end state, for the determinism test.
function hashLog(streams, run) {
    return JSON.stringify({ levels: run.levels, beaten: run.beaten, next: streams.next("check") });
}

function argument(name) {
    const index = process.argv.indexOf("--" + name);
    return index >= 0 ? Number(process.argv[index + 1]) : null;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
    const seeds = argument("seeds");
    const seed = argument("seed");
    if (seeds) {
        let wins = 0;
        let fights = 0;
        let minutes = 0;
        let draws = 0;
        const losses = {};
        for (let s = 1; s <= seeds; s++) {
            const result = playRun(s);
            if (result.won) wins++;
            fights += result.fights;
            draws += result.draws;
            minutes += result.ticks * rules.tickMs / 60000;
            for (const id in result.losses) losses[id] = (losses[id] || 0) + result.losses[id];
        }
        console.log("runs " + seeds + " | finished " + wins + " | fights per run " + (fights / seeds).toFixed(1) +
            " | minutes per run " + (minutes / seeds).toFixed(1) + " | draws " + draws + " | losses " + JSON.stringify(losses));
    } else {
        const result = playRun(seed === null ? 1 : seed);
        console.log(JSON.stringify(result));
    }
}
