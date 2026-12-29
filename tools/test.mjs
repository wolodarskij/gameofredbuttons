// Tests of the core. Usage: node tools/test.mjs
// Exits with code 1 when a test fails.

import { RandomStreams } from "../src/core/rng.js";
import { firePart, makeStats, stageIndex, overheatChance, keptRadius } from "../src/core/rules.js";
import { Match, SIDE_STATE, BUTTON_PHASE } from "../src/core/match.js";
import { buildStory } from "../src/core/story.js";
import { ChallengerRun } from "../src/core/campaign.js";
import { playRun, rules, challenger } from "./play.mjs";

let failed = 0;
function check(name, condition) {
    console.log((condition ? "ok   " : "FAIL ") + name);
    if (!condition) failed++;
}

// One seed twice gives the same run.
check("seed 42 replays the same run", JSON.stringify(playRun(42)) === JSON.stringify(playRun(42)));
check("seed 42 and seed 43 differ", JSON.stringify(playRun(42)) !== JSON.stringify(playRun(43)));

// The fire test.
const full = makeStats(rules, { maxRadius: 200, reliability: 0.85 });
check("full size fires with the reliability", Math.abs(firePart(rules, full, 200) - 0.85) < 1e-9);
check("a button at the start size almost never fires", firePart(rules, makeStats(rules, { maxRadius: 120, reliability: 1 }), 10) < 0.01);

// Stages.
check("stage 0 at the start", stageIndex(rules, 0) === 0);
check("last stage at full size", stageIndex(rules, 1) === rules.stages.length - 1);

// A press that fires kills the other side. Without a dead hand, the shooter wins.
{
    const sure = makeStats(rules, { growth: 1000, maxRadius: 100, reliability: 1, doomsdayChance: 0 });
    const match = new Match(rules, [{ id: "a", stats: sure }, { id: "b", stats: sure }], new RandomStreams(1));
    match.step();
    check("a full button takes a press", match.press(0));
    check("a pressed button ignores a second press", !match.press(0));
    const events = [];
    for (let i = 0; i < 5 && !match.over; i++) events.push(...match.step());
    check("the shooter wins", match.over && match.winner === 0);
    check("the other side is dead", match.sides[1].state === SIDE_STATE.DEAD);
    check("the events hold fired, killed and end", ["fired", "killed", "end"].every((type) => events.some((e) => e.type === type)));
}

// A dead hand with a chance of 1 always presses. With a sure button, the match is a draw.
{
    const sure = makeStats(rules, { growth: 1000, maxRadius: 100, reliability: 1, doomsdayChance: 1 });
    const match = new Match(rules, [{ id: "a", stats: sure }, { id: "b", stats: sure }], new RandomStreams(1));
    match.step();
    match.press(0);
    for (let i = 0; i < 5 && !match.over; i++) match.step();
    check("the dead hand turns the victory into a draw", match.over && match.winner === null);
}

// The match log tells a dead hand that made no press from a dead hand that pressed and did not fire.
{
    const sure = makeStats(rules, { growth: 1000, maxRadius: 100, reliability: 1, doomsdayChance: 0 });
    const match = new Match(rules, [{ id: "a", stats: sure }, { id: "b", stats: sure }], new RandomStreams(1));
    match.step();
    match.press(0);
    for (let i = 0; i < 5 && !match.over; i++) match.step();
    const entry = match.log.find((item) => item.type === "doomsday");
    check("a dead hand with a chance of 0 makes no press", entry && entry.pressed === false && entry.fired === false);
    const lines = buildStory(match.log, [{ id: "a", name: "A" }, { id: "b", name: "B" }], (key) => key, () => [], new RandomStreams(1));
    check("the story of a dead hand without a press uses its own text", lines.some((line) => line.text === "ui.story.doomsdaySilent"));
}
{
    const shooter = makeStats(rules, { growth: 1000, maxRadius: 100, reliability: 1, doomsdayChance: 0 });
    const dud = makeStats(rules, { growth: 1000, maxRadius: 100, reliability: 0, doomsdayChance: 1 });
    const match = new Match(rules, [{ id: "a", stats: shooter }, { id: "b", stats: dud }], new RandomStreams(1));
    match.step();
    match.press(0);
    for (let i = 0; i < 5 && !match.over; i++) match.step();
    const entry = match.log.find((item) => item.type === "doomsday");
    check("a dead hand that presses a dud records a press that did not fire", entry && entry.pressed === true && entry.fired === false && match.winner === 0);
}

