const cron =
    require('node-cron');

class CronScheduler {

    schedule(
        workflow,
        engine
    ) {

        cron.schedule(
            workflow.schedule.cron,
            async () => {

                await engine.executeWorkflow(
                    workflow.id
                );
            }
        );
    }
}

module.exports =
    CronScheduler;