class SendEmailHandler {

    // constructor(emailService) {
    //     this.emailService = emailService;
    // }

    async execute(context) {

        // await this.emailService.send({
        //     to: context.user.email,
        //     subject: "Welcome",
        //     body: "Account created"
        // });

        console.log("Email Servies.")
        return {
            emailSent: true
        };
    }
}

module.exports = SendEmailHandler;