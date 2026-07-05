class RetryManager {

    static async execute(
        fn,
        retries = 3
    ) {

        let error;

        for (
            let i = 0;
            i < retries;
            i++
        ) {

            try {
                return await fn();
            } catch (err) {
                error = err;
            }
        }

        throw error;
    }
}

module.exports =
    RetryManager;