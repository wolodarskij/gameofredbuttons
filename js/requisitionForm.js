// The screen before each fight of the Campaign mode: the name field, the upgrades and the tyrant ladder.

class RequisitionForm {
    // run: a CampaignRun. tyrants: the leaders in the order of the run. message: the line under the name field.
    constructor(gameManager, run, tyrants, message, onFight, onBack) {
        this.paper = gameManager.paper;
        this.menu = gameManager.menu;
        this.run = run;
        // Points of an earlier form stay spent.
        this.floor = run.snapshot();

        TextLabel.makePanel(this.paper, FORM.PANEL);
        TextLabel.makePanel(this.paper, FORM.LADDER_PANEL);
        this.makeName(message);
        this.makeUpgrades();
        this.makeLadder(tyrants);
        TextLabel.makeButton(this.paper, FORM.BACK_X, FORM.ACTION_Y, t("ui.menu.mainMenu"), TEXT_SIZE.MENU, onBack);
        TextLabel.makeButton(this.paper, FORM.FIGHT_X, FORM.ACTION_Y, t("ui.campaign.fight"), TEXT_SIZE.MENU, onFight);
        this.refresh();
    }

    // Left-aligned body text.
    body(x, y, text, color) {
        return new TextLabel(this.paper, x, y, text, TEXT_SIZE.SMALL).asBody(color).alignLeft();
    }

    makeName(message) {
        this.paper.image(this.run.config.image, FORM.LEFT_X, FORM.AVATAR_Y, LAYOUT.AVATAR_SIZE, LAYOUT.AVATAR_SIZE);
        new TextLabel(this.paper, FORM.TITLE_X, FORM.TITLE_Y, t("ui.campaign.requisition"), TEXT_SIZE.HEADING);
        this.body(FORM.NAME_BOX.x, FORM.NAME_LABEL_Y, t("ui.campaign.yourName"));
        new TextInput(this.paper, FORM.NAME_BOX, PlayerName.get(), t("players.own.name"), t("ui.campaign.yourName"),
            RULES.PLAYER_NAME_MAX, (text) => PlayerName.set(text));
        this.body(FORM.LEFT_X, FORM.MESSAGE_Y, message, COLORS.INK);
    }

    // The value of a stat as the player sees it. The growth shows as size per second.
    format(stat, value) {
        if (stat === "growth") return (value * 1000 / RULES.TICK_MS).toFixed(2);
        return Math.round(value * 100) + "%";
    }

    makeUpgrades() {
        new TextLabel(this.paper, FORM.LEFT_X, FORM.POINTS_Y, t("ui.campaign.pointsLeft"), TEXT_SIZE.LABEL).alignLeft();
        this.points = new TextLabel(this.paper, FORM.LEVEL_X, FORM.POINTS_Y, "", TEXT_SIZE.HEADING);
        this.points.label.attr("fill", COLORS.RED);

        this.rows = UPGRADE_STATS.map((stat, index) => {
            const y = FORM.ROW_Y + index * FORM.ROW_STEP;
            const gain = this.format(stat, this.run.config.gainPerPoint[stat]);
            new TextLabel(this.paper, FORM.LEFT_X, y - FORM.NOTE_OFFSET, t("ui.campaign.upgrade." + stat), TEXT_SIZE.LABEL).alignLeft();
            this.body(FORM.LEFT_X, y + FORM.NOTE_OFFSET, t("ui.campaign.upgrade." + stat + "Note", { gain: gain }));
            return {
                stat: stat,
                value: new TextLabel(this.paper, FORM.VALUE_X, y, "", TEXT_SIZE.LABEL),
                level: new TextLabel(this.paper, FORM.LEVEL_X, y, "", TEXT_SIZE.LABEL),
                minus: this.makeStep(FORM.MINUS_X, y, t("ui.campaign.minus"), () => this.run.lower(stat, this.floor)),
                plus: this.makeStep(FORM.PLUS_X, y, t("ui.campaign.plus"), () => this.run.raise(stat))
            };
        });
        this.summary = this.body(FORM.LEFT_X, FORM.SUMMARY_Y, "");
    }

    // A round button that spends or takes back one point.
    makeStep(x, y, text, change) {
        const disc = this.paper.circle(x, y, FORM.STEP_RADIUS).attr({ "fill": COLORS.RED, "stroke": "none" });
        const sign = new TextLabel(this.paper, x, y, text, TEXT_SIZE.LABEL).asBody(COLORS.PANEL);
        const step = this.paper.set(disc, sign.label);
        step.click(() => { change(); this.refresh(); });
        return step;
    }

    static enable(step, enabled) {
        step.attr({ "opacity": enabled ? 1 : FORM.DISABLED_OPACITY, "cursor": enabled ? "pointer" : "default" });
    }

    // Shows the points, the levels and the values of the run.
    refresh() {
        const run = this.run;
        this.points.setText(String(run.points));
        for (const row of this.rows) {
            row.value.setText(this.format(row.stat, run.value(row.stat)));
            row.level.setText(String(run.levels[row.stat]));
            RequisitionForm.enable(row.minus, run.canLower(row.stat, this.floor));
            RequisitionForm.enable(row.plus, run.canRaise(row.stat));
        }
        const stats = run.stats();
        this.summary.setText(t("ui.campaign.summary", { maxRadius: stats.maxRadius, fullTime: this.menu.fullSizeText(stats) }));
    }

    // The tyrants of the run. The next tyrant shows its stats, so that the player can compare.
    makeLadder(tyrants) {
        new TextLabel(this.paper, FORM.LADDER_X, FORM.TITLE_Y, t("ui.campaign.ladder"), TEXT_SIZE.HEADING);
        tyrants.forEach((tyrant, index) => {
            const y = FORM.RUNG_Y + index * FORM.RUNG_STEP;
            const next = index === this.run.index;
            this.paper.image(tyrant.image, FORM.RUNG_X, y, FORM.RUNG_SIZE, FORM.RUNG_SIZE)
                .attr("opacity", next ? 1 : FORM.DISABLED_OPACITY);
            new TextLabel(this.paper, FORM.RUNG_TEXT_X, y + FORM.RUNG_NAME_OFFSET, tyrant.name, TEXT_SIZE.BODY).alignLeft();
            if (next) {
                new TextLabel(this.paper, FORM.RUNG_TEXT_X, y + FORM.RUNG_STATS_OFFSET,
                    t("ui.campaign.next") + "\n" + this.menu.statsText(tyrant.stats), TEXT_SIZE.TINY).asBody().alignLeft();
            } else if (index < this.run.index) {
                this.body(FORM.RUNG_TEXT_X, y + FORM.RUNG_STATE_OFFSET, t("ui.campaign.beaten"), COLORS.RED);
            }
        });
    }
}
