// A text field on the Raphael paper. SVG has no text field, so an HTML input sits in a foreignObject.
// It scales with the stage, and paper.clear() removes it.

class TextInput {
    // box: { x, y, w, h } in stage units. onInput(text) runs after each change.
    constructor(paper, box, value, placeholder, label, maxLength, onInput) {
        this.holder = document.createElementNS("http://www.w3.org/2000/svg", "foreignObject");
        this.holder.setAttribute("x", box.x);
        this.holder.setAttribute("y", box.y);
        this.holder.setAttribute("width", box.w);
        this.holder.setAttribute("height", box.h);

        this.input = document.createElement("input");
        this.input.type = "text";
        this.input.className = "text-input";
        this.input.value = value;
        this.input.placeholder = placeholder;
        this.input.maxLength = maxLength;
        this.input.autocomplete = "off";
        this.input.spellcheck = false;
        this.input.setAttribute("aria-label", label);
        this.input.addEventListener("input", () => onInput(this.input.value));

        this.holder.appendChild(this.input);
        paper.canvas.appendChild(this.holder);
    }
}
