class ExecutorRegistry {

    constructor() {
        this.executors =
            new Map();
    }

    register(
        type,
        executor
    ) {
        this.executors.set(
            type,
            executor
        );
    }

    get(type) {

        return this.executors.get(
            type
        );
    }
}

module.exports =
    ExecutorRegistry;