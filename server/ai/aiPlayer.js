export class AIPlayer {

    constructor(config = {}) {

        this.id = config.id || "ai";

        this.name =
            config.name || "CRICGRID AI";

        this.color =
            config.color || "black";

        this.level =
            config.level || 1;
    }

    getInfo() {

        return {
            id: this.id,
            name: this.name,
            color: this.color,
            level: this.level
        };
    }
}