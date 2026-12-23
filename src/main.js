// Entry point. Loads the data files, then starts the application.
// A ?seed=<n> in the page URL starts the random streams with that seed.

import { loadStrings, t } from "./view/strings.js";
import { makeStats } from "./core/rules.js";
import { App } from "./view/app.js";

const DATA = {
    STRINGS: "data/strings.json",
    PLAYERS: "data/players.json",
    RULES: "data/rules.json",
    CHALLENGER: "data/challenger.json",
    MAPS: "data/maps.json"
};

async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Cannot load " + url + ": " + response.status);
    return response.json();
}

function seedFromUrl() {
    const value = new URLSearchParams(window.location.search).get("seed");
    if (value !== null && /^\d+$/.test(value)) return Number(value) >>> 0;
    return crypto.getRandomValues(new Uint32Array(1))[0];
}

async function start() {
    let data;
    try {
        await loadStrings(DATA.STRINGS);
        const [players, rules, challenger, maps] = await Promise.all([
            loadJson(DATA.PLAYERS), loadJson(DATA.RULES), loadJson(DATA.CHALLENGER), loadJson(DATA.MAPS)
        ]);
        data = {
            rules: rules,
            challenger: challenger,
            maps: maps,
            seed: seedFromUrl(),
            // Joins data/players.json with the names in data/strings.json.
            players: players.map((config) => ({
                id: config.id,
                name: t("players." + config.id + ".name"),
                image: config.image,
                country: config.country,
                costume: config.costume,
                stats: makeStats(rules, config.stats)
            }))
        };
    } catch (error) {
        console.error(error);
        // The string table did not load, so this is the one text that lives in code.
        const message = document.createElement("p");
        message.id = "error";
        message.textContent = "Could not load game data. Start the game from a local HTTP server, not from a file:// URL.";
        document.body.appendChild(message);
        return;
    }
    // Waits for the display face, so that the canvas textures use it.
    await document.fonts.load("64px Strangelove").catch(() => null);
    // The browser console reaches the application through window.app.
    window.app = new App(data);
}

start();
