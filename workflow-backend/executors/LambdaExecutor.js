class LambdaExecutor {

    constructor(lambdaClient) {
        this.lambdaClient =
            lambdaClient;
    }

    async execute(
        node,
        execution
    ) {

        const payload = {
            context:
                execution.context,
            input:
                execution.input
        };

        const result =
            await this.lambdaClient.invoke(
                {
                    FunctionName:
                        node.action.functionName,
                    Payload:
                        JSON.stringify(
                            payload
                        )
                }
            );

        return JSON.parse(
            result.Payload
        );
    }
}

module.exports =
    LambdaExecutor;