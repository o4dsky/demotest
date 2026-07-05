const GraphUtils =
    require('../utils/GraphUtils');

class GraphStrategy {

    buildExecutionPlan(
        workflow
    ) {

        return GraphUtils
            .topologicalSort(
                workflow.nodes,
                workflow.edges
            );
    }
}

module.exports =
    GraphStrategy;