// A player controlled by mouse or keyboard.

class HumanPlayer extends Player {
    constructor(gameManager, button, nuclear, config, mirrored) {
        super(gameManager, button, nuclear, config, mirrored);
        button.initInput();
    }
}
