const { v4: uuidv4 } = require('uuid');
const QueueManager = require('./QueueManager');
const ContextManager = require('./ContextManager');

class ExecutionManager {

    constructor(
        strategyRegistry,
        executorRegistry,
        eventBus
    ) {

        this.strategyRegistry =
            strategyRegistry;

        this.executorRegistry =
            executorRegistry;

        this.eventBus =
            eventBus;

        this.queue =
            new QueueManager();

        this.contextManager =
            new ContextManager();

        this.executions =
            new Map();
    }

    async execute(
        workflow,
        input
    ) {

        const executionId =
            uuidv4();

        const strategy =
            this.strategyRegistry.get(
                workflow.type
            );

        const plan =
            strategy.buildExecutionPlan(
                workflow,
                input
            );

        const execution = {
            id: executionId,
            workflowId: workflow.id,
            status: 'running',
            context: {},
            input
        };

        this.executions.set(
            executionId,
            execution
        );

        for (const node of plan) {

            await this.executeNode(
                node,
                execution
            );
        }

        execution.status =
            'completed';

        return execution;
    }

    async executeNode(
        node,
        execution
    ) {

        const executor =
            this.executorRegistry.get(
                node.action.type
            );

        const result =
            await executor.execute(
                node,
                execution
            );

        execution.context[node.id] =
            result;
        const key = node.action.saveAs || node.id;
        execution.context[key] = result;
        return result;
    }
}

module.exports =
    ExecutionManager;