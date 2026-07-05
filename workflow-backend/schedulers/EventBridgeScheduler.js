class EventBridgeScheduler {

    schedule(
        workflow
    ) {

        console.log(
            `Register EventBridge for ${workflow.id}`
        );
    }
}

module.exports =
    EventBridgeScheduler;