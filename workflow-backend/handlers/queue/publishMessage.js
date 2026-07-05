class PublishMessageHandler {

    // constructor(queueService) {
    //     this.queueService = queueService;
    // }

    async execute(context) {

        // await this.queueService.publish({
        //     event: "USER_REGISTERED",
        //     payload: context.user
        // });
        console.log("In publish message query...")
        return {
            published: true
        };
    }
}

module.exports = PublishMessageHandler;