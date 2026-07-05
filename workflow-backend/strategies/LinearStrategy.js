class LinearStrategy {

    buildExecutionPlan(
        workflow
    ) {

        const order = [];

        const incoming =
            new Set(
                workflow.edges.map(
                    e => e.target
                )
            );

        let current =
            workflow.nodes.find(
                n =>
                    !incoming.has(
                        n.id
                    )
            );

        while (current) {

            order.push(
                current
            );

            const next =
                workflow.edges.find(
                    e =>
                        e.source ===
                        current.id
                );

            current =
                next
                    ? workflow.nodes.find(
                        n =>
                            n.id ===
                            next.target
                      )
                    : null;
        }

        return order;
    }
}

module.exports =
    LinearStrategy;