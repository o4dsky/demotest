class RegisterUserHandler {
  async execute(context, input) { 
    
    if (!input?.request?.name || !input?.request?.email) {
      throw new Error('Missing required fields: request.name and request.email');
    }

    const user = {
      id:        Date.now(),
      name:      input.request.name,  
      email:     input.request.email 
    };

    return user;
  }
}

module.exports = RegisterUserHandler;