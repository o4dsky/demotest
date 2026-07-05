class QueueManager {

    constructor(
        maxConcurrent = 10
    ) {
        this.maxConcurrent =
            maxConcurrent;

        this.active = 0;

        this.queue = [];
    }

    async enqueue(task) {

        return new Promise(
            (resolve, reject) => {

                this.queue.push({
                    task,
                    resolve,
                    reject
                });

                this.process();
            }
        );
    }

    async process() {

        if (
            this.active >=
            this.maxConcurrent
        ) {
            return;
        }

        const item =
            this.queue.shift();

        if (!item) {
            return;
        }

        this.active++;

        try {

            const result =
                await item.task();

            item.resolve(
                result
            );

        } catch (err) {

            item.reject(
                err
            );

        } finally {

            this.active--;

            this.process();
        }
    }
}

module.exports =
    QueueManager;