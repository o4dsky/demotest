class SubWorkflowExecutor {

    constructor(
        workflowEngine
    ) {

        this.workflowEngine =
            workflowEngine;
    }

    async execute(
        node,
        execution
    ) {

        return this.workflowEngine
            .executeWorkflow(
                node.action.workflowId,
                execution.input
            );
    }
}

module.exports =
    SubWorkflowExecutor;