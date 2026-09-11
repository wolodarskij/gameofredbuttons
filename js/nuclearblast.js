// The explosion picture that grows over a player when a button fires.

class NuclearBlast {
    constructor(gameManager, x, y, width, height) {
        this.paper = gameManager.paper;
        this.gameManager = gameManager;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.explosion = null;
    }

    nuclearInit() {
        const speed = this.gameManager.speed;
        this.explosion = this.paper.image(DATA.NUCLEAR_IMAGE, this.x, this.y, this.width, this.height);
        this.explosion.attr("width", 0);
        this.explosion.attr("height", 0);
        this.explosion.attr("x", this.x + this.width / 2);
        this.explosion.attr("y", this.y + this.height);
        this.explosion.animate({ "height": this.height, "y": this.y }, speed * 5, "bounce");
        this.explosion.animate({ "width": this.width, "x": this.x }, speed * 6, "bounce");
    }

    nuclearReset() {
        if (this.explosion) {
            this.explosion.remove();
        }
    }

    nuclearBlast() {
        this.nuclearReset();
        this.nuclearInit();
    }
}
