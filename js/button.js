// The red button. It grows each tick. A bigger button fires more often.

class Button {
    constructor(gameManager, minRadius, maxRadius, x, y) {
        this.gameManager = gameManager;
        this.paper = gameManager.paper;
        this.minRadius = minRadius;
        this.maxRadius = maxRadius;
        this.x = x;
        this.y = y;

        this.growth = DEFAULT_STATS.growth;
        this.radius = this.minRadius;
        this.pressed = false;
        this.interval = null;
        this.pending = null;
        this.player = null;
        this.active = true;

        // Soft shadow under the button gives it depth. It moves under the button when pressed.
        this.shadow = this.paper.circle(x + LAYOUT.SHADOW_OFFSET.x, y + LAYOUT.SHADOW_OFFSET.y, this.radius).attr({
            "fill": COLORS.BUTTON_SHADOW,
            "fill-opacity": 0.18,
            "stroke": "none"
        });

        this.circle = this.paper.circle(x, y, this.radius).attr({
            "fill": COLORS.BUTTON_FILL,
            "stroke": COLORS.BUTTON_STROKE,
            "stroke-width": 3,
            "opacity": 0.95
        });

        // Invisible hit area. A fresh button is small, so the target stays at least this big.
        this.hit = this.paper.circle(x, y, this.hitRadius(this.radius)).attr({
            "fill": COLORS.PANEL,
            "fill-opacity": 0,
            "stroke": "none"
        });
    }

    hitRadius(radius) {
        return Math.max(radius, LAYOUT.BUTTON_HIT_MIN_RADIUS);
    }

    // Applies the player stats: growth per tick and size limit.
    configure(stats) {
        this.growth = stats.growth;
        this.maxRadius = stats.maxRadius;
    }

    cancelSelect() {
        this.pressed = false;
        this.circle.animate({ "stroke": COLORS.BUTTON_STROKE, "opacity": 0.95 }, this.gameManager.speed, "linear");
    }

    selectButton() {
        if (this.pressed) return;
        this.circle.animate({ "stroke": COLORS.BUTTON_STROKE_HOVER, "opacity": 1 }, this.gameManager.speed, "linear");
    }

    fadeAway() {
        const speed = this.gameManager.speed * 5;
        this.shadow.animate({ "r": this.minRadius, "opacity": 0 }, speed, "bounce");
        this.circle.animate({ "r": this.minRadius, "opacity": 0 }, speed, "bounce", () => this.hideButton());
    }

    hideButton() {
        this.active = false;
        this.stopGrowing();
        this.cancelSelect();
        this.circle.hide();
        this.shadow.hide();
        this.hit.hide();
        if (this.player) this.player.onButtonHidden();
    }

    startButton() {
        this.active = true;
        this.circle.show();
        this.shadow.show().attr("opacity", 1);
        this.hit.show();
        this.startGrowing();
        if (this.player) this.player.onButtonShown();
    }

    initInput() {
        this.hit.hover(() => this.selectButton(), () => this.cancelSelect());
        this.hit.click(() => this.pressButton());
        this.hit.mousemove(() => this.selectButton());
        this.hit.mousedown(() => {
            this.pressed = true;
            this.sink();
        });
        this.hit.attr("cursor", "pointer");
    }

    setRadius(radius) {
        this.radius = radius;
        this.circle.attr("r", radius);
        this.shadow.attr("r", radius);
        this.hit.attr("r", this.hitRadius(radius));
    }

    increaseButton() {
        this.setRadius(Math.min(this.radius + this.growth, this.maxRadius));
        if (this.player) {
            this.player.onRadiusChange(this.radius);
        }
    }

    // The button goes down: it gets a little smaller and the shadow moves under it.
    sink() {
        const speed = this.gameManager.speed;
        this.circle.stop().animate({ "r": this.radius * LAYOUT.PRESS_SINK, "opacity": 1 }, speed * 0.6, "<>");
        this.shadow.stop().animate({ "r": this.radius * LAYOUT.PRESS_SINK, "cx": this.x + 1, "cy": this.y + 2 }, speed * 0.6, "<>");
    }

    // The button comes back up to its start size with a spring.
    rebound() {
        const speed = this.gameManager.speed;
        this.circle.animate({ "r": this.minRadius }, speed * 6, "elastic");
        this.shadow.animate({ "r": this.minRadius, "cx": this.x + LAYOUT.SHADOW_OFFSET.x, "cy": this.y + LAYOUT.SHADOW_OFFSET.y }, speed * 6, "elastic");
    }

    // A white ring expands from the button: the button fired.
    flash() {
        const speed = this.gameManager.speed;
        const ring = this.paper.circle(this.x, this.y, this.radius).attr({
            "stroke": COLORS.FLASH, "stroke-width": 8, "fill": "none", "opacity": 0.9
        });
        ring.animate({ "r": this.radius * LAYOUT.FLASH_SCALE, "opacity": 0, "stroke-width": 1 }, speed * 5, ">", () => ring.remove());
    }

    // Shakes elements left and right: the button malfunctioned.
    static shake(elements, step) {
        step = step || 0;
        if (step >= LAYOUT.SHAKE_STEPS) {
            elements.forEach((el) => el.animate({ "transform": "t0,0" }, 40, "linear"));
            return;
        }
        const dx = (step % 2 === 0 ? 1 : -1) * LAYOUT.SHAKE_PX;
        let done = 0;
        elements.forEach((el) => el.animate({ "transform": "t" + dx + ",0" }, 45, "linear", () => {
            done++;
            if (done === elements.length) Button.shake(elements, step + 1);
        }));
    }

    shake() {
        Button.shake([this.circle, this.shadow]);
    }

    // Ignores presses while the button is down or hidden.
    // The doomsday device sets force, because it must always make one press.
    pressButton(force) {
        if (!this.active && !force) return;
        this.active = false;
        const radius = this.radius;
        this.stopGrowing();
        this.pressed = false;
        this.sink();
        this.hit.attr("r", this.hitRadius(this.minRadius));
        this.radius = this.minRadius;
        // A short delay so the press is visible before the result shows.
        this.pending = setTimeout(() => {
            this.pending = null;
            this.player.goingNuclear(radius);
            this.cancelSelect();
            this.rebound();
        }, this.gameManager.speed * 0.6);
    }

    // Stops a press that did not give its result yet.
    // A player who dies first must not get the result of that press.
    cancelPress() {
        if (this.pending) {
            clearTimeout(this.pending);
            this.pending = null;
            this.rebound();
        }
    }

    stopGrowing() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
    }

    startGrowing() {
        this.stopGrowing();
        this.interval = setInterval(() => this.increaseButton(), this.gameManager.speed);
    }
}
