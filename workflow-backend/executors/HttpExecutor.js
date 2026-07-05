const axios =
    require('axios');

class HttpExecutor {

    async execute(
        node
    ) {

        const config =
            node.action.handler;

        const response =
            await axios(
                config
            );

        return response.data;
    }
}

module.exports =
    HttpExecutor;