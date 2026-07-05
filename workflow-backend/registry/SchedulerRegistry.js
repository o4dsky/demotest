class SchedulerRegistry {

    constructor() {

        this.schedulers =
            new Map();
    }

    register(
        type,
        scheduler
    ) {

        this.schedulers.set(
            type,
            scheduler
        );
    }

    get(type) {

        return this.schedulers.get(
            type
        );
    }
}

module.exports =
    SchedulerRegistry;