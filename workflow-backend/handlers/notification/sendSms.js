class SendSmsHandler {

    // constructor(emailService) {
    //     this.emailService = emailService;
    // }

    async execute(context) {

        // await this.emailService.send({
        //     to: context.user.email,
        //     subject: "Welcome",
        //     body: "Account created"
        // });

        console.log("SMS Servies.")
        return {
            smsSent: true
        };
    }
}

module.exports = SendSmsHandler;