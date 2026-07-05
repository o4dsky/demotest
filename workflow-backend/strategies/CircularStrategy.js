class CircularStrategy {

    buildExecutionPlan(
        workflow,
        input
    ) {

        const iterations =
            input.maxIterations || 5;

        const plan = [];

        for (
            let i = 0;
            i < iterations;
            i++
        ) {

            workflow.nodes.forEach(
                node => {

                    plan.push({
                        ...node,
                        iteration: i
                    });
                }
            );
        }

        return plan;
    }
}

module.exports =
    CircularStrategy;