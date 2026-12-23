# TextInput (`js/textinput.js`)

`TextInput` is a text field on the Raphael paper: an HTML `<input>` in an SVG `foreignObject`. It scales with the stage. `paper.clear()` removes it.

`constructor(paper, box, value, placeholder, label, maxLength, onInput)`

- `box`: `{ x, y, w, h }` in stage units.
- `label`: the accessible name of the field.
- `onInput(text)`: runs after each change of the text.

The look is the class `.text-input` in `style/style.css`.

## Dependencies and Callers

It uses the `canvas` element of the Raphael paper. `RequisitionForm` makes the name field with it.
