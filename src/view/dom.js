// Small helpers to build DOM elements for the overlay.

// Makes an element. text is optional and goes in as text, never as HTML.
export function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = text;
    return element;
}

// Makes a <button>. onClick runs on a click and on the keyboard (Enter, Space).
export function action(className, text, onClick) {
    const button = el("button", className, text);
    button.type = "button";
    button.addEventListener("click", (event) => {
        event.stopPropagation();
        onClick();
    });
    return button;
}

// Makes a text field with its label. onInput(text) runs after each change.
export function field(className, labelText, value, placeholder, maxLength, onInput) {
    const label = el("label", className);
    const input = el("input");
    input.type = "text";
    input.value = value;
    input.placeholder = placeholder;
    input.maxLength = maxLength;
    input.autocomplete = "off";
    input.spellcheck = false;
    input.addEventListener("input", () => onInput(input.value));
    label.append(el("span", null, labelText), input);
    return label;
}

// Puts each line of a text in its own block, so that "\n" in a string gives a new line.
export function lines(className, text) {
    const block = el("div", className);
    for (const line of String(text).split("\n")) {
        block.appendChild(el("p", null, line.length ? line : " "));
    }
    return block;
}
