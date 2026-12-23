// Entry point. Loads the data files, then starts the game.

async function loadJson(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error("Cannot load " + url + ": " + response.status);
    }
    return response.json();
}

// Joins data/players.json with the names in data/strings.json.
function buildPlayers(playerConfigs) {
    return playerConfigs.map((config) => ({
        id: config.id,
        name: t("players." + config.id + ".name"),
        image: config.image,
        country: config.country,
        stats: Object.assign({}, DEFAULT_STATS, config.stats)
    }));
}

window.onload = async function () {
    let players;
    let campaign;
    try {
        await Strings.load(DATA.STRINGS);
        players = buildPlayers(await loadJson(DATA.PLAYERS));
        campaign = await loadJson(DATA.CAMPAIGN);
    } catch (error) {
        console.error(error);
        // The string table did not load, so this is the one text that lives in code.
        const message = document.createElement("p");
        message.id = "error";
        message.textContent = "Could not load game data. Start the game from a local HTTP server, not from a file:// URL.";
        document.body.appendChild(message);
        return;
    }

    // The paper fills the window. The fixed stage is scaled to fit and centered.
    const paper = Raphael(0, 0, "100%", "100%");
    paper.setViewBox(0, 0, LAYOUT.STAGE_WIDTH, LAYOUT.STAGE_HEIGHT, true);

    new GameManager(paper, players, campaign);
};
