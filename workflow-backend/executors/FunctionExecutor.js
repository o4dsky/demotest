class FunctionExecutor {

    async execute(
        node,
        execution
    ) {

        const handler = this.resolver.resolve(node.action.handler);
        return handler.execute(execution.context, execution.input);
    }
}

module.exports =
    FunctionExecutor;