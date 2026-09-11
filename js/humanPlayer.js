// A player controlled by mouse or keyboard.

class HumanPlayer extends Player {
    constructor(gameManager, button, nuclear, config) {
        super(gameManager, button, nuclear, config);
        button.initInput();
    }
}
