class SaveUserHandler {

    constructor() {
      //  this.userRepository = userRepository;
    }

    async execute(context) {

        // await this.userRepository.save(
        //     context.user
        // );

        return {
            saved: true
        };
    }
}

module.exports = SaveUserHandler;