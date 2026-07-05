class TreeStrategy {

    buildExecutionPlan(
        workflow
    ) {

        const queue = [];
        const visited =
            new Set();

        const order = [];

        const incoming =
            new Set(
                workflow.edges.map(
                    e => e.target
                )
            );

        workflow.nodes
            .filter(
                n =>
                    !incoming.has(
                        n.id
                    )
            )
            .forEach(
                n => queue.push(n)
            );

        while (
            queue.length
        ) {

            const node =
                queue.shift();

            if (
                visited.has(
                    node.id
                )
            ) {
                continue;
            }

            visited.add(
                node.id
            );

            order.push(
                node
            );

            workflow.edges
                .filter(
                    e =>
                        e.source ===
                        node.id
                )
                .forEach(
                    edge => {

                        queue.push(
                            workflow.nodes.find(
                                n =>
                                    n.id ===
                                    edge.target
                            )
                        );
                    }
                );
        }

        return order;
    }
}

module.exports =
    TreeStrategy;