class StrategyRegistry {

    constructor() {
        this.strategies =
            new Map();
    }

    register(
        type,
        strategy
    ) {

        this.strategies.set(
            type,
            strategy
        );
    }

    get(type) {

        return this.strategies.get(
            type
        );
    }
}

module.exports =
    StrategyRegistry;