// A malfunction makes the button dead for the cooldown, then it keeps a part of its growth.
{
    const cool = Object.assign({}, rules, { overheatRate: 0 });
    const never = makeStats(rules, { growth: 1, maxRadius: 100, reliability: 0, doomsdayChance: 0 });
    const match = new Match(cool, [{ id: "a", stats: never }, { id: "b", stats: never }], new RandomStreams(1));
    for (let i = 0; i < 50; i++) match.step();
    match.press(0);
    match.step();
    check("a failed press starts the cooldown", match.sides[0].phase === BUTTON_PHASE.COOLDOWN);
    for (let i = 0; i < rules.malfunctionCooldown; i++) match.step();
    check("the button grows again after the cooldown", match.sides[0].phase === BUTTON_PHASE.GROWING);
    check("the button keeps a part of its growth", Math.abs(match.sides[0].radius - (rules.minRadius + 50 * rules.malfunctionKeep + 1)) < 1e-9);
    check("a press at the start size keeps the start size", keptRadius(rules, rules.minRadius) === rules.minRadius);
}

// A button overheats only above rules.overheatStart. It then loses all its growth.
{
    const stats = makeStats(rules, { growth: 1000, maxRadius: 110, reliability: 1, doomsdayChance: 0 });
    const radiusAt = (part) => rules.minRadius + (stats.maxRadius - rules.minRadius) * part;
    check("no overheating at the overheat start", overheatChance(rules, stats, radiusAt(rules.overheatStart) - 0.01) === 0);
    check("the overheat chance is the highest at full size", Math.abs(overheatChance(rules, stats, stats.maxRadius) - rules.overheatRate) < 1e-9);
    const hot = Object.assign({}, rules, { overheatRate: 1 });
    const match = new Match(hot, [{ id: "a", stats: stats }, { id: "b", stats: makeStats(rules, { growth: 0 }) }], new RandomStreams(1));
    const events = match.step();
    check("a hot button overheats without a press", events.some((e) => e.type === "overheat" && e.side === 0) && match.sides[0].overheated);
    check("an overheated button takes no press", !match.press(0));
    check("an overheated button loses all its growth", match.sides[0].restartRadius === rules.minRadius);
    for (let i = 0; i < 2 * (rules.malfunctionCooldown + 1); i++) match.step();
    const text = (key, params) => key + (params && params.count ? " x" + params.count : "");
    const lines = buildStory(match.log, [{ id: "a", name: "A" }, { id: "b", name: "B" }], text, () => [], new RandomStreams(1));
    check("the story joins the overheated buttons of one side", lines.filter((line) => line.text.startsWith("ui.story.overheats x")).length === 1);
}

// The run of the Campaign.
{
    const run = new ChallengerRun(challenger);
    check("the first tyrant is Kim", run.opponentId === "kim");
    check("the run starts with the start points", run.points === challenger.startPoints);
    const floor = run.snapshot();
    run.raise("reliability");
    check("a point raises the stat", Math.abs(run.stats().reliability - (challenger.startStats.reliability + challenger.gainPerPoint.reliability)) < 1e-9);
    check("a point can be taken back on the same form", run.lower("reliability", floor) && run.points === challenger.startPoints);
    check("no point below the floor", !run.lower("reliability", floor));
    run.recordWin();
    check("a win gives points", run.points === challenger.startPoints + challenger.pointsPerWin);
    check("the second tyrant is Putin", run.opponentId === "putin");
    const before = run.points;
    run.recordLoss();
    check("a loss gives points and keeps the tyrant", run.points === before + challenger.pointsPerLoss && run.opponentId === "putin");
    run.recordDraw();
    check("a draw gives the points of a draw", run.points === before + challenger.pointsPerLoss + challenger.pointsPerDraw);
    check("the third tyrant is Xi", run.opponentId === "xi");
    run.recordWin();
    run.recordWin();
    run.recordWin();
    check("the run ends after AGI", run.finished && run.opponentId === null);
    check("the reliability stops at its limit", (() => {
        const r = new ChallengerRun(Object.assign({}, challenger, { startPoints: 100 }));
        while (r.raise("reliability"));
        return r.stats().reliability <= challenger.limits.reliability + 1e-9;
    })());
}

if (failed > 0) {
    console.log(failed + " test(s) failed");
    process.exit(1);
}
console.log("all tests passed");
