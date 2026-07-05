class IntervalScheduler {

    schedule(
        workflow,
        engine
    ) {

        setInterval(
            async () => {

                await engine.executeWorkflow(
                    workflow.id
                );

            },
            workflow.schedule.interval
        );
    }
}

module.exports =
    IntervalScheduler;