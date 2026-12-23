// A text element on the Raphael paper. Also makes clickable text buttons.

class TextLabel {
    constructor(paper, x, y, text, size) {
        this.paper = paper;
        this.x = x;
        this.y = y;
        this.size = size;
        this.label = paper.text(x, y, text).attr({
            "font-size": size,
            "font-family": FONT.FAMILY,
            "font-weight": FONT.WEIGHT,
            "fill": COLORS.TEXT
        });
    }

    setText(text) {
        this.label.attr("text", text);
    }

    // Readable sans-serif style for longer text.
    asBody(color) {
        this.label.attr({ "font-family": FONT.BODY, "font-weight": "normal", "fill": color || COLORS.MUTED });
        return this;
    }

    // Left-aligned monospace style for log output.
    asLog() {
        this.label.attr({ "text-anchor": "start", "font-family": FONT.MONO, "font-weight": "normal", "fill": COLORS.INK });
        return this;
    }

    // Starts the text at x. The default is a text centered on x.
    alignLeft() {
        this.label.attr("text-anchor", "start");
        return this;
    }

    // Makes a text label that changes color on hover and runs onClick on click.
    // A red dot appears left of the text on hover.
    static makeButton(paper, x, y, text, size, onClick) {
        const button = new TextLabel(paper, x, y, text, size);
        const box = button.label.getBBox();
        button.dot = paper.circle(box.x - LAYOUT.HOVER_DOT_GAP, y, LAYOUT.HOVER_DOT_RADIUS)
            .attr({ "fill": COLORS.RED, "stroke": "none" })
            .hide();
        button.label.attr("cursor", "pointer");
        button.label.hover(
            () => { button.label.attr("fill", COLORS.TEXT_HOVER); if (button.visible) button.dot.show(); },
            () => { button.label.attr("fill", COLORS.TEXT); button.dot.hide(); }
        );
        button.label.click(onClick);
        button.visible = true;
        return button;
    }

    hide() {
        this.label.hide();
        this.visible = false;
        if (this.dot) this.dot.hide();
    }

    show() {
        this.label.show();
        this.visible = true;
    }

    // Draws a soft rounded panel, used behind text that sits over pictures.
    static makePanel(paper, box) {
        return paper.rect(box.x, box.y, box.w, box.h, box.r).attr({
            "fill": COLORS.PANEL,
            "fill-opacity": LAYOUT.PANEL_OPACITY,
            "stroke": "none"
        });
    }
}